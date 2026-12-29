import {approaches,stopPlan} from './lift.mjs'
import {segment} from './walk3d.mjs'
import {trajectory} from './journey3d.mjs'
import {walkingGraph,checkpoints} from './engine.mjs'
import {sign} from './signs.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
for(const country of ['JP','HK']){
 let choices=0,stations=0
 for(const row of JSON.parse(readFileSync(new URL('./'+country.toLowerCase()+'.json',import.meta.url)))){
  const r={...row,country}
  const list=approaches(r)
  if(list.length)stations++
  for(const {plan,d} of list){
   choices++
   assert.deepEqual(plan,stopPlan(r,d))
   assert(plan.source_url.startsWith('https://'))
   const graph=walkingGraph(plan)
   assert.deepEqual(checkpoints(graph,-1),plan.steps)
   graph.edges.at(-1).blocked=true
   assert.deepEqual(checkpoints(graph,-1),[])
   const model={...r,...plan}
   const parts=plan.steps.map((s,i)=>segment(model,i))
   assert.equal(parts.at(-1).kind,'entrance')
   assert(!plan.steps.at(-1).includes('で'))
   assert.equal(plan.floors.at(-1),plan.floors.at(-2))
   const path=trajectory(model,parts)
   assert(path.length>0&&path.path.every(p=>p.xyz[2]===0))
   for(const s of plan.steps)for(let lang=0;lang<5;lang++)assert(sign(s,lang))
  }
 }
 console.log(country,stations,choices)
}
