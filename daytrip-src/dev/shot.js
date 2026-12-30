// 개발용 캡처: main.js의 장면 구성(조명·이웃 모형·시간)을 그대로 만들어 하강 진행률 t의 화면을 저장한다. 배포 빌드에는 포함되지 않는다.
import * as T from 'three'
import {city} from '../city'
import {place,dispose,slots} from '../places'
import regions from '../regions.json' with {type:'json'}
import {viewEntry,fly,prepare} from '../flight.js'
import {approach} from '../panorama.js'
import {load} from '../store.js'
const W=innerWidth,H=innerHeight
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(devicePixelRatio);renderer.setSize(W,H)
document.body.append(renderer.domElement)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
const scene=new T.Scene(),clock={value:0},night={value:0}
const sun=new T.DirectionalLight(0xffecd3,2.8),ambient=new T.HemisphereLight(0xfffaff,0xc1b5b3,1.72)
sun.position.set(-8,13,6);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10})
sun.shadow.mapSize.setScalar(2048);sun.shadow.normalBias=.002;sun.shadow.bias=-.00025
scene.add(sun,ambient)
function setTime(m){
 const dark=T.MathUtils.smoothstep(Math.abs(m-735),300,485);night.value=dark
 sun.intensity=3.15-dark*2.36;ambient.intensity=1.16-dark*.36
 ambient.color.set(0xfffaff).lerp(new T.Color(0x688bef),dark)
 sun.color.set(0xffebd5).lerp(new T.Color(0x738dff),dark)
}
let key,model,map,sites=[],entry
const settle=()=>new Promise(r=>setTimeout(r,600))
window.__shot=async(id,i,t,{time=540,real=false,lens=null,pan=0,blur=false,solo=false,swoop=null}={})=>{
 const k=[id,i,time,real].join()
 if(k!==key){
  model?.dispose();if(map)dispose(map);sites.forEach(dispose)
  const slot0=i<5?i:(i+id)%5;await Promise.all((solo?[i]:slots.map((_,j)=>j===slot0?i:j)).map(j=>load(regions[id][j].n)))
  key=k;setTime(time);map=city(id,night);scene.add(map)
  const slot=i<5?i:(i+id)%5
  sites=slots.map(([x,z],j)=>{
   if(solo&&j!==slot)return null
   const g=place(id,j===slot?i:j,regions[id][j===slot?i:j],night,clock,j,()=>{renderer.shadowMap.needsUpdate=true})
   g.position.set(x,.004,z);scene.add(g);return g
  })
  const mine=sites[slot];sites=sites.filter(Boolean)
  const cam=new T.PerspectiveCamera(13,W/H,.015,300),d=Math.max(15/(W/H),14.6)/(2*Math.tan(6.5*Math.PI/180))
  cam.position.set(Math.sin(-.5)*Math.cos(.57),Math.sin(.57),Math.cos(-.5)*Math.cos(.57)).multiplyScalar(d);cam.lookAt(0,0,0)
  cam.updateProjectionMatrix();cam.projectionMatrix.elements[9]=.08
  entry=viewEntry(cam,mine,night);if(real)entry=approach(entry);if(real==='3d')delete entry.pano
  model=prepare(entry,scene);renderer.shadowMap.needsUpdate=true
  await settle()
 }
 if(swoop==null)delete entry.swoop;else entry.swoop=swoop
 if(lens!=null){model.pose(lens,W/H,pan,0);model.render(renderer,1)}
 else{const p=t>0&&t<1?t-1/75:t;if(blur){fly(model.camera,p,W/H,entry);model.render(renderer,p)}fly(model.camera,t,W/H,entry);model.render(renderer,t)}
 const at=performance.now();renderer.getContext().finish()
 let tri=0;model.scene?.traverse?.(o=>{if(o.isMesh&&o.visible)tri+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count||1)});window.__info={tri,...renderer.info.render,ms:performance.now()-at}
 return renderer.domElement.toDataURL('image/png')
}
