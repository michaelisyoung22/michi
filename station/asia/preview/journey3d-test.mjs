import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {segment} from './walk3d.mjs'
import {trajectory} from './journey3d.mjs'
import {complex,routeLabel} from './options.mjs'
const rows=['jp','hk'].flatMap(c=>JSON.parse(readFileSync(new URL(c+'.json',import.meta.url))))
let paths=0,projected=0,diagram=0
for(const r of rows){
 const plans=[r,...r.routes||[]].filter(p=>p.steps?.length)
 if(complex(r))for(let l=0;l<5;l++)assert.equal(new Set(plans.map(p=>routeLabel(p,l))).size,plans.length)
 for(const p of plans){
  const station={...r,steps:p.steps,floors:p.floors}
  const route=trajectory(station,station.steps.map((_,i)=>segment(station,i)))
  if(!route)continue
  paths++
  if(route.mapped)projected++
  if(route.diagram)diagram++
  const {at,stops,position,length}=route
  assert(length>0&&Number.isFinite(length))
  assert.equal(position(stops.length-1),length)
  for(let j=1;j<stops.length;j++){
   assert(stops[j]>stops[j-1])
   const left=at(position(j-.0001)),right=at(position(j+.0001))
   assert(Math.hypot(...left.map((v,i)=>v-right[i]))<.001)
  }
  if(route.mapped&&r.code==='M17'){
   assert.equal(stops.length,6)
   assert.deepEqual(at(0),[-424.2,144.5,0])
   assert.deepEqual(at(length),[-370.8,132.2,4])
  }
  if(r.code==='M08')assert.equal(route.mapped,p.steps.at(-1).includes('B12a')?3:4)
 }
}
assert.equal(paths,106)
assert.equal(projected,10)
assert.equal(diagram,15)
console.log({paths,projected,diagram})
