import {network} from './directions.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
for(const c of ['jp','hk','sg']){
 const {lines}=await import('./'+c+'-lines.mjs')
 const records=JSON.parse(readFileSync(new URL(c+'.json',import.meta.url))).map(x=>({...x,country:c.toUpperCase()}))
 let pairs=0,count=0
 for(const r of records){
  const g=network(lines,r,records)
  if(!g.starts.length){console.log('unsupported',r.en,r.operator);continue}
  count++
  for(const s of g.available){
   const legs=g.legs(s)
   assert.equal(legs.at(-1).stops.at(-1).station,s)
   for(const [i,{line,stops}] of legs.entries()){
    assert.match(line.color,/^#[a-f0-9]{6}$/i)
    assert.match(line.source,/^https:/)
    if(i)assert.equal(legs[i-1].stops.at(-1).station,stops[0].station)
    for(let j=1;j<stops.length;j++){
     const d=Math.abs(stops[j].i-stops[j-1].i)
     assert(d===1||line.ring&&d===line.stops.length-1)
    }
   }
   pairs++
  }
  if(r.code==='M17')assert.equal(g.legs(g.search('신주쿠역')[0])[0].stops[1].code,'M16')
  if(r.code==='CEN')assert.equal(g.legs(g.search('TST')[0])[0].stops[1].code,'ADM')
  if(r.code==='CG2')assert.deepEqual(g.legs(g.search('City Hall')[0]).map(l=>l.stops[1].code),['CG1','EW5'])
 }
 console.log(c,count,pairs)
 assert.equal(count,records.length-(c==='hk'?1:0))
}
