'use strict';
// Times are for a preview. The playback clock never advances a route or an inferred position.
const rideClock={id:'',t:0,last:0,paused:true,duration:0};
const rideClamp=x=>Math.max(0,Math.min(1,x));
const rideEase=x=>(x=rideClamp(x),x*x*(3-2*x));
// At the Yeonsinnae intermediate landing, the next upward flight doubles back.
// Only the levels and facility identifiers are fixed. The arc illustrates the turn.
function switchLanding(env){
 return env.o.id===Y&&env.o.l==='6'&&env.stage==='rise'&&env.s?.kind==='escalator'&&env.s.to==='B3'
}
function prepareRide(env,id){
 const r=rideClock,k=env.s?.kind;
 const duration=env.turn?7600:!['rise','outside'].includes(env.stage)?0:
   k==='elevator'?11700:k==='escalator'?(switchLanding(env)?16700:10900):k==='stair'?10700:0;
 if(r.id!==id)Object.assign(r,{id,duration,t:0,last:0,paused:state.reduce||!duration});
 return !!duration
}
function rideRunning(){return rideClock.duration&&!rideClock.paused&&rideClock.t<1}
function suspendRide(){rideClock.last=0}
function toggleRide(){
 const r=rideClock;if(!r.duration)return;
 if(r.t===1){restartRide();return}
 r.paused=!r.paused;r.last=0;outsize=1;updateRide();drawSoon()
}
function restartRide(){
 indoorReset();Object.assign(rideClock,{last:0,t:0,paused:false});outsize=1;updateRide();drawSoon()
}
function advanceRide(now){
 const r=rideClock;
 if(!rideRunning())return;
 if(r.last)r.t=rideClamp(r.t+Math.min(96,Math.max(0,now-r.last))/r.duration);
 r.last=now;if(r.t===1)r.paused=true;
 updateRide()
}
function rideToolbar(){
 const replay=tr('처음부터 다시 보기','Replay','もう一度','重新播放');
 const seek=tr('장면 이동','Seek','再生位置','拖动进度');
 return `<div class="ridebar">
 ${bt('rideToggle','','rmain',tr('재생','Play','再生','播放'))}
 <div class="rlabel"><b id="rtitle"></b><span id="rphase"></span></div>
 <input type="range" min="0" max="1000" step="1" value="0" id="seekride" aria-label="${seek}">
 ${bt('rideAgain','<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg>','ragain',replay)}</div>`
}
function bindRideControls(){
 const input=$('#seekride');if(!input)return;
 input.oninput=()=>{Object.assign(rideClock,{t:input.valueAsNumber/1000,paused:true,last:0});outsize=1;updateRide();drawSoon()};
 updateRide()
}
function rideWords(env,p){
 const {s,turn,floor}=env;
 if(turn)return [turn<0?tr('왼쪽','Left','左','向左'):tr('오른쪽','Right','右','向右'),p<.22?tr('표지 확인','Find sign','案内板','看指示牌'):p<.7?tr('방향 전환','Turning','曲がる','转弯'):tr('통로 진입','Corridor','通路へ','进入通道')];
 const a=localDetail(s.from||floor||''),b=localDetail(s.to||'');
 const label=a&&b?a+' → '+b:devName(s.kind);
 if(switchLanding(env)){
  if(p>.618)return ['B3 · E/S 6',p>.952?tr('6호기 확인','Check unit 6','6号機を確認','确认6号扶梯'):tr('회전 예시','Turn preview','向きの例','转向示意')];
  p/=.638
 }
 const lift=s.kind==='elevator';
 return [label,p<(lift?.12:.14)?tr('입구 확인','Entrance','入口','入口'):
   p<(lift?.36:.29)?tr('진입','Entering','進入','进入'):
   p<(lift?.71:.8)?tr('층 이동','In transit','移動中','移动中'):
   p<.98?tr('내리기','Exiting','降りる','离开'):tr('도착 장면','Arrival','到着','抵达')]
}
function updateRide(){
 const bar=$('#seekride');if(!bar||!space)return;
 const r=rideClock,b=$('.rmain');
 const [a,z]=rideWords(space,r.t);if($('#rtitle').textContent!==a)$('#rtitle').textContent=a;
 if($('#rphase').textContent!==z)$('#rphase').textContent=z;
 bar.value=Math.round(1000*r.t);bar.style.setProperty('--played',r.t*100+'%');
 const label=r.t===1?tr('다시 보기','Replay','もう一度','重播'):r.paused?tr('재생','Play','再生','播放'):tr('일시 정지','Pause','一時停止','暂停');
 if(b.title!==label||!b.innerHTML){
  b.title=label;b.setAttribute('aria-label',label);
  b.innerHTML='<svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor"><path d="'+(r.paused?'M5 2L18 10L5 18Z':'M4 3h4v14H4zM12 3h4v14h-4z')+'"/></svg>'
 }
}
// This same curve controls the path paint, corner geometry and the camera.
// Coordinates (east, height, forward) are scene metres, not surveyed offsets.
function bend(q,d){
 const start=4.2,r=2.15,a=rideClamp((q-start)/(r*Math.PI/2))*Math.PI/2;
 return {x:d*(r*(1-Math.cos(a))+Math.max(0,q-start-r*Math.PI/2)),z:Math.min(q,start)+r*Math.sin(a),yaw:d*a}
}
function rideCamera(env,p,w,h){
 const K=(l,r)=>rideEase((p-l)/(r-l)),F=Math.min(w*.894,h*.896);
 if(env.stage==='finish')return streetCamera(env,w,h);
 if(env.turn){
  const q=-.85+12.8*K(.125,.98);
  const pos=bend(q,env.turn),look=bend(q+2.25,env.turn);
  return {...pos,q,p,y:1.57,pitch:.052+.106*Math.sin(Math.abs(look.yaw)*2),f:F*.918,
    yaw:pos.yaw*.24+Math.atan2(look.x-pos.x,look.z-pos.z)*.76}
 }
 if(!['outside','rise'].includes(env.stage))return null;
 const lift=env.s.kind==='elevator',moving=env.s.kind==='escalator';
 if(lift){
  // Entry and exit doors are shown in sequence. In transit the car fills the view.
  const open=K(.085,.18)-K(.332,.408),travel=K(.424,.694),leave=K(.696,.797);
  const z=-4.78+5.78*K(.145,.364)+5.16*K(.776,.983);
  return {lift,p,open,travel,leave,z,f:F*(.97-.15*(K(.2,.4)-K(.77,.93))),y:1.51,pitch:.019-.05*(K(.24,.42)-K(.75,.92))}
 }
 if(!moving&&env.s.kind!=='stair')return null;
 const dz=moving?.378:.324,dy=(moving?.185:.161)*(env.s.down?-1:1),N=moving?32:26,run=N*dz,rise=N*dy;
 const landing=switchLanding(env),u=rideClamp(((landing?p/.638:p)-.09)/.895),travel=u<.12?u*u/.2112:u>.88?1-(1-u)**2/.2112:(u-.06)/.88;
 const angle=landing?K(.628,.959)*Math.PI:0;
 const z=-4.34+travel*(run+(landing?7.39:8.42))+Math.sin(angle)*2.17;
 const step=rideClamp(z/run)*N;
 // No bounce. Escalator tread phase is locked to the rider's feet.
 const y=1.53+dy*(moving?step:Math.floor(step)+rideEase(step%1));
 const incline=rideEase((z+3)/3.3)*(1-rideEase((z-run+2.6)/3.6));
 return {moving,p,z,y,landing,yaw:angle,x:moving?2.17*(1-Math.cos(angle)):.023*Math.sin(Math.PI*step),N,run,rise,dy,dz,step,
  f:F*.95,pitch:(env.s.down?.255:.018)-incline*(env.s.down?-.209:.255)+(landing?.20*K(.56,.737)*(1-K(.842,.955)):0)+.098*rideEase((z-run+1.3)/2.7)*(landing?1-K(.856,.962):1)}
}
function renderJourney(api){
 const {env,cam}=api;
 if(env.turn)renderBend(api);
 else if(cam.lift)renderLift(api);
 else renderFlight(api);
 const {w,h,c}=api;
 const vignette=c.createRadialGradient(w/2,h*.44,Math.min(w,h)*.21,w/2,h*.44,Math.max(w,h)*.79);
 vignette.addColorStop(0,'#0c234000');vignette.addColorStop(1,'#08192d42');
 c.fillStyle=vignette;c.fillRect(0,0,w,h)
}
function wayboard(K,x,y,z,wd,main,sub,dir='↑',height=.78){
 const {front,txt,box,ink,accent,yellow,camZ}=K;
 if(z-camZ<.92)return;
 const left=x-wd/2,right=x+wd/2,b=y-height;
 for(const d of [-1,1])box(x+d*wd*.368,y-.04,z+.05,.037,.71,.047,'#354658','#334556');
 box(x,b,z,wd,height,.13,'#0d1d30','#445468','#788691');
 front(left+.035,right-.035,b+.033,y-.033,z-.009,'#20344c','#758397');
 front(left+.09,left+.147,b+.09,y-.09,z-.023,accent);
 txt(dir,x-wd*.346,y-height*.499,z-.034,height*.56,yellow,wd*.18,800);
 txt(main,x+wd*.092,y-height*.381,z-.034,height*.375,yellow,wd*.72,790);
 txt(sub,x+wd*.092,y-height*.712,z-.034,height*.185,'#f0f5fc',wd*.71,570)
}
function hallFloor(K,b,l,r,z,Z){
 const {flat,floorCol}=K;
 flat(l,r,b,z,Z,floorCol);
 for(let u=l;u<r;u+=.94)flat(u,u+.011,b+.002,z,Z,'#66737862');
 for(let u=z;u<Z;u+=.94)flat(l,r,b+.003,u,u+.011,'#68747b69');
 for(let d of [-1,1])for(let j=0;j<6;j++)flat(d*1.42-.065*j,d*1.42+.065*j,b+.004,z,Z,'#fdf8df12')
}
function arrivalHall(K,b,z){
 const {env,box,front,side,flat,wall,stone,accent,lamp,txt,ink,white}=K;
 const s=env.s, to=s.to||'',n=env.steps[state.step+1];
 const outdoor=env.stage==='outside';
 if(outdoor){
  renderStreet(K,{z,b});
  return
 }
 hallFloor(K,b,-7,7,z,z+26);
 flat(-7,7,b+3.76,z,z+26,'#d6d6d2');
 for(let i=0;i<25;i++){
  flat(-7,7,b+3.74,z+i,z+i+.016,'#979d9e');
  if(i%3===1)for(const d of [-1,1])flat(1.55*d-.2,1.55*d+.2,b+3.69,z+i,z+i+2,lamp);
 }
 front(-7,7,b,b+3.76,z+24,wall);
 front(-7,7,b+2.34,b+2.63,z+23.9,accent);
 for(const d of [-1,1]){
  side(d*7,b,b+3.76,z,z+24,wall);
  side(d*7,b+2.36,b+2.53,z,z+24,accent);
  for(let i=4;i>=0;i--){
   const t=z+3.7+4.28*i,x=d*2.7;
   box(x,b,t,.69,3.68,.69,stone,'#b5b9ba');
   box(x,b,t-.013,.716,.28,.71,'#677789','#435161');
   box(x,b+2.58,t-.013,.716,.22,.71,accent,accent);
   front(x-.29,x+.29,b+1.07,b+2.31,t-.02,'#f2f5f7');
   txt(to||nm(K.a),x,b+1.82,t-.035,.26,ink,.5);
   txt(nm(K.a),x,b+1.54,t-.04,.129,ink,.51)
  }
 }
 if(n?.kind==='escalator'){
  // The next flight is visible beyond the landing.
  for(let i=19;i>=0;i--){
   const t=z+12.5+i*.336;
   box(0,b+.16*i,t,1.735,.16,.336,'#435567','#879caa','#687781');
   front(-.85,.85,b+.16*i+.125,b+.16*i+.16,t-.008,'#ffd451')
  }
  for(const d of [-1,1]){
   const x=.875*d;
   K.poly([[x,b,z+12.46],[x,b+3.2,z+19.18],[x,b+4,z+19.18],[x,b+.86,z+12.46]],'#8da2afcc');
   K.poly([[x-.065,b+.87,z+12.46],[x+.065,b+.87,z+12.46],[x+.065,b+4.04,z+19.18],[x-.065,b+4.04,z+19.18]],ink)
  }
 }else{
  for(const d of [-1,1]){
   front(d*2.56,d*5.3,b+.125,b+2.74,z+19.98,'#596a7b');
   front(d*2.59,d*5.27,b+.27,b+2.68,z+19.972,'#9fabaf');
   front(d*2.59,d*5.27,b+2.25,b+2.69,z+19.95,ink)
  }
 }
 const title=n?.kind==='escalator'?devName('escalator')+'  '+n.to:(to?to+'  ':'')+(n?.sign||t('hall'));
 const cue=n?.kind==='escalator'?to+'   ·   '+(n.unit||''):lang?nm(K.a):K.a.n+'   '+K.a.en;
 wayboard(K,0,b+3.18,z+8.55,3.76,title,cue,'↑',.82);
 flat(-1.19,-.86,b+.011,z,z+17,'#f0bd41');
 for(let j=0;j<4;j++)flat(-1.16+j*.075,-1.12+j*.075,b+.012,z,z+17,'#ffe080');
 flat(-.255,.255,b+.019,z+.12,z+11,'#1575f8c2');
 for(let u=z+1;u<z+11;u+=1.38)K.poly([[-.2,b+.02,u],[0,b+.02,u+.31],[.2,b+.02,u],[.2,b+.02,u-.154],[0,b+.02,u+.14],[-.2,b+.02,u-.154]],white)
}

function renderLift(K){
 const {cam,env,box,flat,side,front,wall,steel,material,vgrad,txt,ink,white,yellow,accent,glass}=K;
 const {z,open,leave,travel}=cam;
 const back=3.32,roof=2.72,s=env.s,from=s.from||env.floor||'',to=s.to||'';
 const num=x=>/^B\d+$/.test(x)?-Number(x.slice(1)):/^\d+F$/.test(x)?Number(x.slice(0,-1))-1:NaN;
 const u=num(from),v=num(to),down=v<u;
 const value=Math.round(u+(v-u)*travel);
 const floor=Number.isFinite(value)?value<0?'B'+-value:(1+value)+'F':travel===0?from:travel===1?to:'E/V';
 const arrow=travel===1?'':down?'▼':'▲';
 const steelG=vgrad('#59697a','#d5d8d8','#b8bfbf','#edf0ed','#8c9ba6');
 function panels(pos,gap){
  for(let d of [-1,1]){
   const l=d*.867*gap,r=l+d*.85;
   if(gap>=.984)continue;
   const end=d*.878;
   front(l,end,.03,2.19,pos,material(l+d*.435,pos,.87,['#7c8b97','#c0cacc','#e8ecec','#a5b4bc','#d0d6d8','#7a8b94']),'#2e444d');
   front(l,l+.02*d,.04,2.183,pos-.004,'#3b4653');
   if(gap<.63){
    const x=d*(.418+.867*gap);
    front(x-d*.186,Math.min(.84,Math.abs(x)+.186)*d,.85,1.88,pos-.01,'#253646');
    front(x-d*.156,Math.min(.83,Math.abs(x)+.156)*d,.888,1.85,pos-.018,glass);
    front(x-d*.156,Math.min(.83,Math.abs(x)+.156)*d,1.19,1.214,pos-.02,'#d0dadb');
    front(x-d*.156,Math.min(.83,Math.abs(x)+.156)*d,1.221,1.272,pos-.021,accent)
   }
  }
 }
 if(z>=back+.01||leave>.001)arrivalHall(K,0,back);
 else{K.c.fillStyle=steelG;K.c.fillRect(0,0,K.w,K.h)}
 if(z>=back)return;
 flat(-1.34,1.34,0,0,back,'#8e999e');
 flat(-1.2,1.2,.01,.1,back-.17,'#d8d7d3');
 for(let j=0;j<3;j++)flat(-1.21,1.21,.014,.86*j+.6,.86*j+.61,'#798b92');
 flat(-1.38,1.38,roof,0,back,'#797f84');
 for(let i=0;i<4;i++)flat(-1.19,1.19,roof-.02,.16+i*.81,.87+i*.81,'#fffef0');
 for(let d of [-1,1]){
  side(d*1.34,0,roof,0,back,steelG);
  side(d*1.326,.06,.17,0,back,'#495864');
  for(let i=1;i<5;i++)side(d*1.331,.1,roof,i*.664,i*.664+.015,'#52616d');
  // A window shows the changing shaft height without shaking the camera.
  side(d*1.326,1.08,2.33,.4,back-.125,'#284153');
  for(let i=0;i<6;i++){
   const y=1.08+((i*.24+.24-(travel*3.6)%.24)%1.31);
   if(y<2.31)side(d*1.32,y,y+.042,.43,back-.15,'#86b3c6')
  }
  side(d*1.25,.891,.948,.28,back-.125,'#404e58');side(d*1.25,.946,.999,.28,back-.125,'#eff5f5');
 }
 front(-1.35,1.35,2.18,2.73,back,steel(0,back,2.69));
 for(let d of [-1,1])front(d*.86,d*1.35,0,2.73,back,steel(d*1.12,back,.51));
 front(-.65,.65,2.245,2.626,back-.015,'#102132','#52657a');
 txt(arrow+'  '+(floor||'E/V'),0,2.435,back-.036,.265,travel===1?'#80ffbd':'#a9faff',1.07);
 panels(back-.02,leave);
 front(.922,1.265,.78,1.93,back-.039,'#223441','#8298a0');
 txt(to||'E/V',1.09,1.79,back-.051,.12,'#a3f2ff',.258);
 for(let j=0;j<4;j++){
  const y=1.5-j*.185;
  front(.953,1.235,y,y+.157,back-.048,j===0&&z>.1?'#1c86fa':'#586774');
  txt([to||'↕',from||'•','◀▶','▶◀'][j],1.094,y+.078,back-.054,.102,white,.26)
 }
 flat(-.88,.88,.02,back-.11,back,'#f3c13e');
 if(z>=0)return;
 hallFloor(K,0,-7,7,-6,0);
 for(let d of [-1,1]){
  front(d*1.4,d*9,0,6,.01,wall);
  for(let j=0;j<10;j++)front(d*1.4,d*9,j*.47,j*.47+.011,0,'#888f95a0');
  for(let j=2;j<9;j++)front(d*j,d*j+.016,0,4,0,'#9ba2a7aa');
  front(d*1.4,d*9,1.86,1.962,0,accent);
  front(d*1.4,d*9,0,.22,0,'#74818e');
  front(.86*d,1.43*d,0,3.44,0,steel(1.14*d,0,.6));
  front(.855*d,.924*d,0,2.24,-.019,'#233246')
 }
 front(-1.45,1.45,2.2,5.97,0,steel(0,0,2.9));front(-.914,.914,2.185,2.23,-.016,'#313f48');
 panels(-.025,open);
 front(1.02,1.277,.97,1.58,-.046,ink);
 txt('△',1.148,1.416,-.059,.162,down?white:'#5bfbe4',.19);
 txt('▽',1.148,1.133,-.059,.159,down?'#5bfbe4':white,.19);
 front(-1.337,-.963,1.446,1.822,-.055,'#0071ce');txt('E/V',-1.15,1.63,-.056,.141,white,.34);
 front(-.54,.54,2.262,2.528,-.05,ink);txt(arrow+' '+from,0,2.393,-.068,.18,'#98fbdb',.86);
 flat(-1.2,1.2,.022,-.57,-.24,'#f4c344');
 for(let j=0;j<25;j++)flat(-1.183+j*.095,-1.14+j*.095,.024,-.52,-.278,'#ffe172');
 flat(-.29,.29,.02,-5.1,-.61,'#2478f3cb');
 K.poly([[-.23,.032,-1],[0,.032,-.699],[.23,.032,-1],[.23,.032,-1.14],[0,.032,-.859],[-.23,.032,-1.14]],white);
 wayboard(K,0,3.45,-.09,3.86,devName('elevator')+(to?'   '+to:''),s.unit||'Elevator',down?'↓':'↑',.825)
}
function renderFlight(K){
 const {cam,env,side,flat,box,front,poly,wall,ink,lamp,accent,vgrad}=K;
 const {moving,z,run,rise,dy,dz,step,N}=cam;
 const half=moving?.79:1.47,ends=[-1,1];
 const rail=moving?'#232c39':'#8c9da6',metal=vgrad('#4a5967','#ecf1f5','#8a9ba8','#dce3e5','#6b818e');
 const height=u=>rideClamp(u/run)*rise;
 const ledge=(x,u,v,d0,d1,col)=>poly([[x,height(u)+d0,u],[x,height(u)+d1,u],[x,height(v)+d1,v],[x,height(v)+d0,v]],col);
 const strip=(x,X,u,v,d,col)=>poly([[x,height(u)+d,u],[X,height(u)+d,u],[X,height(v)+d,v],[x,height(v)+d,v]],col);
 if(cam.landing)switchRoom(K);else arrivalHall(K,rise,run);
 if(z>run+.72)return;
 const outer=half+.7;
 if(env.stage!=='outside')front(-outer,outer,rise+3.733,rise+4.46,run,'#c0c7c6');
 for(const [a,b] of [[0,run],[-6,0]]){
  strip(-outer,outer,a,b,4.45,'#c8ced1');
  for(let j=-outer+.25;j<outer;j+=.49)strip(j,j+.013,a,b,4.43,'#80898e');
  for(let i=a;i<b;i+=1.27)strip(-outer,outer,i,i+.02,4.43,'#78868c');
  for(const d of ends){
   const x=d*outer;
   ledge(x,a,b,-.22,4.46,wall);
   for(let j=0;j<9;j++)ledge(x,a,b,.513*j,.513*j+.011,'#8e9aa28c');
   for(let i=a;i<b;i+=1.18)ledge(x,i,i+.014,0,4.45,'#848d974f');
   ledge(x,a,b,2.25,2.37,accent);
   ledge(x,a,b,0,.27,'#61717d');
   ledge(x,a,b,2.39,2.42,'#fffded');
   for(let i=a;i<b-.5;i+=2.4){
    const end=Math.min(i+1.92,b);
    strip(.62*x,.62*x+d*.31,i,end,4.36,'#77818c');
    strip(.62*x+d*.027,.62*x+d*.282,i+.032,end-.024,4.34,lamp)
   }
  }
 }
 if(z<0){
  hallFloor(K,0,-outer,outer,-6,0);
  flat(-half,half,.011,-1,-.036,'#606e76');
  for(let j=-half;j<half;j+=.047)flat(j,j+.014,.013,-.96,-.025,'#afbdc3');
  flat(-half,half,.016,-1.34,-1.07,'#f7c346');
  flat(-.286,.286,.019,-5,-1.37,'#2279facc');
  for(let u=-2;u>-6;u-=1.1)poly([[-.213,.023,u],[0,.023,u+.29],[.213,.023,u],[.213,.023,u-.16],[0,.023,u+.128],[-.213,.023,u-.16]],'#fff')
 }
 flat(-half,half,rise+.009,run,run+.68,'#79858c');
 flat(-half,half,rise+.02,run+.69,run+.99,'#f6c346');
 const phase=moving?step%1:0;
 // Each tread moves in phase with a standing passenger. Stair nosings remain fixed.
 for(let i=N-1;i>=-1;i--){
  const u=(i+phase)*dz,v=Math.min(run,u+dz),a=Math.max(0,u);
  if(v<=a||v<z-.4)continue;
  const y=height(v);
  front(-half,half,height(a),y,a,moving?'#394559':i%2?'#b1b7ba':'#b7bbbe','#535e6766');
  flat(-half,half,y,a,v,moving?'#798891':'#e4e3e0');
  const dx=moving?.061:.12;
  if(moving&&u-z<6)for(let j=-half+.06;j<half-.04;j+=dx){
   front(j,j+.021,height(a),y,a-.002,'#222e3c');flat(j,j+.023,y+.003,a,v,'#475661')
  }
  const col=moving?'#ffcf40':i%6===0?'#f9ce65':'#fffcda';
  front(-half,half,Math.max(0,y-.033),y,a-.006,col);
  flat(-half,half,y+.004,a,a+.036,col);
  if(moving)for(const d of ends)flat(d*half,d*(half-.043),y+.006,a,v,col);
  else flat(-half,half,y+.008,a+.06,a+.084,'#6d7579')
 }
 for(const d of ends){
  const x=d*half;
  for(const [a,b] of [[run,run+.66],[0,run],[-.65,0]]){
   if(b<=z-.3)continue;
   strip(x,x+d*.69,a,b,.16,'#a6b5be');
   ledge(x,a,b,0,.29,'#415262');
   if(moving)ledge(x,a,b,.26,.997,'#9ec4d79c');
   for(let u=a;u<b;u+=1.45){
    ledge(x,u,u+.054,.12,1,metal);
    if(moving)ledge(x,u+.06,Math.min(u+.14,b),.32,.91,'#f8feff54')
   }
   ledge(x,a,b,.932,.974,'#e0edf2');ledge(x,a,b,.971,1.067,rail);
   strip(x-.066,x+.066,a,b,1.068,moving?'#394856':'#d7e1e6')
  }
  if(z<-.38){
   box(x,0,-.69,.179,.96,.19,'#526474','#334550','#2d3b4b');
   front(x-.094,x+.094,.37,.67,-.7,ink);
   K.txt('↑',x,.51,-.718,.171,'#67ffd0',.153);
   box(x,.94,-.7,.18,.13,.31,rail,rail)
  }
 }
 const s=env.s;
 wayboard(K,0,3.33,.14,3.78,devName(s.kind)+(s.to?'  '+s.to:''),s.unit|| (moving?'Escalator':'Stairs'),'↗',.833)
}


function renderBend(K){
 const {flat,side,front,box,poly,txt,wall,stone,lamp,accent,env,cam,white,ink,yellow,blue,camZ,xcam}=K;
 const {turn:d,s}=env;
 const Y6=!!s.turn&&isY6(),chosen=s.sign||exitName(state.exit),r=6.35,low=3.2,hi=9.5;
 const x0=2.07;
 const pt=(q,u=0,h=.032)=>{const {x,z,yaw}=bend(q,d);return [x+Math.cos(yaw)*u,h,z-Math.sin(yaw)*u]};
 // Both legs share one floor. The approach side walls end at the jamb, never at the route.
 hallFloor(K,0,-26,26,-6,10);
 flat(-26,26,3.63,-6,10,'#c8cccb');
 for(let j=-6;j<10;j++)flat(-26,26,3.623,j,j+.015,'#818c93');
 for(let i=-25;i<26;i++){
  flat(i,i+.012,3.621,-6,10,'#8c969c');
  if(i%3===0){
   for(const z of [4.76,7.78]){
    flat(i,i+2.38,3.58,z,z+.39,'#596570');
    flat(i+.03,i+2.34,3.55,z+.036,z+.354,lamp)
   }
  }
 }
 for(const j of [-1,1])flat(j*.91-.14,j*.91+.14,3.565,-5,low,'#fffef2');
 front(-26,26,0,3.63,hi,wall);
 for(let i=0;i<8;i++)front(-26,26,.47*i,.47*i+.01,hi-.007,'#9ea4a7a3');
 for(let i=-25;i<26;i++)front(i,i+.015,0,3.63,hi-.008,'#9ea4a7a3');
 front(-26,26,.002,.22,hi-.009,'#768490');
 front(-26,26,2.16,2.325,hi-.017,Y6?'#ef782b':accent);
 if(Math.abs(cam.yaw)<.97){
  txt(lang?nm(K.a):K.a.n+'   '+K.a.en,0,1.607,hi-.04,.369,ink,3.39);
  txt(Y6?'3호선 대합실   Line 3':t('hall'),0,1.164,hi-.045,.2,'#506479',3.4);
 }
 for(const j of [-1,1]){
  side(j*25,0,3.62,low,hi,wall);
  front(j*x0,j*26,0,3.63,low,wall);
  front(j*x0,j*26,.02,.21,low+.002,'#6c7c89');
  front(j*x0,j*26,2.16,2.325,low+.003,accent);
  for(let i=0;i<24;i++)front(j*(i+x0),j*(i+x0+.014),0,3.62,low+.004,'#7a808556');
  // No panels face the approach between z=3.2 and z=9.5.
  side(j*x0,0,3.63,-6,low,wall);
  for(let i=-5;i<low;i++)side(j*x0,0,3.63,i,i+.019,'#848c8e88');
  side(j*x0,2.16,2.325,-6,low,accent);
  side(j*x0,0,.22,-6,low,'#74808b');
  for(let i=0;i<8;i++)side(j*x0,.47*i,.47*i+.012,-6,low,'#848c8e77');
  box(j*(x0+.184),0,low-.29,.388,3.61,.32,stone,'#a8b0ba');
  box(j*(x0+.184),2.15,low-.301,.392,.19,.34,accent,accent);
  for(let n=4;n>0;n--){
   const x=j*(2+n*4.2);
   for(let v of [-1,1]){
    const z=r+v*2.11-.22;
    box(x,0,z,.46,3.62,.46,stone,'#c3c6c6');
    box(x,2.19,z-.01,.48,.23,.48,accent,accent);
    box(x,0,z-.01,.48,.23,.49,'#546773','#718391')
   }
  }
  if(Y6&&Math.abs(cam.yaw)<.85){
   front(j*.12,j*4.38,2.43,3.32,hi-.07,ink);
   txt(j<0?'←   1 · 2 · 6 · 7':'3 · 4 · 5   →',2.27*j,2.881,hi-.089,.41,j===d?yellow:white,3.6)
  }
  const where=j<0?'1 · 2 · 6 · 7':'3 · 4 · 5';
  const sx=j*11.36;
  side(sx,2.27,3.09,r-1.67,r+1.67,ink);
  for(const t of [-1,1])box(sx,3.08,r+1.28*t,.038,.53,.038,'#37485c','#354756');
  if((j===d||Y6)&&Math.abs(cam.yaw)>.73&&Math.abs(sx-xcam)>2){
   txt('↑   '+(Y6?where:chosen),sx,2.762,r,.325,j===d?yellow:white,2.89);
   txt(Y6?(j===-1?'구파발  Gupabal':'불광  Bulgwang'):K.a.en,sx,2.466,r,.165,white,2.82)
  }
 }
 // Floor-guidance and tactile strips use the exact same bend as the camera.
 for(let i=-8;i<(Y6?72:85);i++){
  const q=i*.27,qq=q+.278;
  for(let [left,right,col] of [[-.4,.4,'#0068fd3d'],[-.27,.27,'#136afa'],[-1.14,-.86,'#e9af36'],[-1.09,-1.05,'#ffe177'],[-.984,-.94,'#ffe177']]){
   poly([pt(q,left),pt(qq,left),pt(qq,right),pt(q,right)],col)
  }
 }
 for(let q=0;q<(Y6?19.18:23);q+=1.41)poly([pt(q,-.214),pt(q+.326),pt(q,.214),pt(q-.135,.214),pt(q+.155),pt(q-.135,-.214)],white);
 if(Y6){
  const exitX=d*14.33;
  for(const slot of [-1.86,1.86,-.63,.63]){
   const gz=r+slot;
   const left=exitX-.126*d;
   box(exitX+.81*d,0,gz-.223,1.64,.999,.446,'#8596a3','#9aa8ae','#627784');
   box(exitX+.81*d,1,gz-.238,1.78,.147,.476,'#485867','#374658','#28384b');
   side(left,.585,.916,gz-.161,gz+.161,ink);
   if(Math.abs(cam.yaw)>.82)txt(Math.abs(slot)<1?'↑':'×',left-.02*d,.761,gz,.25,Math.abs(slot)<1?'#55ffae':'#ff928f',.28);
   flat(exitX+.073*d,exitX+.541*d,1.15,gz-.164,gz+.164,'#0c2836','#64d5ff');
   if(Math.abs(slot)<1)side(exitX+.72*d,.24,.93,gz-Math.sign(slot)*.216,gz-Math.sign(slot)*.546,'#3390aeaf')
  }
  if(Math.abs(cam.yaw)>.95){
   side(d*18.66,2.06,2.915,r-1.68,r+1.68,ink);
   txt('나가는 곳    Exit',d*18.64,2.49,r,.387,yellow,3.04)
  }
 }
 if(cam.q<1.45){
  wayboard(K,0,3.3,4.16,4,chosen,s.detail||K.a.en,d<0?'←':'→',.887)
 }
}


// Intermediate concourse, camera and route tangents share a level semicircle.
function switchRoom(K){
 const {cam,flat,side,front,box,txt,poly,ink,lamp,stone,white,wall,accent}=K;
 const {rise:b,run:z,yaw}=cam,far=z+10.74,back=z-1.76,x=4.34;
 hallFloor(K,b,-4,10,back,far);
 flat(-4,10,b+3.77,back,far,'#d1d6d5');
 for(let j=-4;j<10;j++)flat(j,j+.014,b+3.76,back,far,'#838c96');
 for(let j=0;j<13;j++)flat(-4,10,b+3.75,back+j,back+j+.013,'#929aa2');
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){
  const l=-2.3+i*2.65,t=z+j*3.01;
  flat(l,l+.35,b+3.69,t,t+1.95,'#687280');
  flat(l+.022,l+.33,b+3.67,t+.02,t+1.93,lamp)
 }
 front(-4,10,b,b+3.76,far,wall);
 for(let k=-4;k<10;k++)front(k,k+.012,b,b+3.76,far-.006,'#888f968a');
 for(let k=0;k<=7;k++)front(-4,10,b+k*.51,b+k*.51+.014,far-.01,'#999c9f');
 front(-4,10,b+2.2,b+2.44,far-.02,accent);
 front(-4,10,b,b+.23,far-.02,'#647483');
 if(yaw<1.16){
  txt('B3  ·  연신내',.85,b+1.716,far-.04,.393,ink,3.4);
  txt('Yeonsinnae',.85,b+1.308,far-.04,.23,ink,3.1)
 }
 for(const d of [-4,10]){
  side(d,b,b+3.77,back,far,wall);
  for(let k=0;k<13;k++)side(d,b,b+3.77,back+k,back+k+.014,'#969da3');
  for(let k=1;k<=7;k++)side(d,b+k*.51,b+k*.51+.014,back,far,'#9a9c9f');
  side(d,b+2.2,b+2.44,back,far,accent);
  side(d,b,b+.23,back,far,'#65758a')
 }
 if(yaw>1.01&&yaw<2.32){
  side(9.94,b+1.09,b+2.06,z+2.96,z+7.26,ink);
  txt('B1   나가는 곳   →',9.92,b+1.655,z+5.11,.33,K.yellow,3.89);
  txt('E/S 6    ·    Exit',9.92,b+1.31,z+5.11,.18,white,3.44)
 }
 for(let xx of [-2.75,7.78]){
  box(xx,b,z+7.06,.68,3.76,.72,stone,'#b9c1c2');
  box(xx,b+2.21,z+7.04,.72,.25,.75,accent,accent);
  box(xx,b,z+7.04,.72,.25,.75,'#617185','#748192')
 }
 const path=(q,u=0)=>{
  const a=rideClamp((q-3.05)/(2.17*Math.PI))*Math.PI;
  return [2.17+(u-2.17)*Math.cos(a),b+.02,z+Math.min(q,3.05)+(2.17-u)*Math.sin(a)-Math.max(0,q-3.05-2.17*Math.PI)]
 };
 for(let j=0;j<75;j++){
  const q=j*.19;
  for(const [l,r,col] of [[-.32,.32,'#196dfb'],[-1.13,-.85,'#efb53c'],[-1.06,-1.02,'#ffdc77'],[-.94,-.9,'#ffdc77']]){
   poly([path(q,l),path(q,r),path(q+.205,r),path(q+.205,l)],col)
  }
 }
 for(let q=1.45;q<13.25;q+=1.32)poly([path(q,-.213),path(q+.3),path(q,.213),path(q-.16,.213),path(q+.14),path(q-.16,-.213)],white);
 if(yaw<1.27)wayboard(K,.63,b+3.17,z+8.06,3.75,'B1   나가는 곳','E/S 6   ·   Exit','↷',.851);
 if(yaw<.61)return;
 // The opening in the return wall is the next upward escalator.
 front(x-1.53,x+1.53,b,b+6.5,back-12.09,wall);
 front(x-1.53,x+1.53,b+3.73,b+5.6,back,'#c6cac8');
 poly([[x-1.49,b+4.455,back],[x+1.49,b+4.455,back],[x+1.49,b+10.37,back-12.096],[x-1.49,b+10.37,back-12.096]],'#ced1d1');
 for(const [l,r] of [[-4,x-1.49],[x+1.49,10]]){
  front(l,r,b,b+3.8,back,wall);
  front(l,r,b+2.21,b+2.44,back+.014,accent);
  front(l,r,b,b+.214,back+.016,'#657081');
  for(let k=1;k<=7;k++)front(l,r,b+k*.51,b+k*.51+.014,back+.006,'#95999a7f')
 }
 for(const d of [-1,1]){
  const u=x+d*1.49,v=x+d*.79;
  poly([[u,b-.06,back],[u,b+3.76,back],[u,b+9.68,back-12.096],[u,b+5.85,back-12.096]],wall);
  poly([[u,b+2.25,back],[u,b+2.37,back],[u,b+8.29,back-12.096],[u,b+8.17,back-12.096]],accent);
  poly([[v,b,back],[u,b,back],[u,b+5.92,back-12.096],[v,b+5.92,back-12.096]],'#adb4b9')
 }
 for(let i=31;i>=0;i--){
  const a=back-i*.378,y=b+i*.185;
  flat(x-.79,x+.79,y+.185,a,a-.378,'#76808c');
  front(x-.79,x+.79,y,y+.185,a,'#3b4856');
  for(let j=0;j<24;j++)front(x-.735+.061*j,x-.713+.061*j,y,y+.181,a+.002,'#283241');
  front(x-.79,x+.79,y+.155,y+.185,a+.006,'#ffd141')
 }
 for(const d of [-1,1]){
  const u=x+d*.79;
  poly([[u,b,back],[u,b+1,back],[u,b+6.92,back-12.096],[u,b+5.92,back-12.096]],'#96b8cdd9');
  poly([[u,b+.94,back+.54],[u,b+1.08,back+.54],[u,b+7,back-12.096],[u,b+6.85,back-12.096]],'#232d39');
  box(u,b,back,.179,1,.55,'#49505c','#4b5b69','#1c293a')
 }
 if(yaw>2.17){
  const t=back+.045;
  for(const d of [-1,1])box(x+d*1.44,b+3.22,t,.045,.54,.056,'#445468','#343c48');
  front(x-1.89,x+1.89,b+2.495,b+3.33,t+.018,'#142134');
  front(x-1.84,x+1.84,b+2.54,b+3.28,t+.025,'#20344c','#7f92a7');
  txt('↗',x+1.32,b+2.911,t+.055,.43,K.yellow,.48);
  txt(devName('escalator')+'  B1',x-.32,b+3.01,t+.055,.31,K.yellow,2.71);
  txt('6   ·   1800-597',x-.32,b+2.735,t+.055,.151,white,2.68)
 }
}

