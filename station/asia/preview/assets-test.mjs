import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
const load=p=>readFileSync(new URL(p,import.meta.url))
const hash=b=>createHash('sha256').update(b).digest('hex')
for(const [k,v] of Object.entries(JSON.parse(load('geometry/source.json')))){
 const b=load('geometry/'+k+'.bin')
 assert.equal(hash(b),v.sha256)
 let size=0
 for(let i=0;i<4;i++){
  const n=b.readUInt32LE(i*4)
  assert(n>0&&n%3===0)
  size+=n
 }
 assert.equal(size*6+16,b.length)
}
for(const lang of ['kor','jpn','chi_tra','chi_sim']){
 const data=gunzipSync(load('../ocr/'+lang+'.traineddata.gz'))
 assert(load('../ocr/MODELS.txt').toString().includes(lang+' '+hash(data)))
}
console.log('Geometry and OCR checks passed')
