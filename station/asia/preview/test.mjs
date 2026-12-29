import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {index,search,route,seoul} from './engine.mjs'
const rows=['kr','jp','hk'].flatMap(country=>JSON.parse(readFileSync(new URL(country+'.json',import.meta.url))).map(r=>index({...r,country})))
assert.deepEqual(search(rows,"CEN").map(r=>r.local),["中環"])
assert.deepEqual(search(rows,"M16").map(r=>r.local).sort(),["梅田","銀座"].sort())
assert.ok(rows.length===712)
for(const r of rows){
 for(const k of 'source_url source_provider source_type license retrieved_at verified_at effective_date confidence_level verification_status limitations'.split(' '))assert.ok(k in r,k)
 assert.ok(!JSON.stringify(r).includes('<'))
 assert.match(r.source_url,/^(https:\/\/|\.\.\/SOURCES.md)/)
 for(const k of [r.ko,r.en,r.local])assert.ok(search(rows,k,r.city).includes(r),k)
}
for(const key of ['서울역','연신내','고속터미널','홍대입구','명동','강남','김포공항','인천공항','新宿','Shinjku','M16','난바','Kyoto','Hakata','Central','Hong Kong','Admiralty','Tsim Sha Tsui'])assert.ok(search(rows,key).length,key)
assert.equal(search(rows,'Osaka')[0].en,'Osaka')
assert.equal(search(rows,'M08','Osaka').length,0)
const a=seoul(false),b=seoul(true)
assert.ok(a.every(e=>!e.floor.includes('B1')))
assert.ok(b.some(e=>e.floor==='B1'))
assert.equal(route(a,'X106','platform','wheelchair'),null)
assert.equal(route(a,'X106','platform','fast'),null)
a[1].closed=true
assert.equal(route(a,'X106','platform'),null)
console.log(rows.length,'records checked')
import {sign} from './signs.mjs'
for(const row of rows){
 for(const raw of [...row.steps||[],...row.rail_steps||[]]){
  for(let i=0;i<5;i++)assert.ok(sign(raw,i))
 }
}
assert.equal(search(rows,'서울역 9-1번 출구')[0].id,'0150')
assert.ok(!search(rows,'서울역 12번 출구').some(r=>r.id==='0150'))
assert.equal(search(rows,'일본 신주쿠 B12a')[0].code,'M08')
assert.equal(search(rows,'M08 B12a')[0].code,'M08')
assert.equal(search(rows,'Tokyo M08')[0].code,'M08')
assert.equal(search(rows,'新宿 B12a').length,1)
assert.equal(search(rows,'M09X').length,0)
console.log('Combined searches OK')
import {exitNumber} from './engine.mjs'
for(const q of ['서울역 9-1번 출구','Seoul Station Exit 9-1','首尔站 9-1号出口','首爾 出口9-1','ソウル駅 9-1番出口']){
 assert.equal(exitNumber(q),'9-1')
 assert.equal(search(rows,q)[0].id,'0150')
}
assert.ok(!search(rows,'서울역 91번 출구').length)
import {walkingGraph,checkpoints} from './engine.mjs'
import {matchSign} from './scan.mjs'
const terms=['서울역','Seoul Station','新宿駅','Shinjuku','신주쿠역','M08','Osaka Station','Umeda','우메다','京都駅','Hakata','Tsim Sha Tsui','尖沙咀','침사추이','Universal Studios Japan','Tokyo Disneyland','Dotonbori']
for(const term of terms)assert.ok(search(rows,term).length,term)
for(const r of rows){
 const graph=walkingGraph(r)
 for(const d of graph.paths.keys()){
  const data=r.routes?.[d]||r
  assert.match(data.source_url,/^https:/)
  for(let i=0;i<data.steps.length;i++)assert.deepEqual(checkpoints(graph,d,i),data.steps.slice(i))
 }
}
const graph=walkingGraph(rows.find(r=>r.code==='M16'))
graph.edges[0].closed=true
assert.deepEqual(checkpoints(graph,-1),[])
assert.deepEqual(checkpoints(graph,0),[])
assert.deepEqual(matchSign('A1',[['Exit A11'],['Exit A1']]),[1])
console.log('17 queries, all path suffixes and closed branches OK')

import {purpose} from './assist.mjs'
const m16=rows.find(r=>r.code==='M16')
const m16Transfers=m16.routes.filter(p=>purpose(p)==='transfer')
assert.equal(purpose(m16.routes[0]),'out') // Hankyu Sanbangai shopping area
for(const target of ['Hankyu','JR','Hanshin','T20','Y11']){
 const paths=m16Transfers.filter(p=>p.transfer_to===target)
 assert.deepEqual(paths.map(p=>p.steps[0]).sort(),['1番線ホーム','2番線ホーム'])
 for(const p of paths){
  assert.ok(p.steps.includes(['Hankyu','JR'].includes(target)?'スロープ・北改札口':'南改札口'))
  assert.match(p.steps.at(-1),/方面$/)
  assert.match(p.destination_source,/^https:/)
  assert.equal(p.verification_status,'partial')
  for(const label of p.steps){
   assert.notEqual(sign(label,1),label)
   for(let lang=0;lang<5;lang++)assert.ok(sign(label,lang).trim())
  }
 }
}
for(const q of ['M16 한큐','Umeda Hanshin','梅田 阪急電車'])assert.ok(search(rows,q).includes(m16))
console.log('Umeda · 5 transfer directions from both platforms OK')

const jrShibuya=rows.find(r=>r.en==='Shibuya'&&r.operator==='JR East')
for(const [gate,letters,floor] of [['ハチ公改札','BC','1F'],['中央改札','FA','3F'],['新南改札','ED','3F']]){
 const paths=jrShibuya.routes.filter(p=>p.steps.at(-1)===gate+' '+floor)
 assert.equal(paths.length,2)
 for(const [i,p] of paths.entries()){
  assert.equal(purpose(p),'out')
  assert.deepEqual(p.floors,['2F',floor,floor])
  assert.equal(p.steps[1],letters[i]+' エレベーターで '+floor+' へ')
 }
}
const busTerminal='阪急高速バス大阪梅田ターミナル（阪急三番街）'
const busRoutes=rows.flatMap(r=>r.routes||[]).filter(p=>p.steps.at(-1)===busTerminal)
assert.equal(busRoutes.length,3)
assert.equal(busRoutes.filter(p=>p.steps.includes('スロープ・北改札口')).length,2)
assert.equal(busRoutes.filter(p=>p.steps.includes('阪急百貨店側へ横断歩道を渡る')).length,1)
for(const p of [...busRoutes,...jrShibuya.routes]){
 for(const s of p.steps){
  for(const lang of [0,1,3,4])assert.notEqual(sign(s,lang),s)
 }
}
assert.ok(search(rows,'JR Shibuya Hachiko').includes(jrShibuya))
assert.ok(search(rows,'M16 한큐 고속버스').includes(m16))
console.log('JR Shibuya six elevator routes and three Osaka bus terminal routes OK')

const kintetsuKyoto=rows.find(r=>r.operator==='Kintetsu'&&r.en==='Kyoto')
assert.equal(search(rows,'긴테쓰 교토')[0],kintetsuKyoto)
assert.equal(kintetsuKyoto.routes.length,3)
for(const [i,p] of kintetsuKyoto.routes.entries()){
 assert.equal(purpose(p),'transfer')
 assert.ok(p.source_url.endsWith('Kyoto_BF_0'+(i+1)+'.pdf'))
 assert.equal(p.steps[1],['正面へ約10 m','左へ約30 m','右へ約30 m'][i])
 for(const label of p.steps)for(const lang of [0,1,3,4])assert.notEqual(sign(label,lang),label)
}
assert.ok(kintetsuKyoto.routes[2].steps.some(s=>s.includes('横断歩道')))
console.log('Kintetsu Kyoto · JR Shinkansen, JR West gate and Karasuma transfers OK')

const abeno=rows.find(r=>r.en==='Osaka-Abenobashi')
const tsuru=rows.find(r=>r.en==='Tsuruhashi')
assert.ok(search(rows,'쓰루하시').includes(tsuru))
assert.ok(search(rows,'오사카아베노바시').includes(abeno))
for(const item of [abeno,tsuru]){
 assert.equal(item.routes.length,4)
 for(const plan of item.routes){
  assert.equal(purpose(plan),'transfer')
  assert.match(plan.source_url,/kintetsu\.co\.jp\/station\/station_info\/pdf\/.+_BF_0[1-4]\.pdf$/)
  for(const s of plan.steps)for(const i of [0,1,3,4])assert.notEqual(sign(s,i),s)
 }
}
for(const p of tsuru.routes){
 assert.equal(p.steps[1].startsWith('後方'),p.steps[0].startsWith('奈良'))
 const metro=p.steps.at(-1).startsWith('千日前線')
 assert.equal(metro,p.steps.includes('交差点を渡る'))
 assert.equal(metro,p.steps.some(s=>s.includes('EVなし')))
}
assert.ok(walkingGraph(tsuru).edges.filter(e=>e.label.includes('EVなし')).every(e=>e.type!=='lift'))
console.log('Osaka-Abenobashi and Tsuruhashi · 8 transfer routes OK')

const m17=rows.find(r=>r.code==='M17')
assert.deepEqual(m17.transfers.map(t=>t.operator).sort(),['JR Central','JR East'])
for(const r of rows.filter(r=>r.operator==='Tokyo Metro')){
 for(const t of r.transfers||[]){
  assert.match(t.source_url,/^https:\/\/www\.tokyometro\.jp\/station\//)
  assert.equal(sign(t.local,0),t.operator)
  assert.equal(!!t.mapped,!!r.routes?.some(p=>p.destination_operator===t.operator&&purpose(p)==='transfer'))
 }
}
assert.equal(m17.routes.length,7)
for(const plan of m17.routes){
 assert.equal(plan.steps.length,plan.floors.length)
 assert.equal(plan.steps[4],'JR丸の内地下中央口')
 assert.ok(!plan.steps.some(s=>s.includes('M10')))
 assert.equal(plan.verification_status,'partial')
 assert.ok(plan.source_urls.length>=3)
 for(const raw of plan.steps)for(const i of [0,1,3,4])assert.notEqual(sign(raw,i),raw)
}
for(const [track,car] of [[3,'C'],[4,'C'],[5,'E'],[6,'E']]){
 const route=m17.routes.find(r=>r.steps.at(-1).startsWith(track+'番線'))
 assert.equal(route.steps.at(-2),car+' エレベーターで 2F へ')
}
assert.match(sign('この千日前線入口は通過（EVなし）',1),/이 입구를 지나가세요/)
console.log('M17 · seven routes and Tokyo Metro transfer operator references OK')
