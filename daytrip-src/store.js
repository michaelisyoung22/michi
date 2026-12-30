import {gunzipSync,strFromU8} from 'fflate'
// 장소 자료는 처음 여는 순간에 한 곳씩 받는다. 받은 파일은 서비스 워커가 기기에 남긴다.
export const bytes=b=>gunzipSync(Uint8Array.from(atob(b),c=>c.charCodeAt(0)))
export const unpack=b=>JSON.parse(strFromU8(bytes(b)))
const cache=new Map(),pending=new Map()
const at=n=>new URL('d/'+n+'.json',typeof document==='undefined'?'file:///':document.baseURI)
let read=n=>fetch(at(n)).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()})
export const setReader=f=>{read=f}
export const get=n=>cache.get(n)
export const has=n=>cache.has(n)
export function load(n){
 if(cache.has(n)){const v=cache.get(n);cache.delete(n);cache.set(n,v);return Promise.resolve(v)}
 if(!pending.has(n))pending.set(n,read(n).then(d=>{
  for(const k of ['b','r','a','t','l','dem','far'])if(typeof d[k]==='string')d[k]=unpack(d[k])
  cache.set(n,d);while(cache.size>24)cache.delete(cache.keys().next().value)
  return d
 }).finally(()=>pending.delete(n)))
 return pending.get(n)
}
