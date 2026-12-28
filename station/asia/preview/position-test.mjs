import assert from 'node:assert/strict'
import {nearby,signCandidates} from './scan.mjs'
const labels=[['A11'],['A1'],['B12a 出入口']]
assert.deepEqual(signCandidates('Exit A1 / B12a',labels),[1,2])
assert.deepEqual(signCandidates('Ｂ１２Ａ 出口',labels),[2])
assert.deepEqual(signCandidates('Exit B12',labels),[])
const origin={latitude:37,longitude:127,accuracy:20}
const distance=nearby(origin)
assert.equal(distance({p:[37,127]}),0)
assert.equal(distance({}),Infinity)
assert.equal(distance.error,20)
assert.equal(nearby({...origin,accuracy:5000}),null)
assert.equal(nearby({...origin,latitude:NaN}),null)
console.log('Sign candidates and GPS accuracy checks passed')
import {kyotoLink,linkDepth} from './walk3d.mjs'
import {readFileSync} from 'node:fs'
const kyoto=JSON.parse(readFileSync(new URL('jp.json',import.meta.url))).find(r=>r.operator==='Kintetsu')
assert.deepEqual(kyoto.routes.map(p=>kyotoLink({...kyoto,...p})),[true,false,false])
assert.equal(linkDepth(0,1),linkDepth(1,0))
assert.equal(linkDepth(1,1),linkDepth(2,0))
assert.equal(linkDepth(2,1),2)
assert.deepEqual(signCandidates('Exit X-A1 / A11K',labels),[])
assert.deepEqual(signCandidates('Exit A1, Exit A1',labels),[1])
