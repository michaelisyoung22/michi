import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {estimates} from './live.mjs'
import {index,search} from './engine.mjs'
const rows=['HK','SG'].flatMap(country=>JSON.parse(readFileSync(new URL(country.toLowerCase()+'.json',import.meta.url))).map(r=>index({...r,country})))
for (const row of rows) {
 for (const path of row.routes||[]) {
  assert.ok(path.steps.length>=2)
  assert.ok(path.steps.every(s=>typeof s==='string' && s.length))
  assert.match(path.source_url,/^https:\/\//)
  assert.ok(path.limitations)
 }
}
for (const [query,name] of [['Marina Bay Sands','Bayfront'],['비보시티','HarbourFront'],['Dragonfly Bridge','Bayfront'],['Jewel','Changi Airport']]) {
 assert.equal(search(rows,query)[0].en,name)
}
const key='TWL-CEN'
const now=Date.parse('2026-12-28T08:24:16Z')
const stamp={curr_time:'2026-12-28 16:24:10',sys_time:'2026-12-28 16:24:16'}
const train={dest:'TSW',plat:'1',time:'2026-12-28 16:26:10'}
const payload={status:1,...stamp,data:{[key]:{...stamp,UP:[train],DOWN:[{...train,time:'2026-12-28 16:25:10'}]}}}
const valid=estimates(payload,key,now)
assert.equal(valid.items.length,2)
assert.equal(valid.items[0].clock,'16:25')
assert.equal(valid.until,now+54000)
assert.equal(estimates({...payload,isdelay:'Y'},key,now).delay,true)
for(const args of [
 [payload,key,now+54000],[payload,key,now-11000],[payload,'ISL-CEN',now],
 [{...payload,status:0},key,now],[{...payload,curr_time:'bad'},key,now],
 [{...payload,data:null},key,now],[{},key,now]
])assert.equal(estimates(...args),null)
for(const bad of [{time:stamp.curr_time},{plat:'?'},{dest:'<x>'},{time:'not a time'},{plat:'0'}]){
 const data={[key]:{...stamp,UP:[{...train,...bad}]}}
 assert.equal(estimates({...payload,data},key,now),null)
}
console.log('MTR timestamp, invalid feed, sorting, destinations and landmark searches passed')
