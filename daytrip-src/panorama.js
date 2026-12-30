import * as T from 'three'
const photos=[['2026-06-09','https://panoramax.osm.tw/api/pictures/4c7be89c-6c50-4f6c-8c0d-d2ab769504f0/hd.jpg'],['2025-07-28','https://panoramax.osm.tw/api/pictures/62eee63b-c8db-43dd-83db-0a02e9bd93c0/hd.jpg'],['2026-02-19','https://panoramax.osm.tw/api/pictures/5dd697e1-ee92-416b-bc81-0871896a371f/hd.jpg'],['2026-02-19','https://panoramax.osm.tw/api/pictures/90f74420-8c64-4fcb-91e8-7799f000ba9c/hd.jpg'],['2026-02-21','https://panoramax.osm.tw/api/pictures/67478e45-238e-4fcc-920f-0b19d67c39a2/hd.jpg']]

export function approach(e){
 const p=e.site.userData.data.x
 if(!p)return e
 // Map headings run clockwise from north. Keep the station on the left of the moat in view.
 const heading=T.MathUtils.degToRad(p.heading+({48:151,174:-155,191:-22,193:11,66:5}[e.n]||0))
 const yaw=-heading
 return {...e,pano:p,x:p.x,z:p.z,fx:Math.sin(heading),fz:-Math.cos(heading),back:0,tilt:e.n===193?.21:.125,
  turn:Math.atan2(Math.sin(yaw-e.az),Math.cos(yaw-e.az))}
}
// 사진을 화면에 덮지 않고 촬영 지점에서 3D 형상으로 투영한다(contact.js). 카메라가 촬영 지점에
// 가까워질수록 두 시선이 겹치면서 표면이 사진으로 채워지고, 중간 장면도 형상의 시차를 그대로 유지한다.
export function surround(e,uniforms){
 const p=e.pano
 if(!p)return
 let alive=true,loaded=false
 const map=new T.TextureLoader().load(new URL(p.image,document.baseURI).href,()=>{if(alive){loaded=true;e.refresh?.()}})
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=T.RepeatWrapping;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const turn=-Math.PI/2-T.MathUtils.degToRad(p.heading)
 uniforms.sphereMap.value=map
 uniforms.sphereTurn.value.set(Math.cos(turn),Math.sin(turn))
 uniforms.sphereAt.value.set(e.x,e.ground(e.x,e.z)+1.7,e.z).multiplyScalar(e.scale).add(e.origin)
 return {
  // 드론·망원처럼 촬영 지점을 벗어나면 사진이 형상과 어긋나므로 모형만 남긴다.
  update(t,camera){
   const away=t===1&&camera?camera.position.distanceTo(uniforms.sphereAt.value)/e.scale:0
   uniforms.spherePower.value=loaded?T.MathUtils.smoothstep(t,.46,.66)*(1-T.MathUtils.smoothstep(away,1,5)):0
  },
  dispose(){alive=false;uniforms.sphereMap.value=null;uniforms.spherePower.value=0;map.dispose()}
 }
}
export function credits(){
 const aside=document.createElement('p')
 aside.append('360° 현장 사진 · Irvin Chen / Panoramax · 해상도 조정 · ')
 for(const [text,href] of [['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],...photos]){
  const link=document.createElement('a');link.href=href;link.textContent=text;aside.append(link,' ')
 }
 document.querySelector('#credit').append(aside)
}
