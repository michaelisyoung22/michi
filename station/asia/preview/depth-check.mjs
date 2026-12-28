import {segment} from './walk3d.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const data=c=>JSON.parse(readFileSync(new URL(c+'.json',import.meta.url)))
const parts=label=>segment({steps:[label]},0)
for(const label of ['この千日前線入口は通過（EVなし）','東改札外 B1F','西改札前 B1F','改札内連絡通路','左側の階段の右脇を約20 m進む','エレベーター専用口','Unpaid area']){
  assert.equal(parts(label).kind,'hall',label)
}
assert.equal(parts('新幹線改札前へのエレベーターで 1F へ').kind,'lift')
assert.equal(parts('右手のJR在来線西改札口').through,false)
assert.equal(parts('東京メトロ中央改札を出る').through,true)
assert.equal(parts('エスカレーター').kind,'hall')
const tokyo=data('jp').find(r=>r.en==='Tokyo'&&r.operator==='Tokyo Metro')
for(const p of tokyo.routes.slice(1,5)){
  assert.deepEqual(p.steps.map((_,i)=>segment(p,i).kind),
    ['platform','lift','gate','hall','hall','gate','hall','lift','platform'])
  assert.equal(segment(p,1).vertical,1)
  assert.equal(segment(p,7).vertical,1)
}
const totals={}
let routes=0
for(const c of ['jp','hk'])for(const r of data(c)){
  for(const p of [r,...r.routes||[]])if(p.steps?.length){
    routes++
    p.steps.forEach((_,i)=>{
      const s=segment(p,i)
      totals[s.kind]=(totals[s.kind]||0)+1
      assert.ok(!s.through||s.kind==='gate')
      assert.ok(s.kind!=='escalator'||s.vertical)
    })
  }
}
console.log({routes,totals})
const adm=data('hk').find(r=>r.code==='ADM')
for(const [i,p] of adm.routes.entries()){
 const r={...adm,...p}
 assert.deepEqual(segment(r,0).deck,i===0?{level:'L2',platforms:['3','4']}:{level:'L3',platforms:['1','2']})
 assert.equal(segment({...r,steps:[p.steps[0],p.steps[0]]},0).deck,null)
}
const kyoto=data('jp').find(r=>r.en==='Kyoto'&&r.operator==='Kintetsu')
assert.equal(segment({...kyoto,...kyoto.routes[1]},2).west,true)
assert.equal(segment({...kyoto,...kyoto.routes[2]},2).west,false)
assert.equal(segment({...kyoto,...kyoto.routes[1]},2).vertical,1)
const namba=data('jp').find(r=>r.en==='Osaka-Namba')
assert.equal(namba.routes.length,6)
for(const [idx,path] of namba.routes.entries()){
 assert.equal(path.steps.length,path.photo_pages.length)
 const station={...namba,...path}
 assert.equal(segment(station,1).kind,'lift')
 assert.equal(segment(station,1).vertical,1)
 assert.match(path.steps[1],idx%2?/前方/:/後方/)
 if(idx>=2)assert.equal(segment(station,3).kind,'lift')
 if(idx===2||idx===3){
  assert.equal(segment(station,6).turn,1)
  assert.equal(segment(station,7).kind,'hall')
  assert.equal(segment(station,8).kind,'ramp')
  assert.equal(segment(station,10).kind,'lift')
 }
 if(idx>=4)assert.equal(segment(station,4).bearing,'↶')
}
