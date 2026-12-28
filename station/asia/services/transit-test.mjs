import {strict as assert} from 'node:assert'
import {handle,sampleStatus,probeSample,arrivals} from './transit.mjs'
const now=Date.parse('2026-12-28T09:00:30+09:00')
const date=new Date(now).toUTCString()
const arrival={statnNm:'서울',trainLineNm:'인천행',subwayId:'1001',recptnDt:'2026-12-28 09:00:00',barvlDt:'90',arvlCd:'99'}
const raw={realtimeArrivalList:[arrival]}
assert.equal(arrivals(raw,'서울',now).trains[0].estimatedArrival,new Date(now+60000).toISOString())
for(const changes of [{statnNm:'다른역'},{barvlDt:0},{arvlCd:2},{recptnDt:'2026-12-28 08:59:30'},{recptnDt:'2026-12-28 09:01:00'},{subwayId:'bad'}]){
 assert.equal(arrivals({realtimeArrivalList:[{...arrival,...changes}]},'서울',now).status,'unavailable')
}
const token=crypto.randomUUID()
const base={ENABLED:'true',BACKEND_TOKEN:token}
const full={...base,SEOUL_API_KEY:crypto.randomUUID().replaceAll('-',''),SEOUL_HTTPS_VERIFIED:'true'}
let calls=0
const check=async(path,env,send,auth=token)=>handle(new Request('https://internal'+path,{headers:{Authorization:'Bearer '+auth}}),env,async(...args)=>{calls++;return send(...args)},()=>now)
const kr='/kr/arrivals/서울'
for(const [path,env] of [['/unsupported',full],[kr,{}],[kr,{...full,SEOUL_API_KEY:'sample'}],[kr,{...full,SEOUL_API_KEY:'../secret'}],[kr,base],[kr,{...full,SEOUL_HTTPS_VERIFIED:''}],[kr+'?url=other',full],['/kr/arrivals/other',full]]){
 assert.equal((await (await check(path,env)).json()).status,'unavailable')
}
assert.equal((await check(kr,full,null,'invalid')).status,403)
assert.equal(calls,0)
for(const path of [kr]){
 let options,target
 const response=await check(path,full,(url,opts)=>{
  options=opts;target=url
  return Response.json(raw,{headers:{date}})
 })
 assert.equal(response.status,200)
 assert.equal(options.redirect,'error')
 assert.equal(response.headers.get('cache-control'),'private, no-store')
 assert.equal(new URL(target).hostname,'swopenapi.seoul.go.kr')
 const result=await response.text()
 for(const secret of [token,full.SEOUL_API_KEY])assert.ok(!result.includes(secret))
}
for(const fn of [()=>{throw Error(token)},()=>new Response('bad'),()=>Response.json(raw,{headers:{age:'61',date}}),()=>new Response(null,{status:429})]){
 const res=await check(kr,full,fn)
 assert.equal(res.status,502)
 assert.deepEqual(await res.json(),{status:'unavailable'})
}
console.log('Transit adapter checks passed · synthetic responses only')
assert.equal((await check(kr,full,()=>new Response(' '.repeat(500001)))).status,502)
const before=calls
const browserRequest=new Request('https://internal/kr/arrivals/서울',{headers:{Origin:'https://example.org',Authorization:'Bearer '+token}})
assert.equal((await handle(browserRequest,full,()=>{calls++})).status,403)
assert.equal(before,calls)
console.log('Origin and response size guards passed')

assert(await probeSample(async(url,options)=>{
 assert.equal(new URL(url).protocol,'https:')
 assert.ok(url.includes('/sample/'))
 assert.equal(options.redirect,'error')
 return Response.json(raw)
},()=>now))
for(const send of [async()=>Response.json(raw,{headers:{age:'5'}}),async()=>new Response(null,{status:503}),async()=>Response.json({}),async()=>{throw Error('timeout')}]){
 assert.equal(await probeSample(send,()=>now),false)
}
const req=new Request('https://internal'+kr,{headers:{Authorization:'Bearer '+token}})
for(const [guard,status] of [[async()=>false,429],[async()=>{throw Error(token)},503]]){
 assert.equal((await handle(req,full,()=>calls++,()=>now,guard)).status,status)
}
assert.equal(before,calls)
assert.equal((await check(kr,full,()=>Response.json({realtimeArrivalList:[{...arrival,trainLineNm:full.SEOUL_API_KEY}]}))).status,503)
console.log('HTTPS sample, quota guard and secret redaction passed')

assert.equal(await sampleStatus(async()=>new Response(null,{status:503})),'HTTP 503')
assert.equal(await sampleStatus(async()=>Response.json({errorMessage:{code:'INFO-100'}})),'공개 샘플 인증 거부')
assert.equal(await sampleStatus(async()=>Response.json(raw),()=>now+90000),'유효한 최신 열차 없음')
assert.equal(await sampleStatus(async()=>{throw Error(token)}),'연결 실패 또는 시간 초과')
console.log('Public sample diagnostics passed')
