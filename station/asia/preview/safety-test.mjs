import {route} from './engine.mjs'
import assert from 'node:assert/strict'
const edge={from:'a',to:'b',source:'fixture',type:'lift',status:'official',wheelchair:true,stepFree:true}
for(const mode of ['wheelchair','stepFree']){
 const path=patch=>route([{...edge,...patch}],'a','b',mode)
 assert.equal(path({}).length,1)
 for(const patch of [{type:'escalator'},{type:'stairs'},{stepFree:false},{status:'partial'},{closed:true},{blocked:true},{outOfService:true},{[mode]:'false'},{source:null}])assert.equal(path(patch),null)
}
console.log('Access restrictions passed')
for(const patch of [{outOfService:true},{blocked:true}])assert.equal(route([{...edge,...patch}],'a','b'),null)
