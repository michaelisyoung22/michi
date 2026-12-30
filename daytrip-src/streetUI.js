import {approach,credits} from './panorama.js'
import * as T from 'three'
import {prepare,fly,seconds} from './flight.js'
import {cities} from './imports.js'
import regions from './regions.json' with {type:'json'}
import {load} from './store.js'
import './street.css'
const $=s=>document.querySelector(s)
const featured=[24,2,4,4,14,10]
export function studio(renderer,board,anchor,restore,info){
 credits()
 let model,entry,city,num,hold,needs,auto=false,elapsed=0,dir=0,wait=0
 let pan=0,tilt=0,lensTime=1,dest=1,loaded=true,turn=0,origin,parting=null
 const selector=$('#walkPlace'),controls=[...document.querySelectorAll('#lens button')]
 function highlight(i){controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
 function lens(i){
  auto=false;dir=0
  origin=model.camera.clone()
  dest=i;lensTime=0;needs=true;pan=tilt=0;highlight(i)
 }
 controls.forEach((b,i)=>b.onclick=()=>lens(i))
 function track(direction){
  dir=direction;needs=true;hold=null
  document.body.classList.toggle('flying',!!direction)
  if(direction)highlight(-1)
 }
 function start(){
  parting=null;elapsed=0;wait=0;pan=tilt=0;lensTime=1;dest=1
  document.body.style.setProperty('--flightControls',0);document.body.style.setProperty('--flightBoard',1);track(1)
 }
 $('#replay').onclick=()=>{auto=false;start()}
 const toggle=document.createElement('button')
 toggle.id='locationMode'
 $('#walkTop').after(toggle)
 toggle.onclick=()=>{auto=false;mount(num,!entry.pano)}
 // 기본은 끝까지 같은 3D 장면으로 도착한다. 360° 사진은 버튼으로 고른다.
 async function mount(i,real=false){
  const mine=++turn,item=regions[city][i],note=document.querySelector('#loading')
  if(i>=0){document.body.classList.add('loading');note.textContent=item.name+' 불러오는 중'
   try{await load(item.n)}catch{if(mine===turn){note.textContent='지도 자료를 받지 못했습니다. 연결을 확인해 주세요.';setTimeout(()=>{document.body.classList.remove('loading');if(mine===turn&&!model){document.body.classList.remove('walking');restore()}},2400)}return}
   if(mine!==turn)return
   await new Promise(r=>setTimeout(r,30));if(mine!==turn)return
   document.body.classList.remove('loading')}
  model?.dispose()
  num=i;entry=anchor(i)
  const nearby=approach(entry)
  toggle.hidden=!nearby.pano
  if(real)entry=nearby
  toggle.textContent=entry.pano?'3D 거리로 돌아가기':'주변 360° 사진 보기'
  entry.refresh=()=>{needs=true}
  model=prepare(entry,board)
  if(loaded)model.warm(renderer,innerWidth/innerHeight)
  const credit=entry.site.userData.credit
  $('#modeText').textContent=(entry.n===47?'도쿄돔 3D · 위치 및 크기 추정':entry.n===0?'국가유산청 근정전 · 근정문 · 행각 3D':credit?credit+' 실측 건물 + 지도 기반 모형':'지도 기반 모형 · 외벽 세부는 추정')+' · 드래그로 둘러보기'
  if(entry.pano)$('#modeText').textContent='주변 360° · 기존 도착점에서 '+Math.round(entry.pano.d)+'m · '+entry.pano.date+' · Irvin Chen'
  const spot=regions[city][i]
  const lat=spot.lat-entry.z/111320,lng=spot.lng+entry.x/(111320*Math.cos(spot.lat*Math.PI/180))
  $('#streetGoogle').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat+','+lng+'&heading='+((Math.atan2(entry.fx,-entry.fz)*180/Math.PI+360)%360)
  renderer.shadowMap.needsUpdate=true
  selector.value=i
  $('#mapModel').hidden=i<0
  start()
 }
 selector.onchange=()=>{auto=false;mount(Number(selector.value))}
 function open(id,i=featured[id]??0,play=false){
  auto=play;city=id
  selector.replaceChildren(...regions[city].map((p,j)=>new Option(p.district+' · '+p.name,j)))
  $('#walkName').textContent=cities[city]+'  /  '+regions[city].length+'곳'
  document.body.classList.add('walking')
  mount(i)
 }
 function close(){
  if(!model){turn++;document.body.classList.remove('walking','loading');restore();return}
  track(0)
  model.dispose();model=null;hold=parting=null
  document.body.classList.remove('walking')
  renderer.shadowMap.needsUpdate=true;restore()
 }
 // 뒤로 갈 때도 장면을 끊지 않고 내려온 길을 되감는다. 한 번 더 누르면 바로 닫는다.
 function leave(){
  if(!model){close();return}
  if(dir===-1||!loaded){close();return}
  auto=false;hold=null
  parting=dir?null:model.camera.clone()
  if(!dir)elapsed=1
  track(-1)
 }
 $('#backWalk').onclick=leave
 $('#mapModel').onclick=()=>{close();info(num)}
 const canvas=renderer.domElement
 canvas.addEventListener('pointerdown',e=>{
  if(!model||dir||lensTime<1)return
  auto=false;hold=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
  if(!model||!hold)return
  pan+= (e.clientX-hold[0])*.003
  if(!entry.pano)pan=T.MathUtils.clamp(pan,-1.46,1.46)
  tilt=T.MathUtils.clamp(tilt+(e.clientY-hold[1])*.003,-.8,.8)
  hold=[e.clientX,e.clientY];needs=true
 })
 canvas.addEventListener('lostpointercapture',()=>{hold=null})
 window.addEventListener('resize',()=>{needs=true})
 function draw(dt){
  if(!model)return
  if(!dir&&auto&&(wait+=dt)>3.2)track(-1)
  if(!needs)return
  const aspect=innerWidth/innerHeight,c=model.camera
  if(dir){
   document.body.style.setProperty('--flightBoard',1-T.MathUtils.smoothstep(elapsed,0,.085))
   document.body.style.setProperty('--flightControls',T.MathUtils.smoothstep(elapsed,.085,.18))
   fly(c,elapsed,aspect,entry)
   if(parting&&elapsed>.7){
    const k=T.MathUtils.smoothstep(elapsed,.7,1)
    c.position.lerp(parting.position,k);c.quaternion.slerp(parting.quaternion,k)
    c.fov=T.MathUtils.lerp(c.fov,parting.fov,k);c.updateProjectionMatrix()
   }
   model.render(renderer,elapsed)
   if(elapsed===1&&dir===1){track(0);highlight(1);needs=false;return}
   if(elapsed===0&&dir===-1){close();return}
   // 느린 기기에서는 장면을 건너뛰지 않고 조금 길게 내려간다.
   elapsed=T.MathUtils.clamp(elapsed+dir*Math.min(dt,1/24)/seconds,0,1)
   return
  }
  lensTime=Math.min(1,lensTime+dt/1.25)
  const k=lensTime*lensTime*(3-2*lensTime)
  model.pose(dest,aspect,pan,tilt)
  if(k<1){
   c.position.lerp(origin.position,1-k)
   c.quaternion.slerp(origin.quaternion,1-k)
   c.fov=T.MathUtils.lerp(origin.fov,c.fov,k)
   c.updateProjectionMatrix()
  }
  model.render(renderer,1)
  needs=lensTime!==1
 }
 return {open,close,leave,draw,get active(){return !!model||document.body.classList.contains('walking')}}
}
