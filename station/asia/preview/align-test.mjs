import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {alignment} from './align.mjs'
import anchors from './anchors.mjs'
const rows=JSON.parse(readFileSync(new URL('./jp.json',import.meta.url)))
const paths=rows.flatMap(r=>[r,...r.routes||[]].map(plan=>alignment({...r,country:'JP'},plan))).filter(a=>a.length)
assert.equal(paths.length,20)
assert.equal(paths.filter(a=>a.length===1).length,9)
assert.equal(paths.filter(a=>a.map(p=>p.id).join()==='tokyo,tLift,metroGate,toJR,jrGate').length,7)
assert.equal(new Set(paths.flat().map(p=>p.id)).size,Object.keys(anchors).length-2)
for(const item of Object.values(anchors)){
 assert(item.source.every(x=>/^(node|way)\/\d+$/.test(x)))
 assert(item.lines.flat(2).every(v=>Number.isFinite(v)&&Math.abs(v)<800))
}
for(const [id,start,end] of [['toJR','metroGate','jrGate'],['toCentral','tLift','metroGate'],['toEast','sLift','mEast']]){
 const line=anchors[id].lines[0]
 assert.deepEqual(line[0],anchors[start].lines[0][0])
 assert.deepEqual(line.at(-1),anchors[end].lines[0][0])
}
assert.notDeepEqual(anchors.east.lines,anchors.mEast.lines)
assert.notDeepEqual(anchors.eastWest.lines[0].at(-1),anchors.west.lines[0][0])
const r={country:'JP',operator:'Tokyo Metro',local:'新宿'}
assert.deepEqual(alignment(r,{steps:['エレベーター','東改札 B1F']}),[])
console.log('20 routes with projected landmarks, 9 single landmark routes')
