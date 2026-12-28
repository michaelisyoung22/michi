import {network} from './directions.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
for(const c of ['jp','hk']){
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
 }
 console.log(c,count,pairs)
 assert.equal(count,records.length-(c==='hk'?1:0))
}
const {lines}=await import('./jp-lines.mjs')
const jp=JSON.parse(readFileSync(new URL('jp.json',import.meta.url)))
for(const [origin,operator,to,kind,next] of [
 ['Tokyo','JR East','Maihama','rapid','Hatchobori'],
 ['Tokyo','JR East','Shiomi',undefined,'Hatchobori'],
 ['Osaka','JR West','Universal City','through','Fukushima'],
 ['Kyoto','JR West','Uji','rapid','Tofukuji'],
 ['Kyoto','JR West','Inari',undefined,'Tofukuji'],
 ['Haneda Airport Terminal 3','Keikyu','Shinagawa','kaitoku','Shinagawa'],
 ['Shibuya','Tokyo Metro','Ikebukuro','express','Meiji-jingumae']
]){
 const r=jp.find(v=>v.en===origin&&v.operator===operator)
 const g=network(lines,{...r,country:'JP'})
 const legs=g.legs(g.search(to)[0])
 assert.equal(legs.length,1)
 assert.equal(legs[0].line.kind,kind,to)
 assert.equal(legs[0].stops[1].en,next)
}
import {stops} from './haruka.mjs'
for(let n=1;n<=60;n++){
 const a=stops(n)
 assert.equal(a[0],n%2?7:0)
 assert.equal(a.at(-1),n%2?0:7)
 assert.deepEqual(a.filter(i=>[3,4,5].includes(i)),n%2?[5,4,3]:[3,4,5])
}
assert.deepEqual(stops(12),[0,1,2,3,4,5,7])
assert.deepEqual(stops(14),[0,3,4,5,7])
assert.deepEqual(stops(38),[0,3,4,5,6,7])
assert.deepEqual(stops(43),[7,5,4,3,2,1,0])
assert.deepEqual(stops(61),[])
for(const [from,to,kind,next] of [
 ['T14','T23','rapid','T18'],['T23','T01','rapid','T18'],
 ['T14','T16',undefined,'T15'],['F06','F13','express','F09'],
 ['F06','F07',undefined,'F07']
]){
 const g=network(lines,{city:'Tokyo',country:'JP',operator:'Tokyo Metro',code:from})
 const [leg]=g.legs(g.search(to)[0])
 assert.equal(leg.line.kind,kind)
 assert.equal(leg.stops[1].code,next)
}
