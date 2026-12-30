import * as T from 'three'
import {gunzipSync} from 'fflate'

// Korea Heritage Service (2023), KOGL 1. See PALACE.md for transformation notes.
export function palaceHall(group,ground,redraw,palace){
 const X=9,Z=1,Y=ground(X,Z)
 for(const [section,parts] of palace.entries()){
  for(const [count,[u,v,w,h],data,img] of parts){
   const buf=gunzipSync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)))
   const a=new Int16Array(buf.buffer,buf.byteOffset,count*5)
   const Type=count<65536?Uint16Array:Uint32Array
   const index=new Type(buf.buffer.slice(buf.byteOffset+count*10,buf.byteOffset+buf.byteLength))
   const p=new Float32Array(count*3),uv=new Float32Array(count*2)
   for(let i=0;i<count;i++){
    p[i*3]=a[i*5]/400+X
    p[i*3+1]=a[i*5+1]/400+Y
    p[i*3+2]=a[i*5+2]/400+Z+(section>=3?25:0)
    uv[2*i]=(a[i*5+3]+30000)/60000*w+u
    uv[2*i+1]=(a[i*5+4]+30000)/60000*h+v
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(p,3))
   g.setAttribute('uv',new T.BufferAttribute(uv,2))
   g.setIndex(new T.BufferAttribute(index,1))
   g.computeVertexNormals()
   const m=new T.MeshLambertMaterial({side:T.DoubleSide})
   if(typeof Image!=='undefined'){
    const t=new T.TextureLoader().load('data:image/webp;base64,'+img,redraw)
    t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=4
    t.wrapS=t.wrapT=T.RepeatWrapping;m.map=t;m.emissiveMap=t;m.emissive.setScalar(.23)
   }
   // 원본을 줄이면서 근정문 기와면에 틈이 생겨 위에서 보면 초록 처마 밑면이 비친다. 좌표는 그대로 두고 위에서 보이는 밑면만 기와색으로 칠한다.
   m.onBeforeCompile=s=>{
    s.vertexShader='varying float downward;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n downward=-normal.y;')
    s.fragmentShader='varying float downward;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     if(!gl_FrontFacing&&downward>.25){diffuseColor.rgb=vec3(.030,.030,.033);totalEmissiveRadiance*=0.;}`)
   }
   const o=new T.Mesh(g,m)
   o.name='KHS/'+section;o.receiveShadow=o.castShadow=true
   group.add(o)
  }
 }
 return {X,Z,height:26,top:Y+26,skip:(x,z)=>Math.hypot(x-X,z-Z)<13}
}
