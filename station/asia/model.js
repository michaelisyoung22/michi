'use strict';
// The dimensions below describe a perspective reference scene. Only door and
// equipment data come from the station records. Coordinates are never GPS fixes.
const eye={zoom:1,pan:0,tilt:0};
let sceneTime=0,animId=0,frameTime=0,space=null,lastScene='',outsize=0;
function indoorReset(){Object.assign(eye,{zoom:1,pan:0,tilt:0})}
const indoorName=()=>tr('실내 3D','3D view','構内3D','站内3D');
const hintApprox=()=>tr('구조 재현 · 실측 아님','3D preview','イメージ図','示意图');
// Match the recorded transfer by leg and checkpoint, never by step number.
// Geometry is illustrative. Do not infer platform-door numbers, turns or shops.
function interchangeView(steps,index,origin){
 const s=steps[index]
 if(state.tab!=='transfer'||state.streetOnly)return null
 if(s?.symbol==='flag'){
  const cue=transferCue(steps,index)
  if(!cue?.alight)return null
  return {line:cue.leg.l,city:cue.station,color:cue.color,role:'alight',step:{...s,stage:'alight'},floor:cue.floor,label:cue.direction,at:cue.leg.to,dir:''}
 }
 if(s?.symbol==='train-front'&&!s.anchor12&&s.leg!=null){
  const leg=rides()?.[s.leg]
  if(!leg||!S[leg.ids[1]])return null
  const floor=localDetail(floor12(leg.from,leg.l))
  const label=[nm(S[leg.from]),floor,t('platform')].filter(Boolean).join(' · ')
  return {line:leg.l,city:nm(S[leg.ids[1]]),color:L[leg.l][2],role:'boarding',step:{...s,stage:'boarding'},floor,label,at:leg.from,dir:leg.ids[1]}
 }
 if(!s?.at12)return null
 const leg=rides()?.[s.leg]
 if(!leg||!leg.ids[1]||!L[leg.l]||leg.l===origin.l||!['junction','gate','rise',undefined].includes(s.stage))return null
 const previous=steps[index-1],next=steps[index+1]
 const line=leg.l,city=nm(S[leg.ids[1]]),color=L[line][2]
 const seoul=leg.from==='0150'&&origin.l==='4'&&line==='1'
 const same=x=>x?.leg===s.leg&&x.at12===s.at12
 const last=seoul&&steps.slice(0,index).reverse().find(x=>same(x)&&(x.to||x.from))
 let role='',step=s
 if(s.stage==='junction'&&!s.turn){
  if(s.sign===hall12())role=same(next)&&next.kind==='elevator'?'lobby':'hall'
  else if(s.sign===walk12())role='passage'
  else if(s.sign===t('platform')&&same(previous)&&previous.kind==='elevator')role='boarding'
 }else if(s.stage==='rise'&&s.kind==='elevator')role='lift'
 if(!role)role='connection'
 const floor=step.from||last?.to||last?.from||''
 const label=role==='lift'?[step.from,step.to].filter(Boolean).join(' → '):[floor,role==='lobby'?lineName(line)+' · '+hall12():s.sign||(s.kind?devName(s.kind):tr('환승','Transfer','乗り換え','换乘'))].filter(Boolean).join(' · ')
 return {line,city,color,role,step,floor,label,dir:leg.ids[1]}
}
function indoorView(){
 const steps=buildSteps(),rawStep=state.guiding?steps[state.step]:null,origin=mapOrigin12(calcOrigin(),rawStep);
 const transfer=rawStep?interchangeView(steps,state.step,origin):null
 const s=transfer?.step||rawStep
 const at=transfer?.at||origin.id,key=transfer?[at,transfer.line,transfer.dir].join(':'):''
 const o=transfer?{...origin,id:at,l:transfer.line,k:dKey(transfer.line,at),dir:transfer.dir,key,record:DOOR[key],index:-1,end:-1,sign:0,relative:0,target:'',start:'',floor:transfer.floor}:origin
 const stage=state.streetOnly?'finish':s?.stage||(s?.passage?'passage':s?.card?'gate':s&&state.tab==='exits'&&state.step===steps.length-1?'finish':s?.symbol==='exit'?'corridor':!onPlatform()?'junction':s?.symbol==='train-front'?'board':'platform');
 const platform=['platform','unknown','board'].includes(stage)&&o.id===state.id;
 const id=[lang,state.streetOnly,s?.from,s?.to,s?.kind,o.key,o.start,o.target,o.facing,o.kind,state.reduce,state.tab,stage,state.step,state.guiding,state.exit,state.altLift,state.hub,s?.title].join('/');
 if(id!==lastScene){streetPin=state.preview==='exit6'&&stage==='finish'?'exit':'';lastScene=id;sceneTime=performance.now();doorOffset=0;moveAt=0;indoorReset()}
 const here=o.index>=0&&(state.anchorKey===o.key||state.preview)?doorLabel(o.index+o.sign*doorOffset):'';
 const have=stage==='platform'&&(state.anchorKey===o.key||state.preview)&&o.target&&here&&(o.record||o.field||o.fast12);
 const floor=platform?(localDetail(o.floor)||(V12.levels[o.k]?.[0]==='g'?tr('지상','Above ground','地上','地面或高架'):V12.levels[o.k]?.[0]==='u'?tr('지하','Underground','地下','地下'):'')):stage==='rise'?s.from||o.floor:stage==='finish'?'1F':s?.from||o.hall;
 const title=platform?(!here?tr('문 번호 입력','Door number','ドア番号','车门号')+(here?' · '+here:''):doorName(here)):s?.title||t('hall');
 const sub=[floor,platform?(o.l==='GTX'&&nextIds(o.l,o.id).length===1?tr('종착 승강장','Terminus','終点','终点站'):nm(S[o.dir])+(lang===0?' 방면':'')):nm(S[o.id]),platform&&state.anchorKey!==o.key?tr('예시','Sample','例','示例'):''].filter(Boolean).join(' · ');
 const remain=Math.abs(o.end-o.index)-doorOffset;
 let subrow=have?remain?shortWalk(doorIndex(here),o.end):tr('문 앞에서 안쪽 표지를 확인하세요','Check the sign at this door','このドアで標識を確認','请查看门边指示牌'):o.record&&!o.target?tr('선택한 수단과 가까운 문 미확인 · 시설 보기','Facility door unconfirmed · Details','設備の位置は未確認','设施门号未确认'):doorSupport();
 const info=have?`<div class="trackbar">
 ${bt('walk:-1',icon('chevron-left',18),'kwalk',t('prev'),!doorOffset?'disabled':'')}
 ${bt('equipment',`<b>${o.relative&&remain?(o.relative===-1?'← ':'→ '):''}${esc(devName(o.kind))} · ${o.target}</b><span>${subrow}</span>`,'goalthumb')}
 ${remain?bt('walk:1',tr('한 문 이동','Next door','1つ進む','前进一门'),'move'):bt(state.guiding?'next':'go',state.guiding?t('next'):t('go'),'move')}</div>`:'';
 const angle=s?.passage?.turn||0;
 const turn=s?.turn||(Math.abs(angle)>37&&Math.abs(angle)<154?Math.sign(angle):0);
 space={o,platform,stage,here,have,s,steps,floor:transfer?.floor||floor,remain,turn,transfer};
 const surface=$('#surface')
 if(transfer)surface.setAttribute('aria-label',[lineName(transfer.line),transfer.city,transfer.label].join(' · '))
 else surface.removeAttribute('aria-label')
 const street=stage==='finish';
 if(street||stage==='outside')loadStreet(space);
 const playable=prepareRide(space,id);
 const ui=$('#indoorUI'),board=$('#indoor');
 board.className=[platform?'atDoor':'',playable?'moving':'',street?'street':'',have?'withPath':''].join(' ');
 ui.innerHTML=`${platform?`<div class="locbar">
 ${bt('door',`<i>${icon('locate-fixed',18)}</i><span><small>${esc(sub)}</small><strong>${esc(title)}</strong></span>${icon('chevron-down',14)}`,'locnow')}
 ${bt('arrivals',icon('train-front',16)+'<span id="count">'+trainText(trainStatus(o.key))+'</span>','railtime')}</div>`:''}
 ${platform&&!have&&o.l!=='GTX'&&!building()?bt(state.tab==='exits'&&state.exit?'readSign':'equipment',state.tab==='exits'&&state.exit?signPrompt():subrow,'emptyhint'):''}
 <div class="modelbottom">${info}${playable?rideToolbar():''}<div>
 ${street?streetCredit(space):stage==='outside'?bt('sources',icon('info',14)+tr('재현','Model','再現','示意')+' · © OpenStreetMap'+(extraGeo[o.id]?' · GBA Zhu et al.':''),'proof creditRide'):bt('sources',icon('info',14)+hintApprox(),'proof')}
 ${state.guiding&&!simpleMode?tourButton(steps):''}
 ${!state.guiding?bt('tip','<img src="shiba2.webp" alt="">','doghelp',t('open')):''}</div></div>`;
 bindRideControls();
 const newCard=$('.tapdemo');if(newCard&&smallScreen()&&!state.expanded)$('#indoorUI').append(newCard);
 if(state.guiding&&stage==='platform'&&doorOffset)syncWalk();
 drawSoon()
}
function drawSoon(){if(!animId)animId=requestAnimationFrame(drawStation)}
function drawStation(now){
 animId=0;if(!space||state.view!=='indoor'||document.hidden)return;
 const train=trainStatus(space.o.key),isTrain=space.platform&&train.left<12&&train.left>=-17;
 const animating=rideRunning()||!state.reduce&&!rideClock.duration&&space.stage!=='finish'&&(isTrain||now-sceneTime<1500||now-moveAt<900);
 if(now-frameTime<30&&!outsize){drawSoon();return}
 frameTime=now;outsize=0;
 const txt=$('#count');if(txt&&txt.textContent!==trainText(train))txt.textContent=trainText(train);
 const canvas=$('#surface'),w=canvas.clientWidth,h=canvas.clientHeight;
 if(w>1&&h>1){
  const px=Math.min(2,devicePixelRatio||1,Math.sqrt(2200000/(w*h)));
  if(canvas.width!==Math.round(w*px)||canvas.height!==Math.round(h*px)){canvas.width=Math.round(w*px);canvas.height=Math.round(h*px)}
  const c=canvas.getContext('2d',{alpha:false});c.setTransform(px,0,0,px,0,0);
  advanceRide(now);paintStation(c,w,h,space,now,train);
 }
 if(animating)drawSoon();else if(space.platform){clearTimeout(timers.redraw);timers.redraw=setTimeout(drawSoon,700)}
}
function initSpace(){
 const cv=$('#surface'),pointers=new Map();let gap=0;
 const pinch=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2)gap=pinch()};
 cv.onpointermove=e=>{
  const prior=pointers.get(e.pointerId);if(!prior)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===2){const dist=pinch();if(gap>0)eye.zoom=Math.max(.58,Math.min(2.7,eye.zoom*dist/gap));gap=dist}
  else{
   const limit=space?.stage==='finish'?Math.PI*2:1.19;
   eye.pan=Math.max(-limit,Math.min(limit,eye.pan-(e.clientX-prior.x)*.004));
   eye.tilt=Math.max(-.28,Math.min(.33,eye.tilt+(e.clientY-prior.y)*.003))
  }
  outsize=1;drawSoon()
 };
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>pointers.delete(e.pointerId);
 cv.onwheel=e=>{e.preventDefault();eye.zoom=Math.max(.58,Math.min(2.7,eye.zoom*Math.exp(-e.deltaY*.001)));outsize=1;drawSoon()};
 new ResizeObserver(()=>{outsize=1;drawSoon()}).observe(cv);
 document.addEventListener('visibilitychange',()=>{rideClock.last=0;outsize=1;drawSoon()});
 document.fonts.ready.then(()=>{outsize=1;drawSoon()})
}
function paintStation(c,w,h,env,now,train){
 const {o,s,here,platform,stage,have,floor}=env,a=S[o.id],island=FIX.f[o.k]?.[1]==='섬';
 const transfer=env.transfer,boarding=transfer?.role==='boarding';
 const accent=transfer?.color||L[o.l]?.[2]||'#1264e9',tan='#e0a437',ink='#152539',blue='#076dff',white='#fff',yellow='#ffda49';
 const symbols={elevator:'↕',escalator:'↗',stair:'↗',transfer:'⇄'};
 const narrow=w/h<1.14;
 const smooth=t=>t>=1?1:t<0?0:t*t*(3-2*t);
 const progress=state.reduce?1:smooth((now-sceneTime)/1000);
 const slide=state.reduce||!moveAt?1:smooth((now-moveAt)/665);
 const offset=slide*doorOffset+(1-slide)*moveFrom,delta=have?Math.abs(o.end-o.index):0;
 const mirror=platform&&o.relative<0?-1:1;
 const scale=4.55,cam=rideCamera(env,rideClock.t,w,h);
 const alpha=eye.pan*mirror+(cam?.yaw||0),pitch=eye.tilt+(cam?.pitch??(narrow?.095:.074));
 const cs=Math.cos(alpha),sn=Math.sin(alpha),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const f=(cam?.f||Math.min(w*.982,h*(platform?.87:.91)))*eye.zoom;
 const zcam=platform?(narrow?4.22:3.4):3.65;
 const ycam=cam?.y??1.69,midX=w*.5,midY=h*(cam?.mid??(platform?.5:.52));
 const xcam=cam?.x||0,camZ=cam?.z??(-zcam+(platform?.2:1.22)*(progress-1));
 const raw=(x,y,z)=>{x-=xcam;z-=camZ;const u=x*cs-z*sn,d=x*sn+z*cs;return [u,(ycam-y)*cp-d*sp,d*cp+(ycam-y)*sp]};
 const screen=p=>[midX+mirror*f*p[0]/p[2],midY+f*p[1]/p[2]];
 const at=(x,y,z)=>{const p=raw(x,y,z);return p[2]>.12?screen(p):null};
 const poly=(arr,color,outline,line=1)=>{
  const tmp=arr.map(v=>raw(...v));
  let q=tmp;
  if(tmp.some(p=>p[2]<.11)){
   q=[];
   for(let i=0;i<tmp.length;i++){
    let b=tmp[i],a=tmp[(i+tmp.length-1)%tmp.length];
    if((a[2]<.11)!==(b[2]<.11)){
     let t=(.11-a[2])/(b[2]-a[2]);q.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.11])
    }
    if(b[2]>=.11)q.push(b)
   }
  }
  if(q.length<3)return;
  const points=q.map(screen);
  if(points.every(p=>p[0]<-1)||points.every(p=>p[0]>w+1)||points.every(p=>p[1]<-1)||points.every(p=>p[1]>h+1))return;
  c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();
  c.fillStyle=color;c.fill();
  if(outline){c.strokeStyle=outline;c.lineWidth=line;c.stroke()}
 };
 const front=(l,r,b,t,z,col,ed)=>poly([[l,b,z],[r,b,z],[r,t,z],[l,t,z]],col,ed);
 const side=(x,b,t,l,r,col,ed)=>poly([[x,b,l],[x,b,r],[x,t,r],[x,t,l]],col,ed);
 const flat=(l,r,y,z,zz,col,ed)=>poly([[l,y,z],[r,y,z],[r,y,zz],[l,y,zz]],col,ed);
 const box=(x,y,z,dx,dy,dz,fg,sd,top,ed)=>{
  const l=x-dx/2,r=x+dx/2,b=y+dy,k=z+dz;
  if(xcam<l)side(l,y,b,z,k,sd,ed);
  if(xcam>r)side(r,y,b,z,k,sd,ed);
  if(camZ<z)front(l,r,y,b,z,fg,ed);
  if(camZ>k)front(l,r,y,b,k,sd,ed);
  if(ycam>b)flat(l,r,b,z,k,top||fg,ed);
  if(ycam<y)flat(l,r,y,z,k,sd,ed)
 };
 const grad=(x,y,xx,yy,cols)=>{const g=c.createLinearGradient(x,y,xx,yy);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const vgrad=(...cols)=>grad(0,0,0,h,cols);
 const material=(x,z,width,colors)=>{
  const p=at(x-width/2,0,z),b=at(x+width/2,0,z);return p&&b?grad(p[0],0,b[0],0,colors):colors[0]
 };
 const txt=(str,x,y,z,sz,col,max=15,wt=750)=>{
  if(lang&&/[가-힣]/.test(str))str=localDetail(str);const a=at(x,y,z),p=raw(x,y,z);
  if(!a||p[2]<.35||!str)return;
  const size=sz*f/p[2];if(size<4.1||size>270)return;
  c.save();c.translate(...a);c.fillStyle=col;c.font=wt+' '+size+'px Pretendard, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(str,0,0,max*f/p[2]);c.restore()
 };
 const shadow=(x,z,dx,dz)=>{
  for(let i=4;i>0;i--)flat(x-dx/2-i*.09,x+dx/2+i*.09,.004,z-i*.085,z+dz+i*.08,'#24374913')
 };
 const floatTag=(x,y,z,label,bg=ink,scolor=white,sz=14)=>{
  if(lang&&/[가-힣]/.test(label))label=localDetail(label);const p=at(x,y,z);if(!p)return;c.save();c.font='760 '+sz+'px Pretendard,sans-serif';
  const width=c.measureText(label).width+19,H=sz+13,X=Math.max(7+width/2,Math.min(w-width/2-7,p[0])),Y=p[1];
  if(Y<0||Y>h+30){c.restore();return}
  c.shadowColor='#101b3855';c.shadowBlur=8;c.shadowOffsetY=3;c.beginPath();c.roundRect(X-width/2,Y-H/2,width,H,8);c.fillStyle=bg;c.fill();c.shadowBlur=0;c.shadowOffsetY=0;c.lineWidth=1;c.strokeStyle='#ffffffbb';c.stroke();c.fillStyle=scolor;c.textAlign='center';c.textBaseline='middle';c.fillText(label,X,Y+1);c.restore()
 };
 const steel=(x,z,wd)=>material(x,z,wd,['#687985','#c4cdd0','#eef0ed','#a2aeb7','#e6e7e2','#9eabb2']);
 const struct=architecture11(o,a);
 const canopy=platform&&struct.open;
 const openRail=platform&&o.k==='1750:1';
 const sky=vgrad(...(state.night?['#102844','#3b5c7b','#586272']:['#6aa7da','#dcf0ff','#fff9d9']));
 const truss=state.night?'#354559':'#637885';
 const stone=struct.metal?steel(0,2,6):struct.deep?vgrad('#939da7','#ced3d1','#ebecec','#98a0ab'):vgrad('#c8cac8','#f6f2e9','#e3e1da','#c2bbb0');
 const wall=struct.deep?vgrad('#596775','#ced7db','#ecefeb','#c3ccd2','#6e747c'):struct.metal?vgrad('#919daa','#d8e0e2','#d3dbe2','#adc1cb','#8595a0'):vgrad('#9b9d9f','#eeebe2','#f6f4eb','#b9b7ae','#b5b5af');
 const glass=vgrad('#141e2c','#41556b','#2c465d','#77879a','#203b53');
 const floorCol=struct.metal?vgrad('#7e8791','#b5c3cb','#d1d8dd','#a9b5ba','#aab3bd'):vgrad('#cac9c5','#d9dcdb','#ece9e1','#e1dbcf','#d1cbbe');
 const lamp=vgrad('#fffff5','#fffdea','#dff0ff');
 const alighting=transfer?.role==='alight'
 const isRail=boarding||platform||alighting
 const passage=transfer?.role==='passage'
 const base=isRail?-2:passage?-1.85:-4.4,right=isRail?(island?7.5:5.95):passage?1.85:4.4,top=passage?3.04:3.66;
 const off=-offset*scale;
 const isFinish=stage==='finish';
 c.fillStyle=vgrad('#c4d7ea','#eff4f8','#d2dfec');c.fillRect(0,0,w,h);
 function shell(){
  // Stone floor, seams, reflected luminaires and tactile paving.
  flat(base,right,0,-8,40,floorCol);
  for(let i=32;i>=-9;i--){
   const z=i*1.18+(off%1.18);
   flat(base,right,0,z,z+.012,'#7b827f88');
   if(i%3===0)flat(base,right,0,z,z+1.16,'#ffffff1b')
  }
  for(let i=base+.1;i<right;i+=1.02)flat(i,i+.01,.001,-8,40,'#797a7880');
  for(let x=-1;x<right;x+=3.0){
   for(let j=4;j>=1;j--)flat(x-.15*j,x+.15*j,0,-7,32,'#fffced12')
  }
  const tactile=(x,start,end)=>{
   flat(x-.18,x+.18,.014,start,end,'#edb83c','#aa7f3844');
   for(let i=0;i<4;i++)flat(x-.13+i*.08,x-.094+i*.08,.016,start,end,'#ffe079');
   for(let i=-9;i<29;i++)flat(x-.18,x+.18,.017,i+.1+off%1,i+.11+off%1,'#a57828')
  };
  tactile(isRail?-1.22:-1.08,-8,37);if(island&&isRail)tactile(right-.84,-8,37);
  {
   flat(base,right,top,-8,40,vgrad('#999c9f','#d1d3d1','#ece8e1'));
   for(let i=base;i<right;i+=struct.bay)flat(i,i+.012,top-.006,-8,40,'#63686999');
   for(let i=27;i>=-4;i--){
    const z=i*1.48+off%1.48;
    flat(base,right,top-.02,z,z+.018,'#6b737b99');
    if(struct.open&&i%2===1){
     flat(base+.55,right-.55,top-.024,z+.03,z+1.32,'#cceaf6');
     for(let j=base+.6;j<right-.5;j+=1.4)flat(j,j+.05,top-.036,z,z+1.34,'#8398a5')
    }
    if(struct.deep&&i%3===2)for(let j=base+.02;j<right;j+=.24)flat(j,j+.12,top-.025,z,z+.39,'#687888');
    if(i%3===0)box((base+right)/2,top-.2,z,right-base,.19,.34,'#cbc9c2','#adafae','#e1e1d8');
    if(i%2===0)for(let u=base+1.5;u<right;u+=struct.lamps){
     flat(u-.25,u+.25,top-.224,z+.15,z+2.44,'#696e72');
     c.save();c.shadowBlur=12;c.shadowColor='#fffad2';flat(u-.205,u+.205,top-.23,z+.2,z+2.38,lamp);c.restore()
    }
   }
   if(canopy||openRail){
    front(base,right,0,top,35,canopy?sky:wall);
    for(let k=0;k<7;k++){const x=base+1.16*k;front(x,x+.065,0,top,34.98,truss)}
    front(base,right,0,.89,34.94,'#889aab');
   }else front(base,right,0,top,35,wall)
  }
  function tiled(x){
   side(x,0,top,-8,38,wall);
   {
    for(let j=-6;j<32;j++)side(x,0,top,j*1.32+off%1.32,j*1.32+off%1.32+.012,'#888b8a88');
    for(let j=1;j<10;j++)side(x,j*struct.tile,j*struct.tile+.01,-8,34,'#848b8d99');
    side(x,2.48,2.68,-8,35,accent)
   }
   side(x,0,.24,-8,35,'#808a8e');
   if(struct.open){
    for(let j=-2;j<9;j++){const l=j*4.55+off%4.55;side(x,.79,2.53,l+.08,l+4.45,'#516e82');side(x,.85,2.47,l+.14,l+4.39,sky);side(x,.87,1.24,l+.15,l+4.4,'#8ca8b0');side(x,.85,2.51,l+2.18,l+2.28,truss)}
   }
   side(x,2.39,2.423,-8,35,accent);
   side(x,.25,.32,-8,35,'#ffffffab')
  }
  if(!isRail)tiled(base);
  if(!isRail||!island)tiled(right);
 }
 function platformSide(x,mirrored){
  const sign=mirrored?-1:1;
  const cells=[],dir=o.sign||1;
  for(let i=-2;i<=Math.min(45,Math.ceil(offset)+9);i++){
   const z=i*scale+off;
   if(z< -8||z>37)continue;
   const idx=o.index+i*dir,valid=idx>=0&&idx<count12(o.record,o.l)*width12(o.l);
   cells.push({i,z,door:here&&valid&&o.index>=0&&!mirrored?doorLabel(idx):''})
  }
  if(canopy||openRail){
   // Steel canopy, track bed and catenary rendered on the far side of the platform edge.
   const far=x-sign*6.85;
   side(far,-1.8,7.4,-10,44,canopy?sky:wall);
   for(let j=11;j>=-2;j--){
    const z=j*4+off%4,h=.76+((j+23)*29+struct.id)%12*.155;
    if(canopy){
     side(far,.2,h,z,z+3.88,state.night?'#40556e':j%2?'#acc0cc':'#8faebe');
     for(let p=.56;p<h-.15;p+=.55)side(far,p,p+.17,z+.4,z+3.63,state.night?'#efd79988':'#f2f6f694')
    }else {
     side(far,-.4,4.25,z,z+.4,truss);
     side(far,3,3.48,z+.59,z+3.53,'#8cabb9')
    }
   }
   side(far,-1.24,.29,-10,43,'#727e87');side(far,.29,.38,-10,43,'#455461');
   flat(far,x,-1.08,-12,41,'#595d61');
   for(let k=-12;k<=44;k++){const zz=k*.78+off%.78;flat(x-sign*3.58,x-sign*.9,-1.04,zz,zz+.24,'#929592')}
   for(const d of [1.48,2.92]){
    const q=x-sign*d;
    side(q,-1.09,-.83,-10,40,'#473c3a');flat(q-.062,q+.062,-.82,-10,40,'#c1c5c8')
   }
   for(let n=-1;n<=5;n++){
    const z=n*8+off%8;
    box(far+sign*.54,-1.05,z,.16,5.2,.21,truss,'#344960');
    box(x-sign*3.6,3.79,z,5.81,.16,.21,'#566b7e','#344960')
   }
   for(let h of [3.43,3.64])side(x-sign*2.25,h,h+.029,-10,45,'#48505f');
   side(x,-1.2,-.04,-9,37,'#677682')
  }else side(x,0,3.3,-8,39,glass);
  if(!mirrored){
   const t=train.left,arr=t>0?1-t/12:1,shift=(t>0?Math.pow(1-arr,2)*(Math.max(2,o.index+offset*dir)*scale+42):t< -10?-Math.pow((-10-t)/7,2)*226:0)*dir;
   const gap=!state.reduce?smooth(Math.min(-t*1.6,(t+9.5)*1.5))*.64:0;
   if(t<=12&&t>=-17){
    const x1=x-sign*.45;
    for(let i=-48;i<=48;i++){
     const absolute=(o.index<0?15:o.index)+i*dir;
     if(absolute<0||absolute>=count12(o.record,o.l)*width12(o.l))continue;
     const z=i*scale+off+shift;
     if(z< -9||z>40)continue;
     side(x1,.02,3.1,z-2.3,z+2.3,'#dddede');
     side(x1,2.51,2.78,z-2.3,z+2.3,accent);
     side(x1,.38,.64,z-2.3,z+2.3,accent);
     side(x1,.9,2.19,z+1,z+2.17,'#142d45');
     side(x1,1.29,2.12,z+1.05,z+2.11,'#ffebb6');
     side(x1,.9,2.19,z-2.16,z-1,'#5686a4');
     side(x1,.06,2.45,z-.82,z+.82,'#425976');
     side(x1,.24,2.22,z-.79,z+.79,'#ffe9bb');
     for(const k of [-1,1]){const p=z+k*gap;side(x1,.04,2.42,p,p+k*.83,'#d7e0e3','#73848b');side(x1,1,2.13,p+k*.084,p+k*.74,'#254962');side(x1,1.61,1.98,p+k*.12,p+k*.69,'#ffecbd')}

    }
   }
  }
  cells.sort((a,b)=>Math.abs(b.z-camZ)-Math.abs(a.z-camZ));
  for(const {z,i,door} of cells){
   const depth=3.25,active=door===here&&door;
   if(openRail){
    flat(x,x+sign*.35,.021,z-2.28,z+2.28,'#ead599');
    flat(x,x+sign*.1,.022,z-2.27,z+2.27,'#fdf2cd');
    if(door)floatTag(x+.35,.35,z,door,active?blue:yellow,active?white:ink,12);
    continue
   }
   side(x,.08,depth,z-2.28,z+2.28,canopy?'#6691a942':'#82a1bf29');
   for(let j=0;j<2;j++){
    const l=z+1.04+j*.48;
    poly([[x,.3,l-.64],[x,2.55,l],[x,2.55,l+.29],[x,.3,l-.35]],'#e2fcff21')
   }
   for(let dist of [-2.26,-.88,0,.88,2.26]){
    const z0=z+dist;
    side(x,.09,depth,z0-.067,z0+.067,'#263843');side(x,.11,depth-.06,z0-.016,z0+.042,'#c5ced1')
   }
   side(x,0,.16,z-2.28,z+2.28,'#3c4952');
   side(x,1.0,1.084,z-2.28,z+2.28,'#dfe5e5bb');
   side(x,.15,.28,z-2.28,z+2.28,accent);
   {
    side(x,2.38,3.34,z-2.27,z+2.27,'#243444');side(x,2.4,2.52,z-2.27,z+2.27,accent);
    side(x,3.12,3.3,z-2.27,z+2.27,'#839296');side(x,2.58,2.99,z-.84,z+.84,'#14202e');
    side(x,1.3,1.98,z+1.2,z+1.89,'#eff3edee');side(x,1.79,1.94,z+1.22,z+1.87,accent);
    for(let j=0;j<4;j++)side(x,1.39+.075*j,1.417+.075*j,z+1.27,z+1.78,'#7897aa');
    side(x,1.04,1.14,z-.89,z+.89,'#efae2e');
    if(door&&(active||z>0&&z<=scale*1.56)){
     const pos=at(x+.12,1.85,z+.58),d=raw(x+.12,1.85,z+.58)[2];if(pos&&d>.8&&d<23){
      const sz=Math.min(29,Math.max(10,120/d));
      floatTag(x+.12,1.85,z+.58,door,active?blue:yellow,active?white:ink,sz)
     }
    }
   }
   flat(x,x+sign*.48,.022,z-.83,z+.83,active?blue:accent);
   if(door&&z<10)txt(door,x+sign*.34,.04,z,.22,white,.65);
  }
 }


 function post(x,z){
  const h=top-.1;
  shadow(x,z,.71,.69);
  if(struct.round){
   for(let j=0;j<16;j++){
    const A=j*Math.PI/8,B=A+Math.PI/8;
    const get=(u,v)=>[x+.415*Math.sin(u),v,z+.37-.38*Math.cos(u)];
    if(Math.cos(A)*(camZ-z)-Math.sin(A)*(xcam-x)>1)continue;
    const l=Math.round(71+15*Math.sin(A*3)+4*Math.cos(A));
    poly([get(A,0),get(B,0),get(B,h),get(A,h)],'hsl(205,12%,'+l+'%)')
   }
  }else box(x,0,z,.72,h,.72,stone,'#b6b5b0','#dddfdb');
  for(let j=.36;!struct.round&&j<h;j+=struct.tile)box(x,j,z-.006,.735,.008,.73,'#9c9e9a','#838684');
  box(x,0,z-.01,.746,.23,.75,'#7a8388','#616c70');
  box(x,h-.6,z-.014,.75,.26,.75,accent,accent,accent);
  {
   front(x-.26,x+.26,.95,2.36,z-.019,'#fcfcfa','#a3a5a8');
   front(x-.25,x+.25,2.11,2.36,z-.024,accent);
   txt(o.record?.code||(o.l==='GTX'&&GTX12[o.id]?.[0])||o.l,x,2.226,z-.033,.165,white,.44);
   if(lang){const parts=nm(a).match(/.{1,5}/gu)||[];parts.slice(0,5).forEach((v,i)=>txt(v,x,1.87-i*.17,z-.032,.119,ink,.46))}
   else [...a.n].slice(0,5).forEach((v,i)=>txt(v,x,1.93-i*.192,z-.032,.16,'#253246',.4));
   front(x-.21,x+.21,.99,1.04,z-.03,accent)
  }
 }
 function sign(x,z,label,sub,arrow='↑',yellowText=true,width=3.28){
  for(let side of [-1,1])box(x+side*width*.376,2.65,z+.02,.043,1,.036,'#49555f','#4e5358');
  box(x,2.42,z,width,.76,.144,'#0e1928','#566270','#4d5563','#233247');
  front(x-width*.49,x+width*.49,2.45,3.14,z-.01,'#233142','#7b8795');
  front(x-width*.476,x-width*.46,2.54,3.056,z-.026,accent);
  if(arrow==='●'){
   const xp=x-width*.34, code=o.l==='GTX'?'GTX':(/^\d+$/.test(o.l)?o.l:lineName(o.l));
   const disc=(r,y,color)=>poly(Array.from({length:26},(_,i)=>[xp+r*Math.cos(i*Math.PI/13),2.805+r*Math.sin(i*Math.PI/13),y]),color);
   disc(.245,z-.028,white);disc(.226,z-.03,accent);
   txt(code,xp,2.802,z-.036,code.length>2?.155:.277,white,.39,850)
  }else txt(arrow,x-width*.34,2.804,z-.033,.47,yellowText?yellow:white,width*.21,830);
  txt(label,x+width*.099,2.903,z-.035,.316,yellowText?yellow:white,width*.694,820);
  txt(sub,x+width*.099,2.603,z-.035,.174,'#e5edf1',width*.68,540)
 }
 function lift(x,z,caption,code){
  shadow(x,z,2.9,2.5);
  box(x,0,z,2.89,3.04,2.5,steel(x,z,2.89),'#84949d','#c4cccd','#475d69');
  front(x-1.07,x+1.07,0,2.51,z-.025,'#25323b');
  front(x-.96,x+.96,.05,2.38,z-.041,'#43576c');
  front(x-.87,x+.87,.065,2.34,z-.047,'#d4dfe0');
  front(x-.87,x+.87,.08,.31,z-.058,'#798ea2');
  const gap=0;
  for(const s of [-1,1]){
   const l=x+s*gap,r=x+s*.957;
   front(l,r,.03,2.385,z-.065,steel((l+r)/2,z,Math.abs(r-l)),'#485866');
   front(l+s*.125,r-s*.125,.78,1.93,z-.075,glass,'#687c87');
   front(l+s*.115,r-s*.125,1.05,1.109,z-.08,'#cee1e3');
   front(l+s*.115,r-s*.125,1.135,1.164,z-.081,accent)
  }
  front(x-.65,x+.65,2.55,2.94,z-.055,'#142336');
  txt((transfer?'↕  ':'↑  ')+caption,x,2.75,z-.062,.22,'#9cffe4',1.2);
  front(x+1.106,x+1.32,.93,1.5,z-.058,'#364456');
  txt('△',x+1.21,1.32,z-.066,.129,'#7ef2ff',.17);
  txt('▽',x+1.21,1.119,z-.066,.13,'#dde6ee',.17);
  front(x-1.37,x-1.11,1.32,1.66,z-.065,'#12588f');txt('♿',x-1.245,1.48,z-.075,.19,'white',.21);
  if(code)txt(code,x,.55,z-.105,.114,ink,1.56);
  flat(x-1.05,x+1.05,.02,z-.46,z-.23,'#f2bd2f')
 }
 function stairs(x,z,moving){
  const size=moving?1.36:2.52,start=x-size/2,end=x+size/2,dy=.168,dz=.292,N=18;
  shadow(x,z,size+.6,4.2);
  for(let k=N-1;k>=0;k--){
   const y=k*dy,zi=z+k*dz;
   box(x,y,zi,size,dy,dz,moving?'#3b4552':'#adb2b6','#acb0b1',moving?'#65707e':'#e2e4e3');
   front(start,end,y+dy-.036,y+dy,zi-.004,moving?'#fdd255':'#eee5c0');
   if(moving)for(let j=0;j<12;j++)flat(start+.07+j*.11,start+.08+j*.11,y+dy+.003,zi,zi+dz,'#263040')
  }
  for(let edge of [start,end]){
   const zz=z+N*dz,yy=N*dy;
   poly([[edge,0,z-.24],[edge,yy,zz],[edge,yy+.8,zz],[edge,.78,z-.24]],moving?'#adc4d2bd':'#d0d2d4');
   for(let k=0;k<6;k++)box(edge,k*dy*3,z+k*dz*3,.062,.81,.074,'#778688','#4e5862','#adb8bb');
   for(let i=0;i<2;i++)poly([[edge-.075,.84-i*.11,z-.26],[edge+.075,.84-i*.11,z-.26],[edge+.075,yy+.84-i*.11,zz],[edge-.075,yy+.84-i*.11,zz]],i?'#8398a7':moving?'#171f2a':'#ececec');
   box(edge,.045,z-.286,.15,.813,.16,'#515f6c','#8497a1','#263646')
  }
 }
 function gateway(){
  for(const i of [-3,-2,2,3,-1,1]){
   const x=(i-Math.sign(i)*.5)*1.42,z=1.35;
   shadow(x,z,.42,1.95);box(x,0,z,.437,1,1.92,steel(x,z,.43),'#788892','#526776','#637481');
   box(x,1,z-.01,.48,.13,1.944,'#304354','#596877','#566a7f');
   flat(x-.176,x+.176,1.14,z+.09,z+.49,'#0f2032','#62aff5');
   front(x-.165,x+.165,.595,.912,z-.019,'#122636');
   txt(Math.abs(i)===1?'↑':'×',x,.759,z-.033,.266,Math.abs(i)===1?'#47ffad':'#ff776a',.29);
   const q=i===-1||i===1?state.reduce?0:.43*(1-smooth((now-sceneTime-378)/640)):.4;
   front(x-Math.sign(i)*.21,x-Math.sign(i)*(.21+q),.24,.88,z+.64,'#388bbaaa');
  }
 }
 function lockers(x,z){
  box(x,0,z,2.2,2.13,.63,'#86909d','#697783','#c2cacb');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const l=x-1.068+i*.54,t=.12+j*.46;
   front(l,l+.52,t,t+.44,z-.02,'#d3dee2');front(l+.4,l+.493,t+.15,t+.26,z-.03,'#415161')
  }
  front(x-1.1,x+1.1,2,2.32,z-.05,ink);txt('물품보관함   Lockers',x,2.161,z-.064,.166,white,1.94)
 }
 function panelBoard(x,z,idx){
  const id=o.dir||nextIds(o.l,o.id)[0],next=nm(S[id]);
  box(x,.51,z,1.22,1.87,.19,ink,'#455769');
  front(x-.558,x+.558,.59,2.31,z-.017,'#f6faff');
  front(x-.565,x+.565,2,2.29,z-.022,accent);
  txt(o.record?.code||(o.l==='GTX'&&GTX12[o.id]?.[0])||lineName(o.l),x,2.15,z-.027,.152,white,1.02);
  const pal=['#d7eaed','#eee6db','#c9d6fa','#c7ebe5'][struct.id%4];
  front(x-.51,x+.51,1.293,1.94,z-.026,pal);
  for(let j=0;j<8;j++){
   const l=x-.49+j*.12;
   front(l,l+.112,1.31,1.42+((j+2)*struct.id%9)*.042,z-.031,j%2?'#5b8da7':'#96b4bf')
  }
  front(x-.51,x+.51,1.2,1.23,z-.03,accent);
  txt(nm(a),x,1.075,z-.05,.135,ink,.996);
  txt(next?'→ '+next:a.en,x,.826,z-.05,.11,ink,.98)
 }
 function storefront(x,z,row){
  const [l,unit,cat]=row;
  const color=['#116861','#8a4b35','#157b45','#9c5f81','#81734a','#24405f','#326bae','#854435'][cat];
  shadow(x,z,2.6,1.67);
  box(x,0,z,2.56,2.63,1.8,'#384450','#293640');
  front(x-1.23,x+1.23,.23,2.08,z-.011,'#f6e9c4');
  for(let j=0;j<4;j++){
   for(let i=0;i<10;i++){
    const u=x-1.15+i*.211;
    front(u,u+.167,.4+j*.361,.48+j*.36+((struct.id+i*j)%4)*.048,z-.015,['#c98355','#e3bc70','#76a399','#997057','#dca9a1'][(i+j+cat)%5])
   }
   front(x-1.18,x+1.19,.32+j*.36,.403+j*.36,z-.02,'#695a4d')
  }
  front(x-1.24,x+1.24,.2,2.1,z-.033,'#5284a73f');
  for(let i=-1;i<=1;i++)front(x+i*.718-.028,x+i*.718+.036,.14,2.2,z-.067,'#485b68');
  front(x-1.25,x+1.25,2.078,2.612,z-.089,color);
  txt(shopNames()[cat],x,2.36,z-.1,.226,white,2.26,780);
  front(x-.28,x+.28,1.32,1.56,z-.096,ink);txt(localDetail(unit),x,1.438,z-.11,.087,white,.51)
 }
 function marker(z){
  const path=(r,y,col)=>poly(Array.from({length:44},(_,i)=>[Math.cos(i*.1428)*r,y,z+Math.sin(i*.1428)*r]),col);
  if(alighting){
   path(.74,.051,accent);path(.57,.055,white);path(.38,.058,accent)
   return
  }
  const g=.529;path(g*1.4,.051,'#005aff26');path(g,.055,white);path(g*.88,.058,blue);
  poly([[-g*.506,.063,z-g*.45],[0,.064,z+g*.69],[g*.506,.064,z-g*.45],[0,.064,z-g*.222]],white)
 }
 function route(until,endX=0){
  const finish=Math.max(.7,until);
  flat(-.396,.396,.023,.09,finish,transfer?'#ffffffcc':'#0074ff5f');
  flat(-.264,.264,.026,0,finish,transfer?accent:'#0966f6c4');
  for(let i=.68;i<Math.min(finish,25);i+=1.68){
   poly([[-.23,.032,i],[-.23,.032,i+.16],[0,.032,i+.4],[.23,.032,i+.16],[.23,.032,i],[0,.032,i+.222]],'#effcff')
  }
  if(endX){
   flat(-.264,endX,.03,finish-.264,finish+.264,'#0966f6d4');
   poly([[endX,.041,finish-.42],[endX+.44,.041,finish],[endX,.041,finish+.42]],'#0966f6')
  }
  marker(.04)
 }
 // Keep wayfinding text on the pixel grid as the camera moves.
 function transferBoard(){
  const {line,city,label,role}=transfer
  const compact=h<300
  const height=compact?44:62,width=Math.min(w-20,350),x=Math.round((w-width)/2),y=compact?6:12
  const radius=compact?15:20,cx=x+radius+10,cy=y+height/2
  c.save()
  c.fillStyle='#0b192cef'
  c.beginPath();c.roundRect(x,y,width,height,12);c.fill()
  c.beginPath();c.arc(cx,cy,radius,0,Math.PI*2);c.fillStyle=accent;c.fill()
  c.lineWidth=2;c.strokeStyle=white;c.stroke()
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=white
  c.font='800 '+(compact?16:21)+'px Pretendard,sans-serif'
  c.fillText(line,cx,cy+1,radius*1.6)
  c.textAlign='left'
  const left=cx+radius+11,available=x+width-left-9
  const toward=tr(city+' 방면','To '+city,city+' 方面','往'+city)
  c.font='800 '+(compact?16:20)+'px Pretendard,sans-serif'
  c.fillText(alighting?city+' · '+t('alight'):lineName(line)+'  ·  '+toward,left,cy-(compact?8:11),available)
  c.fillStyle='#ffe268';c.font='700 '+(compact?13:16)+'px Pretendard,sans-serif'
  c.fillText(role==='lift'?t('lift')+'   '+label:label,left,cy+(compact?9:13),available)
  c.restore()
 }
 function interchange(){
  const {role,line,city}=transfer
  const nextLine=lineName(line)
  if(boarding||alighting){
   platformSide(base,false)
   if(island)platformSide(right,true)
   for(let j=6;j>=0;j--)post(2.12,1.8+j*4.55)
   sign(.1,4.3,nm(a)+'  '+(o.record?.code||''),alighting?t('alight'):city,'●',false,4.05)
   marker(.04)
   return
  }
  if(passage){
   for(let j=9;j>=0;j--){
    const z=j*3.3-.75
    for(const d of [-1,1]){
     box(1.77*d,0,z,.15,top,.22,'#566875','#8495a1')
     side(d*1.68,.14,.27,z,z+3.32,accent)
     side(d*1.69,.94,.99,z,z+3.32,'#607480')
     side(d*1.69,1,1.025,z,z+3.32,white)
     flat(d*.94-.07,d*.94+.07,top-.24,z,z+3.32,lamp)
     side(d*1.68,1.45,1.65,z,z+3.32,accent)
    }
    box(0,top-.22,z,3.48,.18,.23,'#a9b6bf','#d6dada')
   }
   sign(0,7.8,nextLine,city,'●',false,3.15)
   route(25)
   return
  }
  if(role==='lobby'){
   front(-4.4,4.4,0,top,6.2,wall)
   front(-4.4,4.4,1.85,2.35,6.19,accent)
   for(const d of [-1,1]){
    post(d*3.05,3.96)
    box(d*1.66,0,1.42,.22,3.2,1.9,accent,'#304a79')
    front(d*1.66-.065,d*1.66+.065,.4,2.73,1.41,lamp)
   }
   box(0,3.04,1.42,3.54,.19,1.9,accent,'#304a79')
   const ride=env.steps[state.step+1]
   const to=ride?.leg===s.leg&&ride.at12===s.at12?ride.to:''
   lift(0,1.54,to||'E/V','')
   route(1.02)
   return
  }
  // A wide arrival hall frames the passage mouth. No gates or exits are implied.
  for(let j=5;j>=0;j--){
   const z=9+j*3.25
   box(0,2.95,z,4.1,.27,.36,accent,ink)
   for(const d of [-1,1])box(d*1.95,0,z,.25,3,.36,'#8da4b3','#657989')
  }
  for(const d of [-1,1]){
   box(d*3.14,0,8.96,2.34,top,.4,wall,stone)
   box(d*3.14,1.9,8.94,2.34,.28,.4,accent,accent)
   post(d*2.48,5.44);post(d*2.11,.44)
  }
  sign(0,3.02,nextLine,walk12(),'●',false,4.11)
  route(13)
 }
 if(cam){
  const api={w,h,c,env,cam,at,raw,poly,front,side,flat,box,txt,shadow,grad,vgrad,material,sign,steel,stone,wall,glass,floorCol,lamp,accent,ink,blue,white,yellow,f,ycam,xcam,camZ,alpha,top,a,marker};
  if(isFinish)renderStreet(api);else renderJourney(api);
  if(transfer)transferBoard();
  return
 }
 shell();
 if(transfer&&transfer.role!=='connection')interchange();
 else if(platform){
  platformSide(base,false);if(island)platformSide(right,true);
  const items=[];
  if(here&&o.record&&o.index>=0)for(const type of deviceTypes)for(const d of o.record[type]){
   const z=(o.sign||1)*(doorIndex(d)-o.index)*scale+off;
   if(z> -3&&z<32)items.push({z,type,d,goal:d===o.target&&type===o.kind})
  }
  if(have&&o.field&&!items.some(t=>t.goal))items.push({z:delta*scale+off,type:o.kind,goal:true,d:o.target});
  if(have&&o.kind==='transfer'&&!items.find(u=>u.d===o.target))items.push({z:delta*scale+off,type:'transfer',goal:true,d:o.target});
  const near=Math.max(-.16,(delta-offset)*scale);
  if(have)route(Math.min(29,near+.85),near<26?1.19:0);
  else marker(.08);
  const layers=[];
  for(let i=-1;i<9;i++){
   const z=i*4.55+1.8+(off%scale);
   if(z<-.5||items.some(f=>Math.abs(f.z+1-z)<2.68))continue;
   layers.push([z,()=>{
    const x=struct.deep?2.52:2.17;post(x,z);
    if((i+struct.id)%(V12.ad[o.k]?.lcd||V12.ad[o.k]?.tv?2:4)===0&&z>1.1)panelBoard(x+1.09,z+.25,i+1)
   }])
  }
  for(const {z,d,type,goal} of items){
   layers.push([z+.8,()=>{
    const x=2.68,zz=z+.94;
    if(type==='elevator')lift(x,zz,o.other||'E/V',o.equipment?.[2]);
    else if(type==='transfer')post(x,zz);
    else stairs(x,zz,type==='escalator');
    if(zz>-.3&&zz<14&&zz<5){
     floatTag(x,2.13,zz-.18,devName(type)+' '+d,goal?'#005cee':'#1d3347',white,narrow?13:15)
    }
   }])
  }
  layers.sort((x,y)=>y[0]-x[0]).forEach(([,draw])=>draw());
  {
   sign(.05,16.68+(off%scale),nm(a)+'   '+(o.record?.code||(o.l==='GTX'&&GTX12[o.id]?.[0])||''),a.en,'●',false,3.9);
   const topTitle=have?devName(o.kind)+'   '+o.target:s?.direction12||nm(a)+'  '+(o.record?.code||(o.l==='GTX'&&GTX12[o.id]?.[0])||'');
   const bottomTitle=have?(o.kind==='elevator'?'Elevator':o.kind==='escalator'?'Escalator':o.kind==='transfer'?'Transfer':'Stairs')+'  ·  '+(o.hall||a.en):s?.direction12?nm(a)+(o.floor?' · '+o.floor:''):here?doorName(here):a.en;
   sign(.08,narrow?(h<450?3.82:2.78):3.35,topTitle,bottomTitle,have&&env.remain===0?(o.relative>0?'↗':o.relative<0?'↖':'↕'):have?'↑':'●',true,narrow?(h<450?4.48:3.94):3.85)
  }
 }else{
  for(let i=3;i>0;i--){post(-3.12,1.6+i*6.3);post(3.12,1.6+i*6.3)}
  const gate=stage==='gate',detail=s?.detail;
  if(!gate&&stage!=='rise'){
   const leases=(a.tenants||[]).filter(row=>!o.l||o.l==='hall'||row[0]===o.l);
   if(!s?.dest12&&leases.length)storefront(3.01,5.2,leases[0]);
   if(!s?.dest12&&leases.length>1)storefront(-3.01,6.12,leases[1]);
  }
  const signText=s?.sign||s?.to||(state.tab==='transfer'?lineName(rides()?.[s?.leg||0]?.l):seaAlt()?'12 · 13':state.exit);
  const text1=gate?s?.sign||gateName():signText||nm(a);
  const text2=gate?(s?.sign?nm(a):'Exit  /  Gates'):detail||a.en;
  {
   if(gate){gateway();route(1.19)}
   else{
    if(s?.dest12)renderHub12({front,box,txt,flat,env,a,s,steel,wall,accent});
    else if(detail?.includes('물품')||detail==='WC')lockers(-2.62,3.16);
    else if(detail==='고객안전실'){
     box(-2.59,0,3,2.84,2.5,2.8,'#e3e6e7','#8798a2','#aec4ca');
     front(-3.86,-1.31,.98,2.23,2.97,glass);
     txt('고객안전실',-2.59,2.39,2.94,.21,ink,2.41)
    }else post(-2.21,2.21);
    if(!s?.dest12&&!(a.tenants||[]).length)post(2.41,2.21);
    if(stage==='corridor'||stage==='check'){
     const end=env.steps.find(p=>p.stage==='outside');
     if(end?.kind==='elevator')lift(0,8,'1F',end.unit);else if(end)stairs(0,8,end.kind==='escalator')
    }
    route(8)
   }
   sign(0,1.34,text1,text2,'↑',true);
  }
 }
 const shade=c.createRadialGradient(w*.51,h*.48,Math.min(w,h)*.22,w*.51,h*.48,Math.max(w,h)*.72);
 shade.addColorStop(0,'#09183800');shade.addColorStop(1,'#09254939');c.fillStyle=shade;c.fillRect(0,0,w,h)
 if(transfer)transferBoard()
}

