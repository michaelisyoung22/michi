import {strict as assert} from 'node:assert'
import {handle,alerts,arrivals} from './transit.mjs'
const now=Date.parse('2026-12-28T09:00:30+09:00')
const date=new Date(now).toUTCString()
const arrival={statnNm:'서울',trainLineNm:'인천행',subwayId:'1001',recptnDt:'2026-12-28 09:00:00',barvlDt:'90',arvlCd:'99'}
const raw={realtimeArrivalList:[arrival]}
const alert={value:{Status:2,AffectedSegments:[{Line:'NEL',Stations:'NE9,NE8',Direction:'HarbourFront'}]}}
assert.equal(arrivals(raw,'서울',now).trains[0].estimatedArrival,new Date(now+60000).toISOString())
for(const changes of [{statnNm:'다른역'},{barvlDt:0},{arvlCd:2},{recptnDt:'2026-12-28 08:59:30'},{recptnDt:'2026-12-28 09:01:00'},{subwayId:'bad'}]){
 assert.equal(arrivals({realtimeArrivalList:[{...arrival,...changes}]},'서울',now).status,'unavailable')
}
assert.equal(alerts({value:{Status:1}},date,now).status,'normal_or_minor_delay')
for(const d of ['',new Date(now-60000).toUTCString(),new Date(now+8000).toUTCString()])assert.equal(alerts(alert,d,now).status,'unavailable')
assert.equal(alerts({value:{Status:2}},date,now).status,'unavailable')
const token=crypto.randomUUID()
const base={ENABLED:'true',BACKEND_TOKEN:token}
const full={...base,LTA_ACCOUNT_KEY:crypto.randomUUID(),SEOUL_API_KEY:crypto.randomUUID().replaceAll('-',''),SEOUL_HTTPS_VERIFIED:'true'}
let calls=0
const check=async(path,env,send,auth=token)=>handle(new Request('https://internal'+path,{headers:{Authorization:'Bearer '+auth}}),env,async(...args)=>{calls++;return send(...args)},()=>now)
const sg='/sg/alerts',kr='/kr/arrivals/서울'
for(const [path,env] of [[sg,{}],[sg,base],[kr,base],[kr,{...full,SEOUL_HTTPS_VERIFIED:''}],[sg+'?url=other',full],['/kr/arrivals/other',full]]){
 assert.equal((await (await check(path,env)).json()).status,'unavailable')
}
assert.equal((await check(sg,full,null,'invalid')).status,403)
assert.equal(calls,0)
for(const path of [sg,kr]){
 let options,target
 const response=await check(path,full,(url,opts)=>{
  options=opts;target=url
  return Response.json(path===sg?alert:raw,{headers:{date}})
 })
 assert.equal(response.status,200)
 assert.equal(options.redirect,'error')
 assert.equal(response.headers.get('cache-control'),'private, no-store')
 assert.equal(options.headers.AccountKey,path===sg?full.LTA_ACCOUNT_KEY:undefined)
 assert.equal(new URL(target).hostname,path===sg?'datamall2.mytransport.sg':'swopenapi.seoul.go.kr')
 const result=await response.text()
 for(const secret of [token,full.LTA_ACCOUNT_KEY,full.SEOUL_API_KEY])assert.ok(!result.includes(secret))
}
for(const fn of [()=>{throw Error(token)},()=>new Response('bad'),()=>Response.json(alert,{headers:{age:'61',date}}),()=>new Response(null,{status:429})]){
 const res=await check(sg,full,fn)
 assert.equal(res.status,502)
 assert.deepEqual(await res.json(),{status:'unavailable'})
}
console.log('Transit adapter checks passed · synthetic responses only')
assert.equal((await check(sg,full,()=>new Response(' '.repeat(500001)))).status,502)
const before=calls
const browserRequest=new Request('https://internal/sg/alerts',{headers:{Origin:'https://example.org',Authorization:'Bearer '+token}})
assert.equal((await handle(browserRequest,full,()=>{calls++})).status,403)
assert.equal(before,calls)
console.log('Origin and response size guards passed')
