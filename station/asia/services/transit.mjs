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
const lines=new Set('EWL NSL NEL CCL DTL TEL BPL STL PTL'.split(' '))
export function alerts(raw,date,now){
 // LTA status has no observation timestamp. Date measures the upstream response,
 // not the start or end of a disruption. Messages may outlive an incident.
 const time=Date.parse(date)
 if(!Number.isFinite(time)||time>now+5000||now-time>=ttl)return unavailable()
 const value=raw?.value
 if(!value||![1,2].includes(value.Status))return unavailable()
 const sections=[]
 if(value.Status===2){
  if(!Array.isArray(value.AffectedSegments))return unavailable()
  for(const row of value.AffectedSegments){
   if(!lines.has(row?.Line)||!clean(row.Direction)||typeof row.Stations!=='string')return unavailable()
   const stations=row.Stations.split(/[,;|]/).map(s=>s.trim())
   if(!stations.every(code=>/^[A-Z]{2}\d{1,2}$/.test(code)))return unavailable()
   sections.push({line:row.Line,direction:clean(row.Direction),stations})
  }
  if(!sections.length)return unavailable()
 }else if(value.AffectedSegments?.length)return unavailable()
 return {source:'LTA DataMall',status:value.Status===2?'disrupted_or_major_delay':'normal_or_minor_delay',responseAt:iso(time),expiresAt:iso(time+ttl),sections}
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
export async function handle(request,env={},send=fetch,clock=Date.now,guard=null){
 const fail=(code=503)=>reply(unavailable(),code)
 if(request.method!=='GET')return fail(405)
 // Service binding only. Reject browser origins and require explicit activation.
 if(env.ENABLED!=='true'||request.headers.has('origin')||!env.BACKEND_TOKEN||
    request.headers.get('Authorization')!=='Bearer '+env.BACKEND_TOKEN)return fail(403)
 const url=new URL(request.url)
 if(url.search)return fail(400)
 const sg=url.pathname==='/sg/alerts'
 const path=url.pathname.match(/^\/kr\/arrivals\/([^/]+)$/)
 if(!sg&&!path)return fail(404)
 const headers={Accept:'application/json'}
 let station,target
 if(sg){
  if(!env.LTA_ACCOUNT_KEY)return fail()
  headers.AccountKey=env.LTA_ACCOUNT_KEY
  target='https://datamall2.mytransport.sg/ltaodataservice/TrainServiceAlerts'
 }else{
  try{station=decodeURIComponent(path[1])}catch{return fail(400)}
  if(!stations.has(station))return fail(404)
  if(env.SEOUL_HTTPS_VERIFIED!=='true'||!env.SEOUL_API_KEY||!/^[a-z0-9]+$/i.test(env.SEOUL_API_KEY))return fail()
  target='https://swopenapi.seoul.go.kr/api/subway/'+env.SEOUL_API_KEY+'/json/realtimeStationArrival/0/5/'+encodeURIComponent(station)
 }
 if(guard){try{if(!await guard(env,sg,clock()))return fail(429)}catch{return fail(503)}}
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),6000)
 try{
  const res=await send(target,{headers,signal:controller.signal,redirect:'error',cache:'no-store'})
  if(!res.ok||Number(res.headers.get('age')||0)>0||Number(res.headers.get('content-length'))>500000)return fail(502)
  const raw=await readFeed(res)
  const result=sg?alerts(raw,res.headers.get('date'),clock()):arrivals(raw,station,clock())
  if(result.status==='unavailable')return fail(503)
  return reply(result)
 }catch{return fail(502)}
 finally{clearTimeout(timer)}
}
export default {fetch:(request,env)=>handle(request,env,fetch,Date.now,reserve)}
