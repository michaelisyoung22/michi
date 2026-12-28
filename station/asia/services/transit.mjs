import {reserve} from "./quota.mjs"
// Fetch-compatible worker. Bind privately to a trusted backend. Never bundle in the PWA.
const ttl=60_000
const unavailable=()=>({status:'unavailable'})
const iso=n=>new Date(n).toISOString()
const clean=value=>typeof value==='string'&&value.trim()&&value.length<=120&&!/[<>\x00-\x1f]/.test(value)?value.trim():null
function kst(value){
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(value))return NaN
 const wall=value.replace(' ','T')
 const time=Date.parse(wall+'+09:00')
 return Number.isFinite(time)&&iso(time+32400000).slice(0,19)===wall?time:NaN
}
export function arrivals(raw,station,now){
 const rows=raw?.realtimeArrivalList
 if(!Array.isArray(rows)||raw.errorMessage?.code && raw.errorMessage.code!=='INFO-000')return unavailable()
 const trains=[]
 for(const r of rows){
  if(r?.statnNm!==station||!/^\d{4}$/.test(r.subwayId)||!clean(r.trainLineNm))continue
  const generated=kst(r.recptnDt)
  if(!(generated<=now&&now-generated<ttl))continue
  if(!/^\d{1,5}$/.test(r.barvlDt)||!['0','3','4','5','99'].includes(String(r.arvlCd)))continue
  const eta=generated+Number(r.barvlDt)*1000
  if(eta<=now||eta>now+7200000)continue
  trains.push({line:String(r.subwayId),direction:clean(r.trainLineNm),asOf:iso(generated),estimatedArrival:iso(eta),expiresAt:iso(Math.min(eta,generated+ttl))})
 }
 if(!trains.length)return unavailable()
 trains.sort((a,b)=>a.estimatedArrival.localeCompare(b.estimatedArrival))
 return {status:'live_estimates',source:'Seoul TOPIS',station,trains,expiresAt:trains.map(t=>t.expiresAt).sort()[0]}
}
function reply(body,status=200){
 return Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
}
const stations=new Set(['서울','연신내','고속터미널','홍대입구','명동','강남','김포공항'])
async function readFeed(response){
 const reader=response.body.getReader()
 const decoder=new TextDecoder('utf-8',{fatal:true})
 let length=0,text=''
 try{
  for(;;){
   const {value,done}=await reader.read()
   if(done)return JSON.parse(text+decoder.decode())
   length+=value.byteLength
   if(length>500000){await reader.cancel();throw Error('size')}
   text+=decoder.decode(value,{stream:true})
  }
 }finally{reader.releaseLock()}
}
function arrivalURL(key,station){
 return 'https://swopenapi.seoul.go.kr/api/subway/'+key+'/json/realtimeStationArrival/0/5/'+encodeURIComponent(station)
}
// Operator check only. Never access bindings or emit a response body or exception.
export async function sampleStatus(send=fetch,clock=Date.now){
 try{
  const res=await send(arrivalURL('sample','서울'),{headers:{Accept:'application/json'},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000)})
  if(!res.ok)return 'HTTP '+res.status
  if(res.redirected||Number(res.headers.get('age')||0)>0)return '캐시 또는 리디렉션'
  let raw
  try{raw=await readFeed(res)}catch{return '응답 형식 또는 크기 오류'}
  if(raw?.errorMessage?.code==='INFO-100')return '공개 샘플 인증 거부'
  if(!Array.isArray(raw?.realtimeArrivalList))return '도착 목록 없음'
  return arrivals(raw,'서울',clock()).status==='live_estimates'?'ok':'유효한 최신 열차 없음'
 }catch{return '연결 실패 또는 시간 초과'}
}
export async function probeSample(send,clock){
 return (await sampleStatus(send,clock))==='ok'
}
export async function handle(request,env={},send=fetch,clock=Date.now,guard=null){
 const fail=(code=503)=>reply(unavailable(),code)
 if(request.method!=='GET')return fail(405)
 // Service binding only. Reject browser origins and require explicit activation.
 if(env.ENABLED!=='true'||request.headers.has('origin')||!env.BACKEND_TOKEN||
    request.headers.get('Authorization')!=='Bearer '+env.BACKEND_TOKEN)return fail(403)
 const url=new URL(request.url)
 if(url.protocol!=='https:'||url.search)return fail(400)
 const path=url.pathname.match(/^\/kr\/arrivals\/([^/]+)$/)
 if(!path)return fail(404)
 const headers={Accept:'application/json'}
 let station
 try{station=decodeURIComponent(path[1])}catch{return fail(400)}
 if(!stations.has(station))return fail(404)
 if(env.SEOUL_HTTPS_VERIFIED!=='true'||typeof env.SEOUL_API_KEY!=='string'||
    !/^[a-z0-9]+$/i.test(env.SEOUL_API_KEY)||env.SEOUL_API_KEY==='sample')return fail()
 const target=arrivalURL(env.SEOUL_API_KEY,station)
 if(guard){try{if(!await guard(env,clock()))return fail(429)}catch{return fail(503)}}
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),6000)
 try{
  const res=await send(target,{headers,signal:controller.signal,redirect:'error',cache:'no-store'})
  if(!res.ok||res.redirected||Number(res.headers.get('age')||0)>0||Number(res.headers.get('content-length'))>500000)return fail(502)
  const raw=await readFeed(res)
  const result=arrivals(raw,station,clock())
  if(result.status==='unavailable'||[env.SEOUL_API_KEY,env.BACKEND_TOKEN].some(key=>JSON.stringify(result).includes(key)))return fail(503)
  return reply(result)
 }catch{return fail(502)}
 finally{clearTimeout(timer)}
}
export default {fetch:(request,env)=>handle(request,env,fetch,Date.now,reserve)}
