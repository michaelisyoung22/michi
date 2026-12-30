import {viewEntry} from './flight.js'
import {studio} from './streetUI.js'
import * as T from 'three'
import '@fontsource/anton/latin.css'
import '@fontsource-variable/inter'
import './style.css'
import {city} from './city'
import {place,dispose,slots} from './places'
import {load} from './store'
import regions from './regions.json' with {type:'json'}
import {cities,titles,countries,nations} from './imports'
import {openPlanner,receiveShared} from './planner'
const $=s=>document.querySelector(s)

const trips=[
 [['경복궁','광화문을 지나 근정전의 단청과 경회루 연못을 둘러보세요.'],['북촌한옥마을','가회동 골목을 따라 기와지붕 너머 남산을 바라보세요. 주거 지역에서는 조용히 걸어 주세요.'],['명동','명동성당에서 출발해 상점과 길거리 음식이 가득한 명동길을 걸어 보세요.'],['N서울타워','남산 케이블카를 타고 올라 서울 도심에 불이 켜지는 순간을 만나세요.'],['반포한강공원','달빛광장에 앉아 한강 야경을 즐겨 보세요. 달빛무지개분수는 계절과 날씨에 따라 운영됩니다.']],
 [['센소지','가미나리몬의 붉은 등 아래에서 나카미세 거리를 따라 본당으로 걸어가세요.'],['도쿄 스카이트리','스미다강 건너 도쿄의 전경을 전망대에서 감상하세요.'],['시부야 교차로','하치코 동상에서 출발해 수많은 사람이 한꺼번에 건너는 교차로를 경험해 보세요.'],['도쿄 타워','시바공원 산책로에서 붉은 타워를 한 프레임에 담아 보세요.'],['신주쿠','고층 빌딩 사이를 걷고 오모이데요코초 골목에서 하루를 마무리하세요.']],
 [['웡타이신 사원','향이 피어오르는 사원의 붉은 기둥과 화려한 지붕을 둘러보세요.'],['빅토리아 피크','피크 트램을 타고 올라 루가드 로드에서 홍콩섬과 항구를 내려다보세요.'],['센트럴','미드레벨 에스컬레이터를 타고 소호 골목의 카페들을 찾아보세요.'],['빅토리아 하버','스타 페리를 타고 침사추이 산책로로 건너가 홍콩섬의 야경을 감상하세요.'],['몽콕','사이영초이 거리의 간판을 따라 걸으며 야시장과 로컬 간식을 즐겨 보세요.']]
]
const descriptions=[
 ['해자 옆 산책로를 따라 천수각으로 올라가세요.','공중정원 전망대에서 요도가와의 물길을 따라가 보세요.','난바역 주변의 골목과 먹거리를 즐겨 보세요.','신세카이의 복고풍 간판 사이로 타워를 올려다보세요.','에비스바시에서 네온사인이 비치는 물길을 바라보세요.'],
 ['붉은 도리이가 이어지는 산길을 걸어 보세요.','목조 무대에서 교토 시내를 내려다보세요.','시장 안에서 교토의 절임 채소와 간식을 만나 보세요.','연못에 비친 금빛 누각을 감상하세요.','노노미야 신사를 지나 바람에 흔들리는 대나무 소리를 들어 보세요.'],
 ['호수를 가로지르는 다리와 정자를 따라 산책하세요.','마이즈루 공원의 성벽과 돌길을 걸어 보세요.','신사 경내에서 하카타의 전통 축제 장식을 살펴보세요.','운하를 낀 산책로에서 나카스 강변으로 이어가세요.','모모치 해변과 하카타만의 야경을 내려다보세요.']
]
for(let j=3;j<regions.length;j++)trips.push(regions[j].slice(0,5).map((p,i)=>[p.name,descriptions[j-3]?.[i]??p.district+' · '+p.local]))
const times=[540,690,870,1050,1200],two=n=>String(n).padStart(2,'0')
function time(t){
 const h=Math.floor(t/60)%24
 return [two(h%12||12)+':'+two(Math.floor(t%60)),h<12?'AM':'PM']
}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(16,1,.015,300)
let renderer
try{renderer=new T.WebGLRenderer({antialias:true,alpha:true})}
catch{
 const el=document.createElement('canvas')
 renderer={domElement:el,setPixelRatio(){},setSize(){},render(){cam.updateMatrixWorld()},shadowMap:{}}
 $('#shadow').textContent='3D 모형에는 WebGL 2가 필요합니다. 지역 지도와 일정은 계속 사용할 수 있어요.'
}
$('#world').append(renderer.domElement)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const sun=new T.DirectionalLight(0xffecd3,2.8),ambient=new T.HemisphereLight(0xfffaff,0xc1b5b3,1.72)
sun.position.set(-8,13,6);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10})
sun.shadow.mapSize.setScalar(2048);sun.shadow.normalBias=.002;sun.shadow.bias=-.00025
scene.add(sun,ambient)
let sites=[], extras=null, restorePanel=false, id,model,t,active,pins,points,playing=false,angle=-.5,pitch=.57,zoom=1,focus=0,dirty=true
const clock={value:0},night={value:0},slider=$('#track input')
$('#ticks').innerHTML=Array.from({length:13},(_,i)=>'<b style="left:'+i/12*100+'%">'+time(i*120).join(' ').replace(':00','').replace(/^0/,'')+'</b>').join('')+times.map(m=>'<em style="left:'+m/14.4+'%"></em>').join('')
let turn=0
const busy=(on,text='')=>{document.body.classList.toggle('loading',on);if(text)$('#loading').textContent=text}
async function select(n){
 const mine=++turn
 $('#city').value=n;busy(true,cities[n]+' 불러오는 중')
 try{await Promise.all(slots.map((_,i)=>load(regions[n][i].n)))}
 catch{if(mine===turn)$('#loading').textContent='지도 자료를 받지 못했습니다. 연결을 확인한 뒤 도시를 다시 선택해 주세요.';return}
 if(mine!==turn)return
 if(model)dispose(model)
 sites.forEach(dispose);sites=[];extras=null
 id=n;model=city(n,night);scene.add(model);renderer.shadowMap.needsUpdate=true
 $('h1').textContent=titles[id]
 const long=titles[id].length;$('h1').style.fontSize=long>7?'min('+(112/long).toFixed(1)+'vw,27dvh)':id===5?'min(15.8vw,29dvh)':''
 points=[]
 slots.forEach((s,i)=>mount(i,i))
 $('#pins').replaceChildren()
 pins=trips[n].map(([name],i)=>{
  let el=document.createElement('button');el.className='pin'
  el.innerHTML=name+'<small>'+time(times[i]).join(' ')+'</small>'
  el.onclick=()=>{pause();setTime(times[i]);walk.open(id,i)};$('#pins').append(el);return el
 })
 reset();setTime(times[0]);pause();busy(false)
 try{localStorage.setItem('daytrip.city',n)}catch{}
}
function mount(i,number){
 if(sites[i])dispose(sites[i])
 const next=place(id,number,regions[id][number],night,clock,i,()=>{dirty=true;renderer.shadowMap.needsUpdate=true})
 const scale=next.userData.scale
 const [x,z]=slots[i]
 next.position.set(x,0.004,z)
 points[i]=[x,0.004+next.userData.pin*scale,z+next.userData.at*scale]
 scene.add(next);sites[i]=next
 renderer.shadowMap.needsUpdate=true
}
function reset(){angle=-.5;pitch=.57;zoom=1;dirty=true}
function setTime(m){
 t=m;slider.value=t;active=Math.max(0,times.findLastIndex(v=>v<=t))
 const dark=T.MathUtils.smoothstep(Math.abs(t-735),300,485)
 night.value=dark;$('#sky').style.opacity=dark
 document.body.classList.toggle('dark',dark>.55)
 sun.intensity=3.15-dark*2.36;ambient.intensity=1.16-dark*.36
 ambient.color.set(0xfffaff).lerp(new T.Color(0x688bef),dark)
 sun.color.set(0xffebd5).lerp(new T.Color(0x738dff),dark)
 const [hh,a]=time(m)
 $('#clock').innerHTML=hh+'<span>'+a+'</span><svg viewBox="0 0 24 24">'+(dark>.55?'<path d="M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10Z"/>':'<circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M18.5 18.5 20 20M4 20l1.5-1.5M18.5 5.5 20 4"/>')+'</svg>'
 $('#caption').innerHTML=trips[id][active][0]+' <i>· '+[cities[id]+'의 아침','골목 산책','오후 산책','노을 감상','야경 산책'][active]+'</i> ↗'
 $('#hand').style.setProperty('--x',m/14.4+'%')
 pins.forEach((p,i)=>p.classList.toggle('on',active===i));dirty=true
}
function draw(){
 const w=document.documentElement.clientWidth,h=document.documentElement.clientHeight,mobile=w<=740
 const aspect=w/h,b=focus,smooth=T.MathUtils.smoothstep,mix=T.MathUtils.lerp
 const k=1-Math.pow(1-b,4)
 const rise=smooth(b,0,.43), descent=smooth(b,.36,.97)
 if(!sites[active])return
 const data=sites[active].userData,scale=data.scale
 const [x,z]=slots[active]
 const endFov=T.MathUtils.clamp(2*Math.atan(Math.tan(.48)/aspect)*180/Math.PI,51,92)
 const fov=mix(13,endFov,smooth(b,.08,.91))
 const size=Math.max(15/aspect,14.6)/zoom
 const widthAtEnd=2*Math.hypot(data.range,data.eye-data.aim)*scale*Math.tan(endFov*Math.PI/360)
 const span=Math.exp(mix(Math.log(size),Math.log(widthAtEnd),1-Math.pow(1-b,1.55)))
 const distance=span/(2*Math.tan(fov*Math.PI/360))
 const az=angle+Math.atan2(Math.sin(data.angle-angle),Math.cos(data.angle-angle))*smooth(b,.04,.71)+pan
 const arrival=Math.atan2(data.eye-data.aim,data.range)
 const elev=mix(mix(pitch,1.21,rise),arrival,descent)
 const target=new T.Vector3((x+data.offset*scale)*k,(0.004+scale*data.aim)*k,(z+data.at*scale)*k)
 cam.position.set(Math.sin(az)*Math.cos(elev),Math.sin(elev),Math.cos(az)*Math.cos(elev)).multiplyScalar(distance).add(target)
 cam.lookAt(target)
 const line=50-50*Math.tan(elev)/Math.tan(fov*Math.PI/360)
 $('#horizon').style.setProperty('--line',Math.max(10,line+5)+'%')
 cam.aspect=aspect;cam.fov=fov
 cam.updateProjectionMatrix()
 cam.projectionMatrix.elements[9]=(mobile?.08:.104)*(1-b)
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
 {
  scene.fog=dust;dust.near=distance*mix(1.04,.65,b);dust.far=distance+mix(45,(148+650*smooth(b,.71,.98))*scale,smooth(b,.24,.7))
  dust.color.set(0xf7e9cc).lerp(new T.Color(0x243863),night.value)
 }
 model.visible=b<.71
 sites.forEach((g,i)=>{g.visible=i===active||b<.71;g.userData.far.visible=i===active&&b>=.71})
 renderer.render(scene,cam)
 if(focus>.25){dirty=false;return}
 const rects=[]
 pins.forEach((p,i)=>{
  const v=new T.Vector3(...points[i]).project(cam)
  const px=Math.round((v.x+1)*w/2), y=Math.round((1-v.y)*h/2)
  const width=p.offsetWidth,height=p.offsetHeight
  const x=T.MathUtils.clamp(px,width/2+6,w-width/2-6)
  let stem=Math.round(Math.min(h*.079,w*.087)*(i===2?.68:1)),bottom=y-stem
  for(let k=0;k<5;k++){
   let hit=rects.find(([a,b,c,d])=>Math.abs(x-a)<(width+c)/2+6&&bottom>b-d-6&&bottom-height<b+6)
   if(!hit)break
   bottom=hit[1]-hit[3]-7
  }
  bottom=Math.max(bottom,height+5)
  rects.push([x,bottom,width,height])
  p.style.cssText='left:'+x+'px;top:'+bottom+'px;--stem:'+(y-bottom)+'px;--dx:'+(px-x)+'px'
 })
 dirty=false
}
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(document.documentElement.clientWidth,document.documentElement.clientHeight);dirty=true
}
function pause(){
 playing=false;$('#play').innerHTML='<svg viewBox="0 0 24 24"><path d="M6 3L21 12 6 21Z"/></svg>';$('#play').ariaLabel='자동 재생'
}
$('#play').onclick=()=>{
 if(playing)return pause()
 playing=true;$('#play').innerHTML='<svg viewBox="0 0 24 24"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>';$('#play').ariaLabel='일시 정지'
}
let last=0,transition=0,autoClose,progress=0,pan=0,stay=0
const dust=new T.Fog(0xffebd4,1,100)
function leave(manual=true){
 if(manual)pause()
 clearTimeout(autoClose)
 transition=-1;$('#tour').classList.remove('visible');$('#tour').inert=true
}
let returnMap=false
let streetSlot=null
function resetStreetSlot(){
 if(streetSlot===null)return
 const slot=streetSlot
 streetSlot=null
 mount(slot,slot)
 pins[slot].innerHTML=trips[id][slot][0]+'<small>'+time(times[slot]).join(' ')+'</small>'
}
function anchor(i){
 resetStreetSlot()
 const slot=i>=0&&i<5?i:(Math.abs(i)+id)%5
 if(i>=5){
  mount(slot,i);streetSlot=slot
  pins[slot].textContent=regions[id][i].name
 }
 if(i>=0)pins.forEach((pin,j)=>pin.classList.toggle('on',slot===j))
 return viewEntry(cam,sites[slot],night)
}
const walk=studio(renderer,scene,anchor,()=>{resetStreetSlot();setTime(t);dirty=true;if(returnMap){returnMap=false;$('#agenda').showModal()}},i=>{
 if(progress||transition)return
 restorePanel=$('#agenda').open
 if(restorePanel)$('#agenda').close()
 visit(i)
})
$('#caption').onclick=()=>{pause();walk.open(id,active)}
$('#walk').addEventListener('pointerdown',pause)
$('#streetEntry').onclick=()=>{pause();walk.open(id)}
$('#explore').onclick=()=>{
 const i=regions[id].findIndex(r=>r.n===sites[active].userData.n)
 pause();clearTimeout(autoClose);document.body.classList.remove('zooming')
 $('#tour').classList.remove('visible');$('#tour').inert=true
 document.body.style.setProperty('--overview',1);document.body.style.setProperty('--exposure',0)
 transition=progress=focus=pan=0
 if(extras!==null){mount(extras,extras);pins[extras].innerHTML=trips[id][extras][0]+'<small>'+time(times[extras]).join(' ')+'</small>';extras=null;setTime(t)}
 returnMap=restorePanel;restorePanel=false
 draw();walk.open(id,i)
}
function frame(now){
 clock.value=now*.001;const dt=Math.min((now-last)/1000,.15);last=now
 if(walk.active){walk.draw(dt);requestAnimationFrame(frame);return}
 if(playing&&!transition&&progress===0){
  const before=t
  setTime((t+dt*57)%1440);angle+=dt*.19
  if(times.some(m=>before<m&&t>=m))walk.open(id,active,true)
 }
 if(transition){
  progress=T.MathUtils.clamp(progress+dt*transition/(transition>0?1.16:1.14),0,1)
  focus=progress*progress*(3-2*progress)
  const fade=Math.max(0,1-progress*4.5)
  document.body.style.setProperty('--overview',fade)
  document.body.style.setProperty('--exposure',T.MathUtils.smoothstep(focus,.36,.9))
  dirty=true
  if(progress===1){
   transition=0;stay=0
   $('#tour').classList.add('visible');$('#tour').inert=false
   if(playing)autoClose=setTimeout(()=>leave(false),4700)
  }
  if(progress===0){
   transition=0;pan=0
   if(restorePanel){restorePanel=false;$('#agenda').showModal()}
   if(extras!==null){
    mount(extras,extras);pins[extras].innerHTML=trips[id][extras][0]+'<small>'+time(times[extras]).join(' ')+'</small>'
    extras=null;setTime(t)
   }
   document.body.classList.remove('zooming')
  }
 }else if(progress===1&&!drag){
  stay+=dt
  if(stay<8){pan+=dt*.016*Math.sin(Math.PI*stay/8);dirty=true}

 }
 if(dirty)draw()
 requestAnimationFrame(frame)
}
async function visit(i,auto=false,scheduledTime=null){
 if(transition||progress)return
 if(i>=5){busy(true,regions[id][i].name);try{await load(regions[id][i].n)}catch{$('#loading').textContent='지도 자료를 받지 못했습니다.';setTimeout(()=>busy(false),2200);return}busy(false)}
 if(!auto)pause()
 const item=regions[id][i]
 const custom=i>=5
 const slot=custom?(i+id)%5:i
 if(custom){
  mount(slot,i);extras=slot
  pins[slot].textContent=item.name
 }
 setTime(scheduledTime??times[slot]);active=slot;pan=0; pins.forEach((p,j)=>p.classList.toggle("on",j===slot))
 document.body.classList.add('zooming')
 transition=1
 $('#tour small').textContent=cities[id]+'  /  '+item.district+'  ·  '+time(t).join(' ')
 $('#tour h2').textContent=item.name
 $('#tour p').textContent=custom?item.local:trips[id][i][1]
 $('#tour a').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(item.local+' '+cities[id])
}
$('#exit').onclick=()=>leave()
$('#tour').inert=true
window.closePanel=()=>{
 if(walk.active){walk.leave();return true}
 if($("#credit").open){$("#credit").close();return true}
 if($('#agenda').open){$('#agenda').close();return true}
 if(progress||transition){leave();return true}
 return false
}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&walk.active)walk.leave();else if(e.key==='Escape'&&progress)leave()})
function planner(tab){pause();openPlanner(id,(i,m)=>{
 if(typeof i==='object'){
  const j=regions[id].findIndex(r=>r.name===i.name)
  if(j<0){
   $('#agenda').showModal()
   window.open('https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+Number(i.lat)+','+Number(i.lng),'_blank','noopener')
   return
  }
  returnMap=true;walk.open(id,j);return
 }
 if(m!=null)setTime(m);returnMap=true;walk.open(id,i)
},tab)}
window.receiveMap=(text,url)=>{
 if(walk.active){returnMap=false;walk.close();if(walk.active)walk.close()}
 if(progress||transition){if(transition>0)leave();setTimeout(()=>window.receiveMap(text,url),1600);return}
 pause()
 receiveShared(text,url,id,async n=>{
  pickNation(n);if(n!==id)await select(n)
  planner(2)
 })
}
$('#list').onclick=()=>planner(0)
$('#atlas').onclick=()=>planner(1)
$('#country').innerHTML=countries.map(c=>'<option>'+c+'</option>').join('')
function pickNation(n){
 const k=nations.findIndex(a=>a.includes(n))
 $('#country').selectedIndex=k;$('#city').innerHTML=nations[k].map(n=>'<option value="'+n+'">'+cities[n]+'</option>').join('');$('#city').value=n
}
$('#country').onchange=()=>{const n=nations[$('#country').selectedIndex][0];pickNation(n);select(n)}
$('#city').onchange=()=>select(+$('#city').value)
$('#reset').onclick=()=>{pause();reset()}
function step(d){pause();setTime(times[(active+5+d)%5])}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
slider.oninput=()=>{pause();setTime(+slider.value)}
const canvas=renderer.domElement
let drag
canvas.onpointerdown=e=>{if(walk.active||transition)return;clearTimeout(autoClose);pause();drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{
 if(!drag||transition)return
 if(progress===1){pan=T.MathUtils.clamp(pan+(e.clientX-drag[0])*.002,-.29,.29);drag=[e.clientX,e.clientY];stay=10;dirty=true;return}
 angle-=(e.clientX-drag[0])*.008;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag[1])*.005,.22,1.22)
 drag=[e.clientX,e.clientY];dirty=true
}
canvas.onwheel=e=>{if(walk.active||progress)return;zoom=T.MathUtils.clamp(zoom-e.deltaY*.0008,.68,1.5);dirty=true}
window.onresize=resize
resize()
{let first=0;try{first=Number(localStorage.getItem('daytrip.city'))||0}catch{};if(!regions[first])first=0;pickNation(first);select(first).then(()=>{requestAnimationFrame(frame);const q=new URLSearchParams(location.search);if(q.has('text')||q.has('url')||q.has('title')){window.receiveMap([q.get('title'),q.get('text')].filter(Boolean).join('\n'),q.get('url')||(q.get('text')||'').match(/https?:\S+/)?.[0]||'');history.replaceState(null,'','./')}})}
document.querySelector('#sources').onclick=()=>document.querySelector('#credit').showModal()
import './pwa.js'
