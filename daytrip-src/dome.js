import * as T from 'three'
import {gunzipSync} from 'fflate'

// koshikawa, 3D東京ドーム(色付き、内部有), CC BY 4.0 via Objaverse.
// The local offset and roof height are fitted to the mapped footprint.
export function dome(group,ground,parts){
 const y=ground(0,12)
 for(const [count,color,data] of parts){
  const b=gunzipSync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)))
  const p=Float32Array.from(new Int16Array(b.buffer,b.byteOffset,count*3),(x,i)=>x*.01+[0,y,12][i%3])
  const F=count>=65536?Uint32Array:Uint16Array
  const indices=new F(b.buffer.slice(b.byteOffset+count*6,b.byteOffset+b.byteLength))
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setIndex(new T.BufferAttribute(indices,1));geo.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({color:new T.Color(...color),side:T.DoubleSide})
  const obj=new T.Mesh(geo,mat)
  obj.name='Tokyo Dome';obj.castShadow=obj.receiveShadow=true;group.add(obj)
 }
 return {X:0,Z:12,height:58,top:y+58,skip:(x,z)=>Math.hypot(x,z-12)<68}
}
