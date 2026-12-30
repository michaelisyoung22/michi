import * as T from 'three'
import {gunzipSync} from 'fflate'
// 거리장으로 새긴 조각상. 장소를 받을 때 함께 받아 둔다. 좌표는 m, 앞이 +z, 밑면이 y=0.
export const CAST={293:['kamakura'],54:['kamakura'],261:['sinheung'],129:['tiantan'],604:['christ'],535:['liberty'],622:['sejong','yi','haetae'],361:['merlion'],589:['sphinx'],159:['nanba','haetae'],418:['trafalgar','saint'],0:['haetae'],174:['fox'],134:['tiantan']}
const cache=new Map()
// 브라우저 밖(검사 스크립트)에서는 setCaster로 읽는 법을 넣는다. 없으면 조각상 없이 진행한다
let read=async k=>{const r=await fetch(new URL('m/'+k+'.bin',globalThis.ROOT||document.baseURI));if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()}
export const setCaster=f=>{read=f}
export const cast=k=>cache.get(k)
export function parse(buf){
 let b=new Uint8Array(buf);if(b[0]===31&&b[1]===139)b=gunzipSync(b)
 const h=new DataView(b.buffer,b.byteOffset,24),n=h.getUint32(0,true),t=h.getUint32(4,true),lo=[8,12,16].map(i=>h.getFloat32(i,true)),s=h.getFloat32(20,true)
 const pos=new Float32Array(n*3),nor=new Int8Array(n*4),col=new Uint8Array(n*4),ix=new Uint32Array(t*3);let o=24
 for(let a=0;a<3;a++)for(let i=0;i<n;i++,o+=2)pos[i*3+a]=lo[a]+s*(b[o]|b[o+1]<<8)
 for(let a=0;a<3;a++)for(let i=0;i<n;i++)nor[i*4+a]=b[o++]<<24>>24
 // 화면색을 선형값으로 옮긴다
 const L=Uint8Array.from({length:256},(_,i)=>255*(i<11?i/255/12.92:((i/255+.055)/1.055)**2.4)+.5)
 for(let a=0;a<3;a++)for(let i=0;i<n;i++)col[i*4+a]=L[b[o++]]
 const m=t*3;let v=0;for(let i=0;i<m;i++){v=v+(b[o+i]|b[o+m+i]<<8|b[o+2*m+i]<<16|b[o+3*m+i]<<24)|0;ix[i]=v}
 for(let i=0;i<n;i++)col[i*4+3]=255
 return {n,t,pos,nor,col,ix}
}
export function geometry(k){
 const c=cache.get(k);if(!c)return null
 if(!c.g){const g=c.g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(c.pos,3));g.setAttribute('normal',new T.BufferAttribute(c.nor,4,true));g.setAttribute('color',new T.BufferAttribute(c.col,4,true));g.setIndex(new T.BufferAttribute(c.ix,1))}
 return c.g.clone()
}
export const statue=(k,gloss=.1)=>{const g=geometry(k);if(!g)return null;const m=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:28,specular:new T.Color(gloss,gloss,gloss*.92)}));m.castShadow=m.receiveShadow=true;return m}
export const fetchCast=ks=>Promise.all(ks.filter(k=>!cache.has(k)).map(k=>read(k).then(b=>{cache.set(k,parse(b))}).catch(()=>{})))
