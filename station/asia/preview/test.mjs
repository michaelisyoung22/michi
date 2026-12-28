import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {index,search,route,seoul} from './engine.mjs'
const rows=['kr','jp','hk','sg'].flatMap(country=>JSON.parse(readFileSync(new URL(country+'.json',import.meta.url))).map(r=>index({...r,country})))
assert.equal(rows.length,722)
for(const r of rows){
 for(const k of 'source_url source_provider source_type license retrieved_at verified_at effective_date confidence_level verification_status limitations'.split(' '))assert.ok(k in r,k)
 assert.ok(!JSON.stringify(r).includes('<'))
 assert.match(r.source_url,/^(https:\/\/|\.\.\/SOURCES.md)/)
 for(const k of [r.ko,r.en,r.local])assert.ok(search(rows,k,r.city).includes(r),k)
}
for(const key of ['서울역','연신내','고속터미널','홍대입구','명동','강남','김포공항','인천공항','新宿','Shinjku','M16','난바','Kyoto','Hakata','Central','Hong Kong','Admiralty','Tsim Sha Tsui','CG2','Dhoby Ghaut','Orchard','Bayfront'])assert.ok(search(rows,key).length,key)
assert.equal(search(rows,'Osaka')[0].en,'Osaka')
assert.equal(search(rows,'M08','Osaka').length,0)
const a=seoul(false),b=seoul(true)
assert.ok(a.every(e=>!e.floor.includes('B1')))
assert.ok(b.some(e=>e.floor==='B1'))
assert.equal(route(a,'X106','platform','wheelchair'),null)
assert.equal(route(a,'X106','platform','fast'),null)
a[1].closed=true
assert.equal(route(a,'X106','platform'),null)
console.log('722 records checked')
