import * as T from 'three'
import {rng} from './arch.js'
// 잎 하나하나를 삼각형으로 만든 나무. 가까운 나무는 잎이 많은 형상, 먼 나무는 큰 잎 몇십 장으로 그린다.
function foliage(kind,near){
 const r=rng(kind*9.7+3.1),pos=[],nor=[],col=[],V=T.Vector3
 const leaf=(p,n,s,c)=>{
  const a=new V(r()-.5,r()-.5,r()-.5).cross(n).normalize(),b=a.clone().cross(n).normalize(),t=r()*6.28,u=a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t)),w=u.clone().cross(n)
  for(const q of [p.clone().addScaledVector(u,s),p.clone().addScaledVector(u,-s*.5).addScaledVector(w,s*.8),p.clone().addScaledVector(u,-s*.5).addScaledVector(w,-s*.8)]){pos.push(q.x,q.y,q.z);nor.push(n.x,n.y,n.z);col.push(c,c*(1+.05*r()),c*(.8+.2*r()))}
 }
 if(kind===2){ // 야자
  const fronds=near?15:9,seg=near?7:4
  for(let i=0;i<fronds;i++){
   const a=i/fronds*6.283+r()*.3,up=.5+r()*.55,L=.95+r()*.2,at=t=>new V(Math.cos(a)*L*t,up*t*.55-1.05*t*t*(.7+.3*Math.sin(i*2)),Math.sin(a)*L*t)
   for(let j=0;j<seg;j++){const t=j/seg,q=(j+1)/seg,A=at(t),B=at(q),s=new V(-Math.sin(a),0,Math.cos(a)),w=.16*Math.sin(Math.PI*(t*.86+.14)),W=.16*Math.sin(Math.PI*(q*.86+.14)),n=new V(0,1,0)
    for(const e of [1,-1]){const a1=A.clone().addScaledVector(s,e*w).add(new V(0,-w*.6,0)),b1=B.clone().addScaledVector(s,e*W).add(new V(0,-W*.6,0));for(const p of [A,B,b1,A,b1,a1]){pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);const c=.75+.35*t;col.push(c,c,c*.8)}}}
  }
 }else{
  const N=near?2300:110,s=near?.058:.26
  // 덩어리 몇 개로 이루어진 수관
  const blobs=kind===1?Array.from({length:7},(_,i)=>[0,-.85+i*.33,0,.74*(1-i/7.6)]):[[0,.18,0,.72],...Array.from({length:8},(_,i)=>{const a=i*2.4+r();return [Math.cos(a)*.5,-.28+.2*(i%4)+r()*.12,Math.sin(a)*.5,.36+r()*.17]})]
  const total=blobs.reduce((a,b)=>a+b[3]*b[3],0)
  for(const [x,y,z,R] of blobs)for(let i=0,m=Math.round(N*R*R/total);i<m;i++){
   const u=r()*2-1,t=r()*6.283,q=Math.sqrt(1-u*u),n=new V(q*Math.cos(t),u,q*Math.sin(t)),d=R*(.72+.32*r())
   const p=new V(x,y,z).addScaledVector(n,d);if(kind===1)p.y=y+n.y*R*.5
   const soft=p.clone().add(new V(0,.35,0)).normalize().lerp(n,.45).normalize()
   leaf(p,soft,s*(.7+.6*r())*(kind===1?.85:1),(.62+.34*(d/R-.7)/.32+.22*(p.y+.4))*(.86+.28*r()))
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 return g
}
function stems(kind){
 const pos=[],nor=[],r=rng(kind+5.3),V=T.Vector3
 const limb=(a,b,p,q,n=6)=>{const d=b.clone().sub(a).normalize(),u=new V(d.z,d.x,-d.y).cross(d).normalize(),w=u.clone().cross(d),at=(o,i,R)=>o.clone().addScaledVector(u,Math.cos(i/n*6.283)*R).addScaledVector(w,Math.sin(i/n*6.283)*R)
  for(let i=0;i<n;i++){const A=at(a,i,p),B=at(a,i+1,p),C=at(b,i+1,q),D=at(b,i,q);for(const v of [A,B,C,A,C,D]){pos.push(v.x,v.y,v.z);const c=v.clone().sub(v===A||v===B?a:b).normalize();nor.push(c.x,c.y,c.z)}}}
 if(kind===2){let p=new V(0,0,0);for(let i=1;i<=6;i++){const q=new V(.04*i*i*.12,i/6,0);limb(p,q,.024-.0016*i,.0225-.0016*i,7);p=q}}
 else{limb(new V(0,0,0),new V(.02,.62,0),.05,.034,7);if(kind===0)for(let i=0;i<5;i++){const a=i*1.26+r(),h=.42+.05*i;limb(new V(.01,h,0),new V(Math.cos(a)*.24,h+.3,Math.sin(a)*.24),.024,.009,5)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return g
}
const cache={},shape=(f,k,n)=>cache[f.name+k+n]??=f(k,n)
const PALM={sea:.35,me:.7,la:.35},TONE={kr:[.2,.46,.27],jp:[.235,.42,.22],hk:[.25,.42,.2],tw:[.26,.45,.21],cn:[.23,.4,.24],sea:[.27,.48,.22],eu:[.24,.42,.23],us:[.25,.42,.23],me:[.22,.35,.24],in:[.25,.45,.22],la:[.27,.46,.22]}
export function flora(group,trees,ground,cult,seed,at,clear,palm,fir){
 const lists={},r=rng(seed+.71),tone=TONE[cult]||TONE.jp,c=new T.Color(),o=new T.Object3D()
 for(let i=0;i<trees.length;i+=3){
  const x=trees[i]/10,z=trees[i+1]/10,R=trees[i+2]/10,d=Math.hypot(x-at[0],z-at[1]);if(!clear(x,z,R))continue
  const q=r(),kind=q<(palm??PALM[cult]??0)?2:q>1-(fir??.06)?1:0;(lists[kind+(d<62?'n':'f')]??=[]).push([x,z,R,r(),r()])
 }
 for(const [k,list] of Object.entries(lists)){
  const kind=+k[0],near=k[1]==='n'
  const leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  // 잎은 뒷면도 같은 법선으로 밝혀 수관이 부드럽게 둥글어 보인다
  leaf.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}
  const L=new T.InstancedMesh(shape(foliage,kind,near),leaf,list.length),S=new T.InstancedMesh(shape(stems,kind),new T.MeshLambertMaterial({color:kind===2?0x8a7660:0x54453a}),list.length)
  list.forEach(([x,z,R,a,b],i)=>{
   const y=ground(x,z),h=kind===2?7+a*5:kind===1?R*3.4:R*2.55
   o.rotation.set(0,a*6.283,0);o.position.set(x,y-.1,z);o.scale.set(h,h,h);o.updateMatrix();S.setMatrixAt(i,o.matrix)
   o.position.y=y+(kind===2?h:kind===1?h*.52:h*.66);kind===2?o.scale.setScalar(2.9+b):kind===1?o.scale.set(R*1.05,h*.5,R*1.05):o.scale.set(R,R*(.86+.24*b),R);o.updateMatrix();L.setMatrixAt(i,o.matrix)
   c.setHSL(tone[0]+(b-.5)*.05-(kind===2?.02:0)+(kind===1?.07:0),tone[1]*(kind===1?.75:1),tone[2]*(.88+a*.3)*(kind===1?.75:1.1));L.setColorAt(i,c)
  })
  L.castShadow=L.receiveShadow=S.castShadow=true;L.frustumCulled=S.frustumCulled=false;L.name='tree';S.name='trunk';group.add(L,S)
 }
}
