'use strict';
// Source geometry is a neighbourhood extract, not a surveyed indoor navigation graph.
function corr12(){
 const a=S[state.id],ex=Object.entries(a.ex),[paths,lifts,names]=PLANS12[a.id]||[[],[],[]];
 const pt=([lat,lon])=>[Math.round((lon-a.p[1])*88000),Math.round((lat-a.p[0])*111000)];
 let exits=ex.map(([n,p])=>[n,...pt(p)]);
 const r=Math.max(125,Math.min(580,Math.max(0,...exits.flatMap(e=>e.slice(1).map(Math.abs)))+34)),fs=r/15;
 let html='<div class="map12"><svg role="img" viewBox="'+[-r,-r,2*r,2*r].join(' ')+'"><g transform="scale(1 -1)">';
 const path=(p,c,w)=>'<polyline points="'+p.join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
 for(const [k,l,xy] of paths)html+=path(xy,k==='platform'?'#93a9c1':k==='steps'?'#efb252':'#b1bfd2',fs*.6);
 for(const edge of a.walk)html+=path(edge[3].flatMap(pt),'#5283c0',fs*.38);
 const route=underground(a,originExit(),state.exit);if(route)for(const edge of route)html+=path(edge.p.flatMap(pt),'#1b64ef',fs*.52);
 const labels=[];
 for(const [x,y] of lifts)html+='<circle cx="'+x+'" cy="'+y+'" r="'+fs*.36+'" fill="#0b9a89" stroke="#fff"/>';
 html+='</g>';
 for(const [n,x,y] of exits){
  let z=-y,j=0;while(labels.some(t=>Math.abs(t[0]-x)<fs*2.2&&Math.abs(t[1]-z)<fs*1.38)&&j<18){j++;z=-y+Math.ceil(j/2)*fs*1.48*(j%2?1:-1)}
  labels.push([x,z]);const active=!building()&&n===state.exit;
  html+=path([x,-y,x,z],'#5a769c',1.1)+'<circle cx="'+x+'" cy="'+(-y)+'" r="2.2" fill="#274065"/><g transform="translate('+x+' '+z+')" data-act="exit:'+n+'"><rect x="'+(-fs*1.02)+'" y="'+(-fs*.7)+'" width="'+(fs*2.04)+'" height="'+(fs*1.4)+'" rx="3" fill="'+(active?'#1859e7':'#ffd95d')+'" stroke="#fff"/><text text-anchor="middle" font-size="'+fs+'" fill="'+(active?'#fff':'#182846')+'" font-weight="800" y="'+fs*.34+'">'+esc(n)+'</text></g>'
 }
 html+='</svg></div>';
 show('corr12',nm(a,true),html+hint(tr('초록 점은 주변 승강기입니다. 여러 층이 겹쳐 보이며, 통로 연결과 개방 여부는 현장에서 확인하세요.','Green dots show nearby lifts. Levels overlap. Verify access and connections on site.','緑は周辺のエレベーター。複数階が重なっています。通行可否は現地で確認。','绿点表示附近电梯，多层叠加，请现场核对是否连通和开放。'))+
 (!paths.length&&!a.walk.length?hint(t('only')):'')+external('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors · ODbL')+
 (a.imgs.length?opt('view:original','map',t('original')):'')+linksUI())
}
function renderHub12(K){
 const {front,box,txt,env,s,accent}=K;
 const rail=['shared','rail'].includes(s.dest12),bus=['bus','honam','terminal','outdoor'].includes(s.dest12),ink='#192934',glass='#8aa8b9',tint=rail?'#084782':bus?'#146d70':'#645344';
 // Concourse landmark illustration. No invented departure times, tracks or shop names.
 const head=rail?tr('열차 출발 안내','Departures','発車案内','出发信息'):bus?tr('버스 타는 곳','Bus departures','バスのりば','巴士乘车区'):walk12();
 front(-4.3,4.3,0,3.9,11,'#d6d6cf');
 front(-3.73,3.73,0,2.83,10.8,'#7f8b93');
 for(let i=0;i<6;i++){
  let x=-3.66+i*1.22;
  front(x,x+1.17,.06,2.76,10.72,'#b4d3de');
  front(x,x+1.17,1.08,1.22,10.70,tint);
  front(x+.05,x+.155,.07,2.73,10.68,'#e2edf2')
 }
 front(-3.72,3.72,2.77,3.52,10.6,tint);
 txt(s.sign,0,3.14,10.55,.35,'#fff',6.6,760);
 for(const side of [-1,1]){
  const x=2.86*side,z=5.68;
  box(x,0,z,2.75,2.7,1.4,'#ebe9e3','#a4a4a4','#c6c8ce');
  front(x-1.3,x+1.3,.19,2.51,z-.06,ink);
  front(x-1.28,x+1.28,2,2.5,z-.075,tint);
  txt(head,x,2.25,z-.085,.225,'#fff',2.34);
  if(rail||bus){
   for(let i=0;i<5;i++){
    const y=1.85-.32*i;
    for(let j=0;j<3;j++)front(x-1.14+j*.81,x-.64+j*.81,y-.08,y,z-.09,j===1?'#e8ba5d':i%2?'#b1daeb':'#dae5ec')
   }
   box(x,0,z-.56,2.91,.88,.58,'#dde1e4','#8397a4','#eaeced');
   txt(side===1?'i':rail?(s.sign.includes('SRT')?'SRT':'KTX'):'BUS',x,.47,z-.59,.28,tint,2.28);
  }else{
   front(x-1.24,x+1.24,.25,1.95,z-.1,glass);
   for(let j=0;j<4;j++)front(x-1.2+.78*j,x-1.16+.78*j,.23,1.98,z-.13,'#edf4f4');
   front(x-1.24,x+1.24,.9,1.01,z-.15,tint)
  }
 }
}
const scanName12=type=>type==='unit'?tr('승강기 번호 읽기','Read equipment ID','機器番号を読み取る','识别设备编号'):type==='door'?tr('문 번호 읽기','Read a door number','ドア番号を読み取る','识别门号'):tr('전광판 남은 시간 읽기','Scan the countdown','残り時間を読み取る','识别倒计时');
const smss12='https://smss.seoulmetro.co.kr/traininfo/traininfoUserView.do';
const liveLabel12=()=>tr('서울교통공사 실시간 운행도','Seoul Metro live map','ソウル交通公社の運行図','首尔交通公社实时运行图');
function arriveUI12(){
 const l=state.from;
 return '<div class="field12">'+bt('scan12:count',icon('scan-line',18)+scanName12('count'),'primary')+
 (/^[1-8]$/.test(l)?bt('fetch12',icon('train-front',18)+liveLabel12(),'verifybar')+external(smss12,tr('공식 운행도 새 창에서 열기','Open official map','公式運行図を開く','打开官方运行图')):l==='GTX'?external('https://www.gtx-a.com/stationIF.do','GTX-A · '+t('station')):'')+
 '<p>'+tr('전광판을 읽으면 해당 시점의 남은 시간을 기준으로 열차가 진입합니다. 지연 시 다시 읽으세요.','The train uses your board reading. Scan again after delays.','表示の残り時間に合わせて再生します。遅延時は再度読み取ってください。','以读取时的倒计时播放，延误时请重新扫描。')+'</p></div>'
}
const wideLive12=()=>tr('지도 넓게 보기','Widen map','地図を広げる','展开地图');
function liveMode12(){
 const frame=document.querySelector('.live12'),btn=document.querySelector('[data-act="widen12"]');
 if(!frame||!btn)return;
 const big=frame.classList.toggle('wide12');
 btn.setAttribute('aria-pressed',String(big));
 const intro=document.querySelector('.pick12 b');
 if(intro){intro.dataset.initial??=intro.textContent;intro.textContent=big?nm(S[state.id],true)+' · '+tr('지도를 끌어서 열차를 찾으세요.','Drag to find your train.','地図をドラッグして列車を探せます。','拖动地图查找列车。'):intro.dataset.initial}
 btn.textContent=big?tr('호선 선택','Choose line','路線を選択','选择线路'):wideLive12()
}
function requestLive12(){
 const l=state.from;if(!/^[1-8]$/.test(l))return;
 const target=nm(S[state.id],true);
 const pick=tr('왼쪽에서 '+l+'호선을 누른 뒤 '+target+'을 찾으세요.','Choose Line '+l+' on the left. Find '+target+'.','左の'+l+'号線を選び、'+target+'を探してください。','在左侧选择'+l+'号线，查找'+target+'。');
 const note=tr('공사 관할 밖 구간은 표시되지 않을 수 있어요.','Coverage varies by operator.','管轄外の区間は表示されない場合があります。','管辖范围外的区段可能不显示。');
 const loading=tr('공사 운행도 불러오는 중…','Loading operator map…','運行図を読み込み中…','正在加载运行图…');
 show('metro12',liveLabel12(),'<div class="pick12">'+badge(l)+'<b>'+esc(pick)+'</b></div><div class="bar12">'+bt('widen12',wideLive12(),'verifybar')+
 external(smss12,tr('새 창에서 열기','Open separately','別画面で開く','新窗口打开'))+'</div><div class="live12"><div id="waitLive12" role="status">'+loading+'</div><iframe title="'+liveLabel12()+'" referrerpolicy="no-referrer" src="'+smss12+'"></iframe></div><small>'+note+'</small>'+bt('arrivals',t('prev'),'verifybar'),'liveModal12');
 const el=document.querySelector('.live12 iframe'),msg=document.getElementById('waitLive12');if(!el||!msg)return;
 el.addEventListener('load',()=>msg.remove(),{once:true});
 setTimeout(()=>msg.remove(),12500)
}
function clearLive12(){const frame=document.querySelector('.live12 iframe');if(frame?.tagName==='IFRAME')frame.remove()}
let capture12=null;
function stopScan12(){
 const c=capture12;capture12=null;
 if(!c)return;
 clearTimeout(c.timer);c.stream?.getTracks().forEach(x=>x.stop());c.worker?.terminate();if(c.url)URL.revokeObjectURL(c.url);
}
function ocrLoader12(){
 if(window.Tesseract)return Promise.resolve();
 return new Promise((ok,fail)=>{
  const script=document.createElement('script');script.src='ocr/tesseract.min.js';script.crossOrigin='anonymous';script.integrity='sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F';script.onload=ok;script.onerror=fail;document.head.appendChild(script)
 })
}
function readDigits12(type,text){
 const raw=String(text).trim().replace(/\s+/g,'').replace(/[–—]/g,'-');
 if(type==='unit')return /^\d{4}-?\d{3}$/.test(raw)?raw.replace(/^(\d{4})-?/,'$1-'):'';
 if(type==='door')return parseDoor(raw);
 const m=raw.match(/^(\d{1,2}):([0-5]\d)$/);return m&&Number(m[1])<60&&Number(m[1])*60+Number(m[2])>0?m[1]+':'+m[2]:''
}
async function scan12(type){
 stopScan12();const c=capture12={type,ts:Date.now(),key:currentKey()};
 const ex=type==='unit'?'2268-770':type==='door'?'5-2':'02:30',title=scanName12(type);
 show('scan12',title,'<div class="ded scn12"><p>'+tr('멈춰 서서 숫자 한 개만 중앙 띠에 맞추세요. 기기에서만 읽어요. 숫자를 직접 수정한 뒤 확인할 수 있어요.','Stand still. Fit one number in the center strip. Processed on this device. Check or edit it before use.','立ち止まり数字一つを中央の枠に合わせます。端末内で処理します。読み取り後に修正できます。','请站稳，将一组数字对准中央区域。仅在设备处理，确认前可更正。')+'</p><div class="lens12"><video id="video12" playsinline muted autoplay></video><img id="photo12" alt="" hidden><i></i></div><div class="captureBtns"><label>'+tr('사진 선택','Photo','写真','照片')+'<input type="file" accept="image/*" id="photoIn12"></label>'+bt('take12',icon('scan-line',16)+tr('읽기','Read','読取','读取'),'verifybar')+'</div><p id="ocrNote12" aria-live="polite"></p><label>'+title+'<input id="ocrResult12" autocomplete="off" maxlength="9" placeholder="'+ex+'"></label>'+bt('useTime12',icon('check',17)+tr('확인 후 적용','Confirm & apply','確認して適用','确认并应用'),'primary')+'</div>');
 const video=$('#video12'),img=$('#photo12'),note=$('#ocrNote12'),result=$('#ocrResult12'),btn=$('[data-act="take12"]');
 const fallback=tr('사진을 선택하거나 숫자를 직접 입력하세요.','Choose an image or enter the value.','写真を選ぶか直接入力してください。','请选择图片或手动输入。');
 const start=async()=>{
  const media=img.hidden?video:img,w=media.videoWidth||media.naturalWidth,h=media.videoHeight||media.naturalHeight;
  if(!w||!h||capture12!==c||document.hidden){note.textContent=fallback;return}
  btn.disabled=true;c.ts=Date.now();result.value='';
  try{
   const canvas=document.createElement('canvas');canvas.width=825;canvas.height=176;
   const k=Math.min(w/3,h),sw=k*2.55,sh=k*.54;
   const ctx=canvas.getContext('2d');ctx.drawImage(media,(w-sw)/2,(h-sh)/2,sw,sh,0,0,825,176);
   const px=ctx.getImageData(0,0,825,176),data=px.data;let sum=0;
   for(let i=0;i<data.length;i+=4){const g=Math.round(.26*data[i]+.6*data[i+1]+.14*data[i+2]);sum+=g;data[i]=data[i+1]=data[i+2]=g}
   const invert=sum/(825*176)<126;
   for(let i=0;i<data.length;i+=4){const n=invert?255-data[i]:data[i];data[i]=data[i+1]=data[i+2]=Math.max(0,Math.min(255,1.6*n-65))}
   ctx.putImageData(px,0,0);
   note.textContent=tr('숫자 읽는 중 · 첫 실행 시 인식기 다운로드','Reading · first use downloads OCR','読み取り中・初回は認識機能を取得','正在识别 · 首次需下载模型');
   await ocrLoader12();if(c!==capture12)return;
   if(!c.worker){
    const worker=await window.Tesseract.createWorker('eng',1,{workerPath:new URL('ocr/worker.min.js',location.href).href,workerBlobURL:false,corePath:new URL('ocr/tesseract-core-lstm.wasm.js',location.href).href,langPath:new URL('ocr/',location.href).href.slice(0,-1),errorHandler:()=>{note.textContent=fallback}});
    if(c!==capture12){worker.terminate();return}
    c.worker=worker;await worker.setParameters({tessedit_char_whitelist:'0123456789:-',tessedit_pageseg_mode:'7'})
   }
   const read=await c.worker.recognize(canvas);
   if(c!==capture12)return;
   result.value=readDigits12(type,read.data.text);
   note.textContent=result.value?tr('원본과 대조한 뒤 확인하세요.','Verify the digits before confirming.','数字を照合してください。','请核对原始数字。'):fallback
  }catch{note.textContent=fallback}finally{btn.disabled=false}
 };
 btn.onclick=start;
 if(type==='count'){
  const repeat=document.createElement('button');
  repeat.type='button';repeat.className='verifybar';repeat.textContent=tr('전광판 연속 확인 · 카메라','Watch countdown · camera','カメラで連続確認','摄像头连续识别');
  note.before(repeat);
  repeat.onclick=async()=>{
   if(!img.hidden||!c.stream||!video.videoWidth||btn.disabled){note.textContent=fallback;return}
   if(c.active){clearTimeout(c.timer);c.active=false;repeat.textContent=tr('다시 확인','Retry','再確認','重试');return}
   c.active=true;c.baseline=null;c.attempts=0;
   repeat.textContent=tr('확인 중 · 멈추기','Scanning · stop','読取中・停止','识别中 · 停止');
   const sample=async()=>{
    if(!c.active||capture12!==c||document.hidden||!img.hidden)return;
    await start();
    if(!c.active||capture12!==c||!img.hidden)return;
    const value=readDigits12('count',result.value);
    if(value){
     const [m,s]=value.split(':').map(Number),sec=m*60+s,at=c.ts+1000*sec;
     if(c.baseline&&sec<c.baseline.sec&&Math.abs(c.baseline.at-at)<=1250){
      note.textContent=tr('감소하는 시간을 두 번 확인했어요. 숫자와 방면을 확인하고 적용하세요.','Two readings agree. Confirm the direction and time.','2回の読み取りが一致。方面と時間を確認。','两次读数一致，请确认时间与方向。');c.active=false;repeat.textContent=tr('다시 확인','Retry','再確認','重试');return
     }
     c.baseline={sec,at}
    }
    if(++c.attempts<9)c.timer=setTimeout(sample,1450);
    else{note.textContent=fallback;c.active=false;repeat.textContent=tr('다시 확인','Retry','再確認','重试')}
   };
   sample()
  }
 }
 $('#photoIn12').onchange=e=>{const f=e.target.files[0];if(!f||!f.type.startsWith('image/'))return;c.stream?.getTracks().forEach(t=>t.stop());if(c.url)URL.revokeObjectURL(c.url);img.hidden=false;video.hidden=true;img.onload=start;img.src=c.url=URL.createObjectURL(f)};
 result.oninput=()=>{c.ts=Date.now();c.active=false;clearTimeout(c.timer)};
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1600}}});
  if(c!==capture12||!img.hidden){stream.getTracks().forEach(t=>t.stop());return}c.stream=stream;video.srcObject=stream;await video.play()
 }catch{note.textContent=fallback}
}
function useTime12(){
 const c=capture12;if(!c)return;
 const raw=$('#ocrResult12').value,val=readDigits12(c.type,raw);
 const fail=()=>{$('#ocrNote12').textContent=tr('값과 형식을 확인한 뒤 다시 시도하세요.','Check the value and format.','数字と形式をご確認ください。','请核对数值与格式。')};
 if(!val||c.key!==currentKey()||c.active){fail();return}
 if(c.type==='door'){if(doorIndex(val,editing.l)<0){fail();return}editing.start=val;editing.faces=0;editing.car=null;drawEditor();return}
 if(c.type==='unit'){dispatch('findUnit');$('#idFind').value=val;locateUnit(val);return}
 const [m,s]=val.split(':').map(Number),left=m*60+s-(Date.now()-c.ts)/1000;
 if(left<=0||left>3600){fail();return}
 closeModal();setTrain(left,'board');renderMap()
}
let motionState12=null;
const motionName12=()=>tr('보행 방향 확인','Walking direction','歩行方向の確認','步行方向确认');
function sensorPanel12(){
 const text=tr('승강장에서 먼저 다음 문 번호로 방향을 확인한 뒤 휴대폰을 진행 방향으로 두세요. 걸을 때 반대 방향 회전이 지속되면 알려 드려요. 센서 오차가 있으니 표지를 대조하세요.','Check the next door first. Point the phone along the platform. A sustained reversal while walking triggers a warning. Sensors can drift.','隣の番号で方向を確認し、端末を進行方向に向けます。歩行時の反転を検出します。誤差があるため標識を確認してください。','先用相邻门号确认方向，手机朝前。步行中持续反向会提醒。传感器有误差，请核对标识。');
 show('move12',motionName12(),'<div class="ded"><p>'+text+'</p><p id="motionInfo12"></p>'+bt('sensorOn12',motionName12(),'primary')+bt('sensorOff12',t('finish'),'verifybar')+opt('door','locate-fixed',doorName())+'</div>')
}
function stopMotion12(){
 const m=motionState12;if(!m)return;
 window.removeEventListener('deviceorientation',m.orient);window.removeEventListener('devicemotion',m.step);clearTimeout(m.timer);
 document.getElementById('steps12')?.remove?.();motionState12=null
}
async function motion12(){
 stopMotion12();const note=$('#motionInfo12');
 const fail=()=>{note.textContent=tr('센서 신호가 없습니다. 문 번호로 위치를 다시 맞추세요.','No sensor signal. Recheck the door.','センサー信号なし。ドア番号を確認。','无传感器信号，请核对门号。')};
 try{
  const sensors=[window.DeviceMotionEvent,window.DeviceOrientationEvent];
  if(sensors.some(x=>!x))return fail();
  const answers=await Promise.all(sensors.map(x=>typeof x.requestPermission==='function'?x.requestPermission():Promise.resolve('granted')));
  if(answers.some(x=>x!=='granted')||currentModal!=='move12')return fail();
  const m=motionState12={n:0,base:null,angle:0,last:0,reverse:0,signal:false,stamp:0};
  m.orient=e=>{const a=Number.isFinite(e.webkitCompassHeading)?e.webkitCompassHeading:e.alpha;if(!Number.isFinite(a))return;
   if(m.base===null)m.base=a;m.angle=Math.abs((a-m.base+540)%360-180);m.stamp=Date.now()
  };
  m.step=e=>{
   const g=e.accelerationIncludingGravity;if(!g||!Number.isFinite(g.z))return;
   const v=Math.hypot(g.x,g.y,g.z),time=Date.now();m.signal=true;
   if(v<10.25)m.rest=true;
   if(!m.rest||v<11.28||time-m.last<335||time-m.stamp>1600||m.base===null)return;
   m.last=time;m.rest=false;m.n++;m.reverse=m.angle>=137?m.reverse+1:0;
   const bar=$('#steps12');if(bar)bar.textContent='↟ '+m.n+' · '+Math.round(m.angle)+'°　×';
   if(m.reverse===4){
    const msg=tr('진행 방향이 바뀌었어요. 멈춰서 옆 문 번호를 확인하세요.','Direction reversed. Stop and check the next door.','進行方向が逆です。立ち止まって隣の番号を確認。','检测到反向，请停下确认相邻门号。');
    stopMotion12();notify(msg);if(state.voice)speak(msg);if(!currentModal)doorEditor(state.guiding)
   }
  };
  window.addEventListener('deviceorientation',m.orient);window.addEventListener('devicemotion',m.step);
  note.textContent=tr('센서 확인 중…','Checking sensors…','センサー確認中…','正在检查传感器…');
  m.timer=setTimeout(()=>{if(currentModal!=='move12'||m!==motionState12||!m.signal||m.base===null){stopMotion12();fail();return}
   closeModal();const node=document.createElement('button');node.id='steps12';node.dataset.act='sensorOff12';node.textContent='↟ 0 · 0°　×';document.body.appendChild(node)
  },1900)
 }catch{stopMotion12();fail()}
}
function sources12(){
 return '<h4>'+hubsTitle()+'</h4>'+external('https://www.gtx-a.com/stationIF.do','GTX-A · '+t('station'))+
 external('https://www.data.go.kr/data/15130553/fileData.do','MOLIT · '+t('platform'))+
 external('https://www.data.go.kr/data/15130556/fileData.do','MOLIT · '+t('change'))+
 external('https://www.data.go.kr/data/15151816/fileData.do','Rail · '+doorName())+
 external('https://www.data.go.kr/data/15041187/fileData.do','KR · '+t('platform'))+
 external('https://www.data.go.kr/data/15041150/fileData.do','KR · '+hall12()+' / '+walk12())+
 external('https://www.data.go.kr/data/15171070/fileData.do','KORAIL · '+unitName())+
 external('https://www.data.go.kr/data/15165846/fileData.do','Rail · '+t('wc'))+
 external('https://data.seoul.go.kr/dataList/OA-22533/S/1/datasetView.do','Seoul Metro · '+walk12())+
 external(smss12,liveLabel12())+external('SOURCES.md','Michi · '+t('src'))+
 hint(tr('공개자료의 층·통로·시설을 이용한 참고 경로입니다. 연결통로의 실제 운영 상태와 매장 입구는 현장 확인이 필요해요.','Routes use public floor and facility records. Check passage access and store entrances locally.','公開の階・通路情報に基づく参考経路です。開放状況や店舗入口は現地でご確認ください。','路线参考公开的楼层和设施资料。请现场确认通道开放情况及店铺入口。'))
}
