'use strict';
const $=s=>document.querySelector(s),modal=$('#modal'),paper=$('#paper'),scene=$('#scene'),smallScreen=()=>matchMedia('(max-width:760px)').matches;
// Seed only missing lists, without changing the standalone app's data.
if(routeParams?.has('korea')){
 for(const key of ['saved','recent']){
  try{
   const previous=JSON.parse(localStorage.getItem('michi-station-'+key))
   if(Array.isArray(previous)&&getLocal(key,null)===null)putLocal(key,previous.filter(id=>typeof id==='string'&&Object.hasOwn(S,id)))
  }catch{}
 }
}
let state={id:Y,from:'6',exit:'6',tab:'exits',view:'indoor',img:0,easy:getLocal('easy',true),dest:'0317',poi:null,destinationPOI:null,full:false,expanded:false,night:getLocal('night',false),reduce:getLocal('reduce',matchMedia('(prefers-reduced-motion: reduce)').matches),voice:getLocal('voice',false),saved:getLocal('saved',[]),recent:getLocal('recent',[]),step:0,guiding:false,gps:null};
let following=false;
let timers={},currentModal='',searchKind='station',searchFilter='all',searchVal='',geoId=null,graphic,position={scale:1,x:0,y:0},mapSignature='';
const bt=(act,body,cls='',label='',more='')=>`<button type="button" data-act="${esc(act)}" class="${cls}" ${label?`title="${esc(label)}" aria-label="${esc(label)}"`:''} ${more}>${body}</button>`;
const ib=(act,ic,label,cls='',z=21)=>bt(act,icon(ic,z),'iconbtn '+cls,label);
const options=(iconName,label,aside='',arrow=true)=>`${iconName?`<span class="opticon">${icon(iconName,20)}</span>`:''}<span class="grow">${label}</span>${aside}${arrow?icon('chevron-right',17):''}`;
const opt=(act,ic,b,aside='',arrow=true)=>bt(act,options(ic,b,aside,arrow),'rowopt');
const statusToggle=(act,key,ic)=>bt(act,`${icon(ic,20)}<span class="grow">${t(key)}</span><span class="switch"></span>`,'toggle',t(key),`role="switch" aria-checked="${state[act]}"`);
const exLabel=n=>`<span class="num">${esc(n)}</span>`;
const external=(href,label)=>`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" class="external">${esc(localDetail(label))}${icon('arrow-up-right',16)}</a>`;
const subName=a=>lang===0?a.en:nm(a)===a.en?a.l.map(lineName).join(" · "):a.en;
const nmKo=a=>a.n+(a.n.endsWith('역')?'':'역');
const facilities=a=>Boolean(a.elev?.length||a.lift.length||a.lift9?.length);
function notify(msg){const el=$('#toast');el.textContent=msg;el.hidden=false;clearTimeout(timers.toast);timers.toast=setTimeout(()=>el.hidden=true,3500)}
// Short, text-first path through the same station, door and routing data.
let quickIntent='',simpleMode=false
function guideExtras(liftOnly=false,active=true){
 const dest=liftOnly?'':state.tab==='transfer'&&S[state.dest]?nmKo(S[state.dest]):building()?place12(building()):state.exit?state.exit+'번 출구':''
 return rideTools([1,0,2,3,4][lang],'KR',nmKo(S[state.id]),dest,active,liftOnly)
}
function quickHome(){
 quickIntent=''
 const a=S[state.id],here=onPlatform()&&state.anchorKey===currentKey()&&state.door
 const info=here?lineName(state.from)+' · '+nm(S[state.dir])+' · '+doorName(state.door):
 tr('하차한 곳의 바닥 번호를 확인하세요','Check the floor marking where you got off','降りた位置の足元の番号を確認','确认下车处的地面编号')
 const door=bt('qdoor',icon('locate-fixed',22)+esc(info)+(here?'':' · '+tr('예: 4-2','e.g. 4-2','例 4-2','例 4-2')),'qdoor')
 const action=(act,ic,label)=>bt(act,icon(ic,24)+label,'qaction')
 const choices=action('qtransfer','arrow-right-left',tr('갈아타기','Transfer','乗り換え','换乘'))+
  action('qexit','exit',tr('밖으로 나가기','Exit station','出口へ','出站'))
 const lift=action('qlift','lift',tr('엘리베이터 찾기','Find a lift','エレベーターを探す','找电梯'))
 const pref=bt('qeasy',icon(state.easy?'check':'lift',20)+t('priority')+' · '+(state.easy?'ON':'OFF'),'qoption','','aria-pressed="'+state.easy+'"')
 const voice=bt('qvoice',icon(state.voice?'volume-2':'volume-x',20)+t('voice')+' · '+(state.voice?'ON':'OFF'),'qoption','','aria-pressed="'+state.voice+'"')
 show('quick',esc(nm(a,true)),`<div class="qbox">${door}<div class="qactions">${choices}</div>${lift}${pref}${voice}${MichiAccess.visitor([1,0,2,3,4][lang],nmKo(a))}${bt('close',t('mapmore')+' / 3D','qoption')}</div>`)
}
function quickPick(transfer){
 const a=S[state.id]
 let options=''
 if(transfer){
  for(const l of a.l){
   if(l===state.from&&state.anchorKey===currentKey())continue
   const ids=nextIds(l)
   if(!ids.length)continue
   options+='<h3>'+badge(l)+' '+esc(lineName(l))+'</h3>'
   options+=MichiDestinations.button(l)
   for(const id of ids){
    const floor=floor12(a.id,l)
    options+=bt('qline:'+l+':'+id,esc(nm(S[id],true))+' '+tr('방면','direction','方面','方向')+(floor?' · '+esc(floor):''),'qoption',[lineName(l),nm(S[id],true),floor].filter(Boolean).join(' · '))
   }
  }
  options+=bt('dest',icon('search',20)+t('dest'),'qoption')
 }else{
  for(const n of exitsOf(a)){
   const lift=a.lift.includes(n)
   options+=bt('qout:'+n,exitName(n)+(lift?' · '+t('lift'):''),'qoption')
  }
  if(allLinks(a.id).length)options+=bt('links',t('more'),'qoption')
 }
 show('quickPick',t(transfer?'transfer':'exits'),'<div class="qbox">'+bt('quick',t('prev'),'qoption')+options+'</div>')
}
// Walk one car at a time. Advance only when the visitor confirms a floor mark.
let liftCue=0,liftReport=null
function canFollowLift(o){
 if(!onPlatform()||state.preview||state.anchorKey!==o.key||state.dir!==o.dir||!nextIds().includes(o.dir))return false
 if(o.kind!=='elevator'||o.field||!o.record||o.index<0||o.end<0)return false
 if(o.index>=count12(o.record,o.l)*width12(o.l))return false
 if(!facilityDoors(o.record,'elevator',o.id,o.l,o.dir).includes(o.target))return false
 const span=o.record.spans?.[o.target]
 return !span||!o.floor||span.split('-').includes(o.floor)
}
// Looking back at an instruction must never undo a confirmed location.
function advanceLift(confirm){
 const last=liftReport
 if(currentModal!=='quickLift'||!last?.target)return
 const o=calcOrigin()
 if(!canFollowLift(o)||o.key!==last.key||o.target!==last.target||state.door!==last.confirmed){
  quickLift()
  return
 }
 const position=liftCue+(confirm?1:-1)
 if(confirm&&position>last.progress){
  if(!last.next)return
  state.door=last.next
  last.confirmed=state.door
  last.progress=position
  doorOffset=0
  render(true)
 }
 quickLift(position,last)
}
function changeLiftAvailability(restore){
 const o=calcOrigin()
 if(currentModal!=='quickLift'||o.key!==liftReport?.key)return
 if(restore)unavailableLiftDoors.delete(o.key)
 else{
  if(!canFollowLift(o)||liftReport.target!==o.target||state.door!==liftReport.confirmed)return
  // An active route may otherwise resume behind the warning after dismissal.
  if(state.guiding)endGuide()
  const blocked=unavailableLiftDoors.get(o.key)||new Set()
  blocked.add(o.target)
  unavailableLiftDoors.set(o.key,blocked)
  // Never infer that a visitor reached the out-of-service unit.
  state.door=liftReport.confirmed
  state.fieldTarget=null
 }
 stopVoice()
 doorOffset=0
 render(true)
 quickLift()
}
// Oblique door strip. Positions represent door order only, never a surveyed
// distance or a sideways turn to a lift. Mirror only with confirmed facing.
function quickDoorModel(canvas,start,here,end,facing){
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const step=Math.sign(end-start)||1,span=Math.abs(end-start)
 const index=Math.max(0,(here-start)*step)
 const first=Math.max(0,Math.min(index-1,span-4)),last=Math.min(span,first+4)
 const dx=Math.min(123,460/Math.max(1,last-first)),dir=facing*step||1
 const pos=i=>[(i-(last+first)/2)*dx*dir+320,130-(i-(last+first)/2)*dx*.22*dir]
 const shape=(p,color)=>{
  ctx.beginPath();for(const q of p)ctx.lineTo(...q)
  ctx.closePath();ctx.fillStyle=color;ctx.fill()
 }
 ctx.fillStyle='#eef0f3';ctx.fillRect(0,0,640,240)
 for(let i=first;i<=last;i++){
  const [x,y]=pos(i)
  const active=i===index,goal=i===span
  const shade=active?'#0958d7':goal?'#ffce49':'#fdfdff'
  shape([[x-51,y+9],[x+51,y-13],[x+81,y+48],[x-21,y+71]],'#b8bfc9')
  shape([[x-51,y],[x+51,y-22],[x+81,y+39],[x-21,y+62]],'#fff')
  shape([[x-50,y],[x-50,y-54],[x-39,y-61],[x-39,y-6]],'#969eab')
  shape([[x-39,y-6],[x-39,y-61],[x+48,y-80],[x+48,y-25]],shade)
  ctx.save();ctx.translate(x+4,y-31);ctx.transform(1,-.22,0,1,0,0)
  ctx.fillStyle=active?'white':'#162742';ctx.textAlign='center';ctx.font='bold 30px system-ui'
  ctx.fillText(doorLabel(start+i*step),0,0);ctx.restore()
 }
 ctx.lineCap='round';ctx.lineWidth=12;ctx.strokeStyle='#1467ff'
 ctx.beginPath()
 for(let i=index;i<=last;i++){const [x,y]=pos(i);ctx.lineTo(x+12,y+23)}
 ctx.stroke()
 for(const i of [index,span]){
  if(i>last)continue
  const [x,y]=pos(i)
  ctx.fillStyle=i===span?'#192d48':'#1764ff'
  ctx.beginPath();ctx.arc(x+12,y+23,19,0,Math.PI*2);ctx.fill()
  ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke()
  if(i===span){ctx.fillStyle='#ffdc58';ctx.font='bold 27px system-ui';ctx.textAlign='center';ctx.fillText('⇅',x+12,y+32)}
 }
}
function quickLift(position=0,history=null){
 const o=calcOrigin(),valid=canFollowLift(o)
 const start=history?.start??o.index
 const sign=Math.sign(o.end-start)
 const omitted=unavailableLiftDoors.get(o.key)
 const excluded=omitted?tr('이번 화면에서 제외','Excluded this session','今回の除外','本次排除')+' · '+[...omitted].join(', '):''
 const restore=omitted?bt('qrestore',tr('제외 취소','Undo exclusions','除外を解除','取消排除'),'qoption'):''
 const unavailable=tr('이용 불가 · 다른 엘리베이터 찾기','Out of service · Find another lift','利用不可・別のエレベーターを探す','无法使用 · 查找其他电梯')
 const caution=tr('다른 문까지 안내합니다. 별도 승강기인지, 운행 여부와 연결 층은 현장에서 확인하세요.','Guidance ends at another door. Verify the lift, service and floors there.','別のドアまで案内します。別の設備か、運転状況と停止階を確認。','仅引导至另一门号。请现场确认是否为另一部电梯、运行情况和停靠楼层。')
 const stopped=tr('안내 중지','Guidance stopped','案内を停止','已停止引导')
 const noLift=tr('같은 방면의 다른 엘리베이터 위치를 확인할 수 없어요. 역무원에게 이동 지원을 요청하세요.','No other verified lift location in this direction. Ask station staff for help.','同じ方面の別のエレベーターは未確認です。駅員にご相談ください。','未确认同方向有其他电梯。请联系站务员协助。')
 if(omitted&&!valid){
  liftReport={key:o.key}
  const read=[excluded,stopped,noLift].join('. ')
  show('quickLift',t('lift'),`<div class="qbox liftCues"><section role="alert"><small>${esc(excluded)}</small><h3>${stopped}</h3><p>${noLift}</p></section>${guideExtras(true,false)}${liftStatusLink()}
  ${bt('qread',icon('volume-2',20)+sayAgain(),'qoption')}${bt('qcorrect',fixName(),'qoption')}${restore}${bt('quick',t('prev'),'qoption')}</div>`)
  modal.querySelector('.liftCues').dataset.read=read
  announce(read)
  return
 }
 const checkpoints=[start]
 if(valid){
  const width=width12(o.l)
  for(let i=start;i!==o.end;i+=sign){
   const next=i+sign
   if(next===o.end||Math.floor(next/width)!==Math.floor(i/width))checkpoints.push(next)
  }
 }
 liftCue=Math.max(0,Math.min(position,checkpoints.length-1))
 const here=checkpoints[liftCue],next=checkpoints[liftCue+1],done=next===undefined
 const current=doorLabel(here),target=done?o.target:doorLabel(next)
 const relative=o.facing*sign
 const direction=relative===1?tr('오른쪽','right','右','右'):tr('왼쪽','left','左','左')
 const adjacent=doorLabel(here+sign)
 const move=relative?tr('스크린도어를 보고 '+direction+'으로 가세요.','Face the doors and walk '+direction+'.','ドアに向かって'+direction+'へ。','面向屏蔽门，向'+direction+'走。'):
 tr('바닥에 적힌 '+adjacent+' 쪽으로 가세요.','Follow the floor numbers toward '+adjacent+'.','足元の '+adjacent+' の方向へ。','朝地面编号 '+adjacent+' 的方向走。')
 const levels=o.floor&&o.hall&&o.knownHall&&o.hall===o.other&&o.hall!==o.floor&&state.tab!=='transfer'?o.floor+' → '+o.hall:''
 const title=valid?[o.floor,t('lift')+' · '+o.target].filter(Boolean).join('  /  '):tr('인접 문 미확인','Nearest door unknown','最寄りのドアは未確認','最近门号未确认')
 const action=done?tr('승강장 안쪽에서 엘리베이터 표지를 찾으세요.','Look for the elevator sign inside the platform.','ホーム内側のエレベーター表示を確認。','请查看站台内侧的电梯标志。'):move
 const label=tr(target+' 확인했어요','I see '+target,target+' を確認','已看到 '+target)
 const note=omitted?caution:tr('운행 여부와 연결 층은 현장에서 확인하세요.','Check service and floors on site.','停止階と運行状況は現地で確認。','请现场确认运行情况和停靠楼层。')
 const sequence=valid&&!done?stepWindow(here,next).join(' → '):''
 liftReport={key:o.key,start,confirmed:state.door,progress:history?.progress??0,next:done?null:target,target:valid?o.target:null}
 const review=liftCue<liftReport.progress
 const reviewing=tr('이전 단계 보기 · 마지막 확인 위치 ','Review · Last confirmed door ','前の手順・最終確認位置 ','回顾步骤 · 最后确认位置 ')+liftReport.confirmed
 const read=review?reviewing:valid?[omitted&&!position?excluded+'. '+caution:'',title,current,action,done&&!omitted?levels:done?'':tr('다음 확인 번호 ','Next marker ','次の番号 ','下一编号 ')+target,done?note:''].filter(Boolean).join('. '):doorSupport()
 const titleBar=esc(t('lift'))+' · '+esc(nm(S[state.id]))
 show('quickLift',titleBar,`<div class="qbox liftCues"><section role="status" aria-live="polite"><small>${esc(title)}${valid?' · '+(liftCue+1)+' / '+checkpoints.length:''}</small>
 <h3>${valid?esc(done?doorName(current):current+' → '+target):t('unconfirmed')}</h3>
 <p>${esc(review?reviewing:valid?action:doorSupport())}</p>
 ${omitted?'<small class="liftExcluded">'+esc(excluded)+'<br>'+esc(caution)+'</small>':''}
 ${valid&&o.facing?'<canvas aria-hidden="true" class="quickDoors" width="640" height="240" style="display:block;width:100%;border-radius:16px"></canvas><small>'+tr('문 번호 순서 예시 · 실측 아님','Door order · not to scale','ドア番号順・縮尺は概略','门号顺序示意')+'</small>':''}
 ${sequence?'<div class="doorTrail">'+esc(sequence)+'</div>':''}
 ${valid&&done&&!omitted?'<p>'+esc([levels,o.equipment?.[2]?unitName()+' '+o.equipment[2]:''].filter(Boolean).join(' · '))+'</p><small>'+note+'</small>':''}</section>
 ${valid&&!done?bt('qconfirm',icon(review?'chevron-right':'check',20)+esc(review?t('next'):label),'qaction'):''}
 <div class="qtools">${bt('qread',icon('volume-2',20)+sayAgain(),'qoption')}${bt('qcorrect',icon('locate-fixed',20)+fixName(),'qoption')}</div>
 ${guideExtras(true,valid&&!done)}${liftStatusLink()}
 ${valid&&!review?bt('qexclude',esc(o.target)+' · '+unavailable,'liftExclude'):''}${restore}
 ${liftCue?bt('qprevious',icon('chevron-left',18)+t('prev'),'qoption'):''}
 ${bt('equipment',t('lift')+' · '+tr('번호와 층','IDs and floors','番号・階','编号和楼层'),'qoption')}${bt('quick',tr('간편 안내','Quick guide','かんたん案内','简明指引'),'qoption')}</div>`)
 modal.querySelector('.liftCues').dataset.read=read
 const strip=modal.querySelector(".quickDoors")
 if(strip)quickDoorModel(strip,start,here,o.end,o.facing)
 announce(read)
}
function quickBegin(){
 quickIntent=''
 if(state.tab==='transfer'&&state.preferLine12===state.from){quickPick(true);return}
 simpleMode=true
 if(routeWarning()&&!seaAlt()){simpleMode=false;askGo();return}
 startIndoor()
}
function quickAfterDoor(){
 const pending=quickIntent
 quickIntent=''
 if(pending==='lift'){state.easy=true;state.preference='elevator';putLocal('easy',true);quickLift()}
 else if(pending==='start')quickBegin()
 else if(pending==='home')quickHome()
}
function quickAction(k,v,x){
 if(k==='qexclude'||k==='qrestore'){changeLiftAvailability(k==='qrestore');return}
 if(k==='qconfirm'||k==='qprevious'){advanceLift(k==='qconfirm');return}
 if(k==='qcorrect'){quickIntent='lift';doorEditor(false);return}
 if(k==='qskip'){quickIntent='';closeModal();quickBegin();return}
 if(k==='quick'){quickHome();return}
 if(k==='qexit'||k==='qtransfer'){quickPick(k==='qtransfer');return}
 if(k==='qdoor'||k==='qlift'){
  if(k==='qlift'){
   state.easy=true;state.preference='elevator';putLocal('easy',true)
   if(onPlatform()&&state.anchorKey===currentKey()&&state.door){quickLift();return}
  }
  quickIntent=k==='qlift'?'lift':'home';doorEditor(false);return
 }
 if(k==='qread'){announce(modal.querySelector('.liftCues').dataset.read,true);return}
 if(k==='qeasy'||k==='qvoice'){
  const key=k==='qeasy'?'easy':'voice'
  state[key]=!state[key];putLocal(key,state[key])
  if(key==='easy'){state.preference=state.easy?'elevator':'stair';state.altLift=false}
  if(key==='voice'){if(state.voice)announce(t('voice'),true);else stopVoice()}
  render();quickHome();return
 }
 if(k==='qmap'){simpleMode=false;render(true);return}
 if(k==='qsimple'){simpleMode=true;renderPanel();return}
 if(k==='qout'||k==='qline'){
  closeModal()
  if(k==='qout')setExit(v)
  else{
   endGuide()
   Object.assign(state,{dest:x,tab:'transfer',preferLine12:v,hub:null,goalHub:null,destinationPOI:null,returnExit:'',view:'indoor'})
   if(!leg12()){quickPick(true);return}
   render(true)
  }
  if(onPlatform()&&(!state.door||state.anchorKey!==currentKey())){
   quickIntent='start';doorEditor(false)
   $('.ded').insertAdjacentHTML('afterbegin',bt('qskip',tr('번호 모름 · 경로만 보기','Unknown door · Preview','番号不明・経路を見る','不知道编号 · 预览路线'),'qoption'))
  }else quickBegin()
 }
}
function tourButton(steps){
 const s=steps[state.step]
 if(!s||s.stage==='streetCheck'||s.stage==='liftStop'||s.stage==='unknown'||s.symbol==='flag'||s.symbol==='train-front'&&!s.anchor12)return ''
 return bt('tour3d',tr('연속 3D 경로','3D walkthrough','連続3D経路','连续三维路线'),'tourLaunch')
}
async function showTour(){
 const title=tr('연속 3D 경로','3D walkthrough','連続3D経路','连续三维路线')
 const labels=[tr('재생','Play','再生','播放'),tr('일시 정지','Pause','一時停止','暂停'),
  tr('서울교통공사 도면 기반 약도 · 실측 아님','Seoul Metro diagram · not to scale','ソウル交通公社の図面に基づく模式図','根据首尔交通公社图示绘制，非实测'),
  tr('단계 순서 예시 · 실제 방향과 거리는 현장에서 확인하세요','Step sequence only. Verify direction and distance on site.','順序の例。方向と距離は現地で確認。','步骤示意，方向和距离请现场确认。')]
 const steps=buildSteps(),step=state.step
 show('tour3d',title,'<div id="tour"><small></small><canvas width="960" height="600" style="width:100%;border-radius:16px" aria-hidden="true"></canvas><output aria-live="off"></output><div class="qtools"><button>'+labels[0]+'</button><input aria-label="'+title+'" type="range" min="0" step=".01"></div></div>')
 const host=modal.querySelector('#tour')
 try{
  const {leg,play}=await import('./tour.mjs')
  if(!host.isConnected||!modal.open)return
  const group=leg(steps,step)
  const ride=state.tab==='transfer'?rides()?.[steps[step].leg??0]:null
  for(const s of group){
   const cue=transferCue(steps,s.index)
   s.color=cue?.color||L[state.from]?.[2]
   if(s.simpleMark==='passage')s.title=walk12()+' · '+(cue?.direction||'')
  }
  play(host,group,{labels,id:ride?.from||state.id,from:state.from,to:ride?.l,local:nm(S[ride?.from||state.id]),lang:[1,0,2,3,4][lang],reduce:state.reduce,step})
 }catch(e){host.textContent=tr('3D를 불러오지 못했어요. 단계별 안내를 이용하세요.','3D unavailable. Use the steps.','3Dを開けません。手順をご確認ください。','无法显示三维路线，请使用分步指引。');console.warn(e)}
}
function quickGuide(){
 const steps=buildSteps(),s=steps[state.step]
 if(!s)return guidance()
 const leg=state.tab==='transfer'?rides()?.[s.leg||0]:null
 const l=leg?.l
 const cueInfo=transferCue(steps,state.step),color=lineShade(l)
 const sign=s.stage==='liftStop'?liftOptionsTitle():cueInfo?.alight?cueInfo.direction:l?[color,lineName(l),nm(S[leg.ids[1]])].filter(Boolean).join(' · '):exitName(state.exit)
 const floors=s.from&&s.to&&s.stage==='rise'&&!s.title.includes(s.to)?s.from+' → '+s.to:''
 const unconfirmed=!cueInfo?.alight&&onPlatform()&&(!state.door||state.anchorKey!==currentKey())
 const levels=[]
 for(const part of steps){
  if(part.stage==='platform'||part.stage==='rise'||part.stage==='junction'){
   const matches=(part.title||'').match(/\b(B[0-9]+|[0-9]+F)\b/g)||[]
   for(const level of matches)if(levels.at(-1)!==level)levels.push(level)
  }
 }
 const followLift=s.stage==='platform'&&!unconfirmed&&state.easy&&canFollowLift(calcOrigin())
 const cue=cueInfo?.alight?t('alight'):l?tr('환승 표지 확인','Check transfer signs','乗換案内を確認','确认换乘标志'):t('exits')
 return `<div class="quickGuide"><div class="qtools">${bt('stop',t('finish'))}${bt('qmap',t('mapmore')+' / 3D')}${bt('voice',icon(state.voice?'volume-2':'volume-x',22), '',t('voice'),'aria-pressed="'+state.voice+'"')}</div>
 <section role="status" aria-live="${state.voice?'off':'polite'}" aria-atomic="true">${unconfirmed?'<b>'+tr('출발 위치 미확인 · 예시','Preview · Start unconfirmed','出発位置未確認・例','起点未确认 · 预览')+'</b><br>':''}<small>${state.step+1} / ${steps.length} · ${cue}</small>
 <strong class="qsign" style="border-color:${l?L[l][2]:'#edb400'}">${esc(sign)}</strong>
 ${!cueInfo?.alight&&levels.length>1?'<div class="qlevels">'+levels.join(' → ')+'</div>':''}
 <h2>${esc(cueInfo?.title||s.title)}</h2>${floors?'<strong>'+esc(floors)+'</strong>':''}<p>${esc(cueInfo?.alight?s.body:cueInfo?.body||s.body)}</p>
 ${tourButton(steps)}${directionCheck(s)}${followLift?bt('qlift',icon('lift',20)+tr('문 번호를 하나씩 확인하며 이동','Check door numbers along the way','ドア番号を順に確認','逐步核对车门编号'),'qaction'):''}</section>
 <div>${guideExtras()}<div class="qtools">${bt('replay',icon('volume-2',18)+sayAgain())}${bt('equipment',t('lift'))}${bt('reanchor',fixName())}</div></div>
 <div class="qactions">${bt('back',t('prev'),'qoption','',!state.step?'disabled':'')}${bt('next',s.stage==='streetCheck'?streetCheckTitle():s.stage==='liftStop'?liftOptionsTitle():state.step+1===steps.length?t('finish'):t('next'),'qaction')}</div></div>`
}

document.addEventListener('michiNarration',e=>{
 state.voice=e.detail
 if(state.guiding)renderPanel()
 if(currentModal==='quick')quickHome()
})
function renderHead(){
 document.documentElement.lang=locales[lang];document.documentElement.classList.toggle('night',state.night);document.documentElement.classList.toggle('still',state.reduce);
 document.title='Michi · '+nm(S[state.id],true)+' · '+t(state.tab);
 $('#head').innerHTML=`<button class="brand" data-act="home" aria-label="Michi"><img src="michi.svg" alt=""><b>Michi</b></button>
 <div class="headfind">${bt('search',icon('search',21)+`<span>${t('search')}</span><kbd>/</kbd>`,'finder',t('search'))}
 ${bt('loc',icon('locate-fixed',20)+`<span>${t('loc')}</span>`,'near',t('gps'))}</div>
 <div class="headmenu">${ib('saved','bookmark',t('saved'),'savedlink')}<i></i>
 ${bt('language',icon('globe',20)+`<span>${langNames[lang]}</span><strong>${["KO","EN","JA","简","繁"][lang]}</strong>`+icon('chevron-down',15),'langbtn',langNames[lang])}
 ${ib('settings','settings',t('settings'),'settingslink')}</div>`
}
function hint(msg,num=2){
 return `<div class="hint"><img src="shiba${num}.webp" alt=""><span>${msg}</span></div>`
}
function chooseRow(start,value,detail='',ico='',act=''){
 const key=start?'from':'to';
 return bt(act||key,`<i class="routepoint ${key}">${start?'':icon('map-pin',19,true)}</i><span class="fieldlabel">${t(key)}</span>
 <div class="val">${ico}<div><strong>${value}</strong>${detail?`<small>${detail}</small>`:''}</div></div>${icon('chevron-down',17)}`,'field '+key,t(start?'start':'end'))
}
function formRows(){
 const a=S[state.id],src=state.from,T=state.tab==='transfer',dest=S[state.dest],y=a.id===Y;
 const titleFrom=onPlatform()&&lang===1&&/^[1-9]$/.test(src)?lineName(src):onPlatform()?(lang===0&&/^\d$/.test(src)?'호선 '+t('platform'):srcText(a,src)):srcText(a,src);
 const target12=building(),targetRail=T&&state.goalHub&&allLinks(state.dest).find(x=>x[0]===state.goalHub[1]);
 const titleTo=target12?esc(place12(target12)):seaAlt()?streetLift():T?esc(nm(dest,true)):state.exit?exitName(state.exit):t('pickExit');
 const toinfo=target12?lane12(target12):targetRail?place12(targetRail):T?poiLabel(state.destinationPOI):poiLabel(state.poi);
 return `<div class="fields">
 ${chooseRow(true,esc(titleFrom)+(floor12(state.id,src)?`<em>${floor12(state.id,src)}</em>`:''),'',onPlatform()&&lang===0&&/^\d$/.test(src)?badge(src):'')}
 ${chooseRow(false,titleTo,toinfo?esc(toinfo):'',!T&&!building()&&state.exit&&!seaAlt()?exLabel(state.exit):'',T?'dest':'to')}
 </div>`
}
function guideHint(){
 if(building())return hint('<b>'+esc(special12(building())+' · '+lane12(building()))+'</b><br>'+onSite12(),2);
 if(routeWarning())return routeWarning();
 const a=S[state.id],n=state.exit,p=underground(a,originExit(),n);
 if(!n&&allLinks(a.id).some(x=>x[6]==='liftExit'))return hint(tr('출구를 선택해 승강기 번호와 표지로 길을 찾으세요.','Choose an exit to follow lift IDs and signs.','出口を選び、エレベーター番号と表示を確認してください。','选择出口，按电梯编号和标志前行。'));
 if(!n)return hint(t('noexit'),3);
 if(originExit())return hint(p?`<b>≈ ${Math.round(p.reduce((v,x)=>v+x.len,0))} m</b> · ${t('approx')}`:t('only'),3);
 if(state.easy&&buildSteps().at(-1)?.stage==='liftStop')return hint(bt('streetHelp',liftOptionsTitle(),'linktext')+'<br>'+streetWarning(),3);
 if(state.easy&&a.lift.includes(n)){
  if(a.id===Y&&n==='6')return hint(t('hint'));
  return hint(`<b>${exitName(n)}</b> · ${t('nearLift')}<br>${t('checkLift')}`)
 }
 if(state.easy&&!a.lift.includes(n)&&Object.values(a.nearLift||{}).some(v=>v[0]===n)){
  const [i,v]=Object.entries(a.nearLift).find(([,v])=>v[0]===n);
  return hint(bt('point:'+i,icon('lift',17)+t('lift')+' · '+t('away')+' ≈ '+v[1]+' m','linktext')+'<br>'+t('checkLift'),3)
 }
 if(state.easy&&!a.lift.includes(n))return hint(t('avoid')+(a.lift.length?`<div class="choices">${a.lift.filter(i=>'e:'+i!==state.from).map(i=>bt('exit:'+i,icon('lift',15)+exitName(i),'linkpill')).join('')}</div>`:`<br>${bt('fac:lift',t('lift')+' '+t('open')+icon('chevron-right',14),'linktext')}`),3);
 if(a.id===Y)return hint((onPlatform()?floorOf(state.from)+' → B1 · ':'')+exitName(n)+'<br>'+t('notice'));
 return hint(t('only')+'<br>'+t('notice'),3)
}
function directionCheck(s){
 if(state.tab!=='transfer'||s.anchor12||!(s.symbol==='train-front'||s.simpleMark==='platform'))return ''
 return bt('verify:'+(s.leg??0),icon('circle-check',18)+verifyTitle(),'directionCheck')
}
const verifyTitle=()=>tr('탑승 방향 확인','Check direction','方向を確認','核对方向');
function verifyRide(idx,choice=null){
 const leg=rides()?.[idx];if(!leg)return;
 const options=[...(neighbours[leg.from]?.[leg.l]||[])];
 const right=leg.ids[1],good=choice===right;
 const headline=tr('승강장 표지판에 적힌 다음 역을 선택하세요.','Select the next station shown on the platform sign.','ホームの表示にある次の駅を選んでください。','请选择站台指示牌上的下一站。');
 const response=good?tr('다음 역이 맞아요.','Next station matches.','次の駅が一致します。','下一站相符。'):tr('다른 방향이에요.','Different direction.','別の方向です。','方向不符。');
 show('verify',verifyTitle(),`<div class="checkfrom">${badge(leg.l)} ${esc(nm(S[leg.from]))} → ${esc(nm(S[leg.to]))}</div><p class="explain">${headline}</p>
 ${options.map(id=>bt('compare:'+idx+':'+id,`<span class="grow">${esc(nm(S[id]))}<small>${esc(subName(S[id]))}</small></span>${choice===id?icon(good?'check':'x'):icon('chevron-right',16)}`,'rowopt verifyopt '+(choice===id?good?'yes':'no':''))).join('')}
 ${choice?`<div class="verifyAnswer" role="status" tabindex="-1"><strong>${response}</strong><br>${esc(lineName(leg.l))} · ${t('nextstop')} · ${esc(nm(S[right]))}<br>${esc(branchCheck(leg)||t('short'))}</div>`:''}
 ${choice&&!good?opt("rerail:"+choice+":"+leg.l,"route",tr("이 역에 내렸어요 · 다시 찾기","I got off here · Reroute","この駅で降りたので再検索","已在此站下车，重新规划"),nm(S[choice])):""}
 <p class="micro">${t('notime')} · ${t('notice')}</p>`)
 const feedback=modal.querySelector('.verifyAnswer')
 if(feedback){
  feedback.focus()
  if(state.voice)announce(feedback.innerText,true)
 }
}
function journey(){
 const legs=rides();if(!legs?.length)return hint(t('routeFail'),3);
 return optionSeoul12(legs[0])+`<div class="legs">${legs.map((r,i)=>`<button class="ride" data-act="ride:${i}"><span class="railname">${badge(r.l)}${(i||onPlatform()&&state.from!==r.l)?t('change'):t('board')}</span><span class="rideinfo">
 <b>${t('nextstop')} <span>${esc(nm(S[r.ids[1]]))}</span></b><small>${esc(nm(S[r.from]))} → ${esc(nm(S[r.to]))} · ${r.count}${t('stops')}</small>${branchCheck(r)?`<small>${branchCheck(r)}</small>`:''}</span>${icon('chevron-right',17)}</button>`).join('')}</div><div class="verifyline">${bt('verify:0',icon('circle-check',17)+verifyTitle(),'linktext')}</div><p class="micro">${t('short')}</p>`
}
function facilityPanel(){
 const a=S[state.id],f=(k,ic,data)=>bt('fac:'+k,`<i>${icon(ic,24)}</i><span class="grow"><strong>${t(k)}</strong><small>${data||tr('위치 미확인','Location unknown','位置未確認','位置待确认')}</small></span>${icon('chevron-right',18)}`,'facility');
 const detail=k=>a.fac.filter(i=>i[1]===k).map(i=>lineName(i[0])+(i[3]?' · '+t(i[3]==='내부'?'inside':'outside'):'')).join(' / ');
 return `<div class="faclist">${f('lift','lift',a.lift.map(exitName).join(', ')||(a.elev?.length?tr('지도에 표시된 위치','Shown on map','地図に表示','地图标注')+' '+a.elev.length:a.lift9?'9 · '+t('open'):''))}${f('wc','wc',detail('toilet'))}${f('locker','archive',detail('locker'))}</div>${hint(t('checkLift'),3)}${a.imgs.length?bt('view:original',icon('map')+t('mapmore'),'primary'):bt('view:2d',icon('map')+t('viewExit'),'primary')}`
}
function guidance(){
 const items=buildSteps(),s=items[state.step],last=state.step===items.length-1;
 if(!s){state.guiding=false;return ''}
 const r=state.tab==='transfer',cue=transferCue(items,state.step);
 return `<div class="guide ${s.stage==='liftStop'?'streetPause':''}"><div class="guidehead">${ib('stop','x',t('finish'))}<button class="overview" data-act="expandroute">${state.preview?tr("경로 미리보기","Route preview","経路プレビュー","路线预览"):t("step")} ${icon("chevron-down",15)}</button>${bt("reanchor",icon("locate-fixed",16)+"<span>"+fixName()+"</span>","fixnow",fixName())}<small>${state.step+1} / ${items.length}</small>${ib('voice',state.voice?'volume-2':'volume-x',t('voice'),state.voice?'on':'')}</div>
 <div class="steps">${items.map((_,i)=>`<i class="${i<=state.step?'done':''}"></i>`).join('')}</div>
 <div class="steptext" aria-live="${state.voice?'off':'polite'}" aria-atomic="true"><i ${cue?'style="background:'+cue.color+';color:white"':''}>${icon(s.symbol,29)}</i><div><h2>${esc(cue?.title||s.title)}</h2><p>${esc(cue?.body||s.body)}</p></div></div>
 ${directionCheck(s)}
 ${s.card?`<div class="tapdemo" aria-label="${t('demo')}"><div class="reader">${icon('nfc',34)}<i></i></div><div class="tmoney"><b>T</b>money${icon('nfc',15)}</div><span>${icon('check',21)}</span><small>${t('demo')}</small></div>`:''}
 ${s.stage==='unknown'?bt('readSign',icon('signpost',17)+signPrompt(),'verifybar confirmsign'):''}
 ${!cue?.alight&&onPlatform()&&state.view==='indoor'?bt('equipment',icon('lift',17)+tr('시설 위치와 승강기 번호','Equipment IDs','機器番号','设备号'),'verifybar'):''}
 ${state.voice?bt('replay',icon('volume-2',16)+sayAgain(),'verifybar'):''}
 ${state.view==='indoor'?'':tourButton(items)}${bt('qsimple',tr('글로 보기','Text directions','文字案内','文字指引'),'verifybar')}
 ${s.record12?'<p class="micro">'+tr('국토교통부 환승 경로 · 현장 표지 우선','MOLIT route · check local signs','国土交通部経路・現地表示優先','国土交通部路线 · 以现场为准')+'</p>':''}${hint(t('confirm'),last?0:2)}
 ${lang?bt('help',icon('user-round',16)+helpTitle(),'helpbtn'):''}
 ${guideExtras()}<div class="stepbuttons">${bt('back',icon('chevron-left',18)+t('prev'),'backbtn','',!state.step?'disabled':'')}${bt('next',s.stage==='streetCheck'?streetCheckTitle():s.stage==='liftStop'?liftOptionsTitle():(last?r?t('arrive'):t('finish'):t('next'))+icon(last?'check':'chevron-right',20),'primary')}</div></div>`
}
function compactPlan(a,transfer){
 const start=onPlatform()?[lineName(state.from),state.anchorKey===currentKey()?state.door:''].filter(Boolean).join(' · '):srcText(a,state.from)
 const target=transfer?nm(S[state.dest],true):building()?place12(building()):seaAlt()?streetLift():state.exit?exitName(state.exit):t('pickExit')
 const pick=transfer?'dest':'to'
 const ready=transfer?!!rides()?.length:!!(state.exit||building())
 const item=(act,key,value)=>bt(act,'<small>'+t(key)+'</small><b>'+esc(value)+'</b>'+icon('chevron-down',17),'planField')
 return `<div class="compactPlan"><div class="planTop"><b>${esc(nm(a,true))}</b>${bt('expand',t('open')+icon('chevron-up',17),'planDetails','','aria-expanded="false"')}</div>
 ${item(onPlatform()?'door':'from','from',start)}${item(pick,'to',target)}
 <div class="planActions">${bt('quick',icon('route',20)+tr('간편 안내','Quick guide','かんたん案内','简明指引'),'planQuick')}${bt(ready?'go':pick,icon('navigation',19,true)+t(ready?'go':transfer?'dest':'pickExit'),'primary')}</div></div>`
}
function renderPanel(){
 const look=document.documentElement.dataset.look||'glass'
 const modern=['glass','wallet','drive'].includes(look)
 const compact=modern&&!state.guiding&&!state.expanded&&state.tab!=='fac'
 document.body.classList.toggle('compactMap',compact)
 if(modern)document.body.dataset.planLook=look
 document.body.classList.toggle('simpleGuide',!!(state.guiding&&simpleMode))
 if(state.guiding&&simpleMode){
  $('#panel').innerHTML=quickGuide()
  const guide=$('.quickGuide')
  if(guide)focusCue(guide)
  return
 }
 const a=S[state.id],saved=state.saved.includes(a.id),T=state.tab==='transfer',f=state.tab==='fac';
 const tabs=[['exits','exit'],['transfer','arrow-right-left'],['fac','layout-grid']];
 const panel=$('#panel');panel.classList.toggle('travel',T&&!state.guiding);
 panel.innerHTML=compact?compactPlan(a,T):`<button class="handle"  data-act="expand" aria-label="${t(state.expanded?'less':'more')}"><i></i></button>`+(state.guiding?guidance():`
 <div class="stationhead"><div class="identity"><div class="stationname"><h1>${esc(nm(a,true))}</h1>${bt('star',icon('star',22,saved),'star '+(saved?'gold':''),t(saved?'unsave':'save'))}</div><small>${esc(subName(a))}</small></div><div class="badges">${badges(a)}</div></div>
 <div class="shortcuts">${bt('quick',tr('간편 안내','Quick guide','かんたん案内','简明指引'),'quickOpen')}${bt("reanchor",icon("locate-fixed",16)+fixName(),"fixnow")}${bt("ground",icon("eye",16)+(state.streetOnly?indoorName():previewName()),"fixnow")}</div>
 <nav class="tabs">${tabs.map(([key,ic])=>bt('tab:'+key,icon(ic,18)+t(key),state.tab===key?'selected':'',t(key),`aria-pressed="${state.tab===key}"`)).join('')}</nav>
 <div class="panelbody">${f?opt('ref12','map',hubsTitle())+facilityPanel()+nearbyRows12():(T&&onPlatform()&&records12().length?bt('chooseTour',icon('arrow-right-left',16)+tourLabel12(),'verifybar'):T?'':shortcuts12())+formRows()+(onPlatform()?stationCard():'')+statusToggle('easy','priority','lift')+(T?journey():guideHint())+
 (state.poi&&!T?external(state.poi[5],poiLabel(state.poi)):'')}</div>
 ${f?'':`<div class="panelbottom">${T&&!rides()?.length?bt('dest',icon('search')+t('dest'),'primary'):!T&&!state.exit&&!building()&&allLinks(a.id).some(q=>q[6]==='liftExit')?bt('links',icon('exit')+t('pickExit'),'primary'):!T&&!state.exit&&!building()?bt(a.imgs.length?'view:original':'tab:transfer',icon('map')+t(a.imgs.length?'mapmore':'transfer'),'primary'):bt('go',icon('navigation',21,true)+t('go'),'primary')}</div>`}`);
 if(modern&&state.expanded&&!state.guiding)panel.insertAdjacentHTML('afterbegin',bt('compactBack',icon('chevron-down',17)+t('less'),'compactBack'))
 document.body.classList.toggle('hub12',!T&&!f&&!!(GTX12[state.id]||allLinks(state.id).length));document.body.classList.toggle('expanded',state.expanded);document.body.classList.toggle('travel-mode',T&&!state.guiding);
 document.body.classList.toggle('guiding',state.guiding);
 document.body.classList.toggle('full',state.full);
}
const getViews=()=>['indoor',...(state.tab==='transfer'?['lineMap']:[]),'3d','2d',...(S[state.id].imgs.length?['original']:[])];
function renderMap(reset=false){
 const a=S[state.id],views=getViews();if(!views.includes(state.view))state.view=views[0];
 const mode=state.view,orig=mode==='original',flat=mode==='2d',rail=mode==='lineMap';
 let name=k=>k==='indoor'?(state.streetOnly||!building()&&state.guiding&&state.tab==='exits'&&buildSteps()[state.step]?.stage==='finish'?streetTitle():indoorName()):t(k==='2d'&&!a.walk.length&&!Object.keys(a.ex).length?'station':k);
 $('#map').classList.toggle('multi',orig&&a.imgs.length>1);
 $('#map').classList.toggle('trainmode',rail);
 const imgs=orig&&a.imgs.length>1?`<div class="imgpick">${a.imgs.map(([l],i)=>bt('image:'+i,l==='photo'?t('photo'):lineName(l),state.img===i?'active':'')).join('')}</div>`:'';
 $('#maptop').innerHTML=`<div class="segments">${views.map(k=>bt('view:'+k,icon(({indoor:'eye',original:'map',lineMap:'route','2d':'map-pinned','3d':'box'})[k],17)+name(k),k===mode?'active':'',name(k),`aria-pressed="${mode===k}"`)).join('')}</div>`+imgs;
 $('#tools').innerHTML=ib('full',state.full?'minimize':'maximize',t(state.full?'small':'full'))+`<div>${ib('plus','plus',t('zoomIn'),'',23)}${ib('minus','minus',t('zoomOut'),'',23)}</div>`+ib('reset','scan-line',t('reset'));
 if(document.body.classList.contains('compactMap')&&!state.full){
  const switcher=$('#maptop .segments .active')
  if(switcher){
   switcher.dataset.act='expand'
   switcher.setAttribute('aria-label',name(mode)+' · '+t('more'))
   switcher.removeAttribute('aria-pressed')
   switcher.insertAdjacentHTML('beforeend',icon('chevron-down',15))
  }
 }
 const inside=mode==='indoor';document.body.classList.toggle('inmodel',inside);
 $('#indoor').hidden=!inside;scene.hidden=inside;
 if(inside){
  for(const k of ['#legend','#floors','#mapnote'])$(k).innerHTML='';
  graphic=null;mapSignature='';outsize=1;indoorView();return
 }
 suspendRide();space=null;$('#indoorUI').innerHTML='';
 const mg=flat?originExit()&&underground(a,originExit(),state.exit)?'approx':'notwalk':rail?'notime':orig?'old':'simple';
 $('#floors').innerHTML=(!state.full&&!state.guiding&&state.tab==='exits'&&smallScreen())?bt('tip','<img src="shiba2.webp" alt="">','dogtip',t('open')):'';
 $('#mapnote').innerHTML=bt('sources',icon('info',15)+`<span>${t(mg)}</span><b>${t('src')}</b>`,'source',t('src'));
 $('#legend').innerHTML=orig||rail?'':`<div class="legend">${(flat?[...(a.walk.length?['walk']:[]),...(Object.keys(a.ex).length?['exit']:[]),...(a.elev?.length||a.lift.length?['lift']:[])]:['route','exit','lift','gate','wc']).map(k=>`<span><i class="key${k}">${k==='route'||k==='walk'?'':icon(k,15)}</i>${t(k)}</span>`).join('')}</div>`;
 const sig=[a.id,mode,state.img].join('-');
 if(sig!==mapSignature||reset)position={scale:1,x:0,y:0};mapSignature=sig;
 if(orig){
  const [line,file]=a.imgs[state.img];paper.innerHTML='';const img=document.createElement('img');
  img.alt=nm(a,true)+' '+(line==='photo'?t('photo'):lineName(line));img.draggable=false;graphic=null;
  img.onload=()=>{if(paper.contains(img)){graphic={w:img.naturalWidth,h:img.naturalHeight};fit();focusPlan(line,img)}};
  img.onerror=()=>{if(paper.contains(img))paper.innerHTML=`<div class="imgerror">${t('unconfirmed')}${external('https://www.seoulmetro.co.kr/kr/cyberStation.do',t('city'))}</div>`};
  paper.append(img);img.src='maps/'+file
 }else{
  graphic=rail?trainMap():flat?geographic(a):a.id===Y?yeonPlan():networkPlan(a);paper.innerHTML=graphic.html;fit()
 }
}
function render(reset=false){
 if(document.getElementById("launch"))return;
 renderHead();renderPanel();renderMap(reset);locationChip();$('#map').setAttribute('aria-label',t('station'));scene.setAttribute('aria-label',t('2d'))
}
let baseScale=1;
function fit(){
 if(!graphic)return;
 const {w,h}=graphic,area=scene.getBoundingClientRect();
 const pad=smallScreen()?3:16;
 baseScale=Math.min((area.width-pad)/w,(area.height-pad)/h);
 if(!Number.isFinite(baseScale)||baseScale<=0)return;
 const z=baseScale*position.scale;
 const mx=area.width/2+w*z*.39,my=area.height/2+h*z*.39;
 position.x=Math.min(mx,Math.max(-mx,position.x));position.y=Math.min(my,Math.max(-my,position.y));
 paper.style.width=w+'px';paper.style.height=h+'px';
 paper.style.transform=`translate(calc(-50% + ${position.x}px),calc(-50% + ${position.y}px)) scale(${z})`
}
function zoom(ratio,dx=0,dy=0){
 const next=Math.min(12,Math.max(.65,position.scale*ratio)),k=next/position.scale;
 position={scale:next,x:dx-(dx-position.x)*k,y:dy-(dy-position.y)*k};fit()
}
function focusPoint(key,z=1.7){
 const p=graphic?.focus?.[key];if(!p)return;
 position={scale:z,x:(graphic.w/2-p[0])*baseScale*z,y:(graphic.h/2-p[1])*baseScale*z};fit()
}
new ResizeObserver(fit).observe(scene);
let fingers=new Map(),gap=0,blockClick=false,lastXY;
const distanceBetween=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
scene.onwheel=e=>{e.preventDefault();const b=scene.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0017),e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)};
scene.onpointerdown=e=>{
 if(e.button!==0)return;blockClick=false;
 const v={x:e.clientX,y:e.clientY};fingers.set(e.pointerId,v);lastXY=v;
 if(fingers.size===2)gap=distanceBetween()
};
scene.onpointermove=e=>{
 const old=fingers.get(e.pointerId);if(!old)return;
 if(!blockClick&&Math.hypot(e.clientX-lastXY.x,e.clientY-lastXY.y)<4)return;
 blockClick=true;scene.setPointerCapture(e.pointerId);
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(fingers.size===2){
  const points=[...fingers.values()],ng=distanceBetween(),area=scene.getBoundingClientRect();
  if(gap>0)zoom(ng/gap,(points[0].x+points[1].x-area.width)/2-area.left,(points[0].y+points[1].y-area.height)/2-area.top);
  gap=ng
 }else{position.x+=e.clientX-old.x;position.y+=e.clientY-old.y;fit()}
};
window.addEventListener('pointerup',e=>fingers.delete(e.pointerId));window.addEventListener('pointercancel',e=>fingers.delete(e.pointerId));
scene.addEventListener('click',e=>{if(blockClick){e.stopPropagation();blockClick=false}},true);
scene.ondblclick=e=>{if(!e.target.closest('[data-act]'))zoom(position.scale>1.6?1/position.scale:1.9)};
// Modal contents and station panels are replaced on each choice. Keep a
// logical return target even when the original control no longer exists.
let dialogOrigin=''
function focusCue(root){
 const section=root.querySelector('section')
 const heading=section?.querySelector('h2,h3')
 if(!heading)return
 const prefix=root.classList.contains('liftCues')?'liftNote':'routeNote'
 const ids=[...section.children].filter(node=>node!==heading&&node.tagName!=='BUTTON')
  .map((node,i)=>node.id=prefix+i)
 heading.id=prefix+'Title'
 section.tabIndex=-1
 section.setAttribute('aria-labelledby',heading.id)
 section.setAttribute('aria-describedby',ids.join(' '))
 if(!modal.open||modal.contains(root))section.focus({preventScroll:true})
}
function restoreAction(root,action){
 if(!action)return false
 const el=[...root.querySelectorAll('[data-act]')].find(b=>b.dataset.act===action&&!b.disabled&&b.getClientRects().length)
 el?.focus()
 return !!el
}
function show(id,title,body,extra=''){
 if(!modal.open)dialogOrigin=document.activeElement?.closest?.('[data-act]')?.dataset.act||''

 if(currentModal==='quickLift'&&id!=='quickLift')stopVoice();
 if(currentModal==='scan12'&&id!=='scan12')stopScan12();
 if(currentModal==='loc'&&id!=='loc'&&!following)stopGPS();
 currentModal=id;modal.className=extra;
 modal.innerHTML=`<div class="modalhead"><h2 id="modalTitle">${title}</h2>${ib('close','x',t('close'))}</div><div class="modalbody">${body}</div>`;
 if(!modal.open)modal.showModal()
 if(id==='quickLift')focusCue(modal.querySelector('.liftCues'))
 else if(['quick','quickPick','door','equipment','reanchor'].includes(id)){
  const title=modal.querySelector('#modalTitle')
  title.tabIndex=-1
  title.focus({preventScroll:true})
 }
 if(id==='door'){
  modal.querySelector('#dinput').setAttribute('aria-describedby','doorFormat dsummary')
  modal.querySelector('#dsummary').setAttribute('aria-atomic','true')
  for(const [i,row] of modal.querySelectorAll('.dopts').entries()){
   const label=row.previousElementSibling
   if(label?.tagName==='B'){
    label.id='doorChoice'+i
    row.setAttribute('role','group')
    row.setAttribute('aria-labelledby',label.id)
   }
  }
 }
}
function closeModal(){if(currentModal==='quickLift')stopVoice();if(currentModal==='door'&&!applyingQuick)quickIntent='';if(currentModal==='metro12')clearLive12();if(currentModal==='scan12')stopScan12();if(currentModal==='loc'&&!following){stopGPS();state.gps=null}currentModal='';modal.close()
 const origin=dialogOrigin
 dialogOrigin=''
 requestAnimationFrame(()=>{
  if(modal.open||document.activeElement!==document.body&&!modal.contains(document.activeElement))return
  if(!restoreAction(document.querySelector('main'),origin)){
   const guide=$('.quickGuide')
   if(guide)focusCue(guide)
   else $('#panel [data-act="quick"]')?.focus()
  }
 })
}
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientY>r.bottom||e.clientX>r.right)closeModal()}});
const stationRow=(a,poi=-1,after='')=>{
 const p=a.pois[poi];
 return bt('select:'+a.id+':'+poi,`<i class="opticon">${icon(p?'landmark':'train-front',20)}</i><span class="grow"><b>${esc(p?poiLabel(p):nm(a,true))}</b>
 <small>${esc(p?nm(a,true)+' · '+exitName(p[0]):subName(a))}${after?' · '+esc(after):''}</small></span><span class="badges">${badges(a)}</span>`,'rowopt stationrow')
}
const normalize=s=>String(s).toLowerCase().normalize('NFKC').replace(/[ .()\-\u00b7’'·]/g,'').replace(/(station|역|駅|站)$/,'');
const catalog=all.flatMap(a=>[{a,i:-1,v:[a.n,a.en,...a.alias,a.zh||"",toHant(a.zh||"")].map(normalize)},...a.pois.map((p,i)=>({a,i,v:[...p.slice(1,5),toHant(p[4])].map(normalize)}))]);
function search(kind='station'){
 searchKind=kind;searchFilter='all';searchVal='';
 show('search',kind==='relocate'?fixName():t(kind==='dest'?'dest':'search'),`<div class="searchbox">${icon('search',21)}<input id="searchInput" type="search" placeholder="${t('search')}" autocomplete="off" enterkeyhint="search"></div>
 <div id="filters"></div><div id="results"></div>`,'searchmodal');
 const input=$('#searchInput');input.oninput=()=>{searchVal=input.value;results()};input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#results [data-act]')?.click()};
 results();input.focus()
}
function results(){
 const q=normalize(searchVal),f=searchFilter,el=$('#results');
 $('#filters').innerHTML=['all','poi','saved'].map(k=>bt('filter:'+k,t(k),f===k?'chosen':'')).join('');
 let r='';
 if(!q&&f==='all'){
  const ids=state.recent.filter(x=>S[x]).slice(0,4);
  const rows=list=>list.map(id=>stationRow(S[id])).join('');
  if(searchKind!=='dest')r+=opt('loc','locate-fixed',t('gps'));
  if(ids.length)r+=`<h4>${t('recent')}</h4>`+rows(ids);
  r+=`<h4>${t('popular')}</h4>`+rows([Y,'0150','0424','0239','0317','0222','0205','4213','2513','0216','0211','2534'])
 }else{
  const score=x=>x.v.reduce((m,s)=>!s?m:Math.min(m,s===q?0:s.startsWith(q)?1:s.includes(q)?2:10),10);
  const ranked=catalog.filter(x=>f==='all'||(f==='poi'?x.i!==-1:x.i===-1&&state.saved.includes(x.a.id))).map(x=>[score(x),x]).filter(r=>r[0]<10).sort((a,b)=>a[0]-b[0]||a[1].i-b[1].i||a[1].a.n.localeCompare(b[1].a.n,'ko'));
  r=ranked.slice(0,90).map(([,x])=>stationRow(x.a,x.i)).join('')||hint(t(f==='saved'&&!state.saved.length?'nosave':'none'),3);
 }
 const more=search12(q,f);
 if($('#launch')&&catalog.some(x=>x.i===-1&&x.v.includes(q))){el.innerHTML=r.replace(/<\/button>/,m=>m+more);el.scrollTop=0;return}
 el.innerHTML=more+(more&&r.indexOf('stationrow')<0?'':r);el.scrollTop=0
}
function openPosition(dest){
 const a=S[state.id],ex=exitsOf(a),current=dest?state.exit:state.from;
 const check=k=>k===current?icon('check',19):'';
 let r=dest?linksUI():'';
 if(!dest){
  r+=opt('door','locate-fixed',tr('승강장 문 번호로 설정','Set platform door','乗車位置を入力','输入站台门号'));
  r+=a.l.map(k=>opt('fromset:'+k,'train-front',badge(k)+' '+(lang===0&&/^\d$/.test(k)?'호선 '+t('platform'):srcText(a,k)),[floor12(a.id,k),check(k)].join(' '),false)).join('')+
  opt('fromset:hall','gate',t('hall'),(a.id===Y?'B1 ':'')+check('hall'),false)
 }else if(a.pois.length){
  r+=a.pois.map((poi,i)=>opt('herepoi:'+i,'landmark',esc(poiLabel(poi)),exitName(poi[0]))).join('')
 }
 r+=`<h4>${t('exit')}</h4><div class="exitgrid">${ex.filter(n=>dest?'e:'+n!==state.from:n!==state.exit||state.tab==='transfer').map(n=>bt((dest?'exit:':'fromset:e:')+n,exLabel(n)+exitName(n)+(a.lift.includes(n)?icon('lift',19):''),current===(dest?n:'e:'+n)?'picked':'')).join('')}</div>`;
 if(!ex.length)r+=hint(t('noexit'),3);
 if(dest&&a.ex[state.exit])r+=external('https://www.google.com/maps/search/?api=1&query='+a.ex[state.exit].join(','),exitName(state.exit)+' · Google Maps');
 if(a.lift.length)r+=`<p class="micro">${icon('lift',17)}${t('nearLift')} · ${t('checkLift')}</p>`;
 show('position',t(dest?'pickExit':'start'),r)
}
function liftSummary(a,p,i){
 const info=a.nearLift?.[i];
 return `${t('lift')} ${i+1}<small>${info?exitName(info[0])+' · '+t('away')+' ≈ '+info[1]+' m':p[0].toFixed(5)+' · '+p[1].toFixed(5)}</small>`
}
const helpTitle=()=>tr('역무원에게 보여주기','Show to station staff','駅員に見せる','出示给车站工作人员');
function showHelp(){
 const a=S[state.id],r=state.tab==='transfer',d=r?S[state.dest]:a;
 const current=nmKo(a)+(state.guiding&&state.step>0?'':' · '+(originExit()?originExit()+'번 출구':onPlatform()?L[state.from][0]+' 승강장':'대합실'));
 const place=building()?building()[2]:r?nmKo(d)+(state.destinationPOI?' '+state.destinationPOI[0]+'번 출구':''):state.exit?state.exit+'번 출구':nmKo(a)+' 대합실';
 const ask=r?'어느 방향으로 가는 열차를 타면 될까요?':state.easy?'지상으로 연결되는 엘리베이터까지 동행해 주실 수 있나요?':'어느 쪽으로 가야 하나요?';
 show('help',helpTitle(),`${lang?'<p class="explain">'+tr('','This Korean card asks staff for directions to your destination'+(state.easy?' and the lift.':'.'),'以下の韓国語を駅員に見せて、目的地への行き方'+(state.easy?'とエレベーターの場所':'')+'を尋ねてください。','请向工作人员出示这张韩语卡，询问前往目的地的路线'+(state.easy?'和电梯位置。':'。'))+'</p>':''}<div class="helpko"  lang="ko"><img src="shiba3.webp" alt=""><small>${esc(current)}</small><p>안녕하세요.<br><b>${esc(place)}</b>로 가고 싶어요.</p><p>${ask}</p>${state.easy?'<p>계단을 피하고 싶어요. 엘리베이터 위치도 알려 주세요.</p>':''}<small>감사합니다.</small></div>`)
}
function showFacility(k){
 const a=S[state.id];let r='';
 if(k==='lift'){
  if(a.lift.length)r+=`<h4>${t('nearLift')}</h4>`+a.lift.map(n=>opt('exit:'+n,'lift',exitName(n))).join('');
  if(a.id===Y)r+=`<p class="explain">B1 ↔ B2 · ${lineName('3')}<br>B1 ↔ B5 · ${lineName('6')}</p>`;
  if(a.elev?.length)r+=`<h4>${t('lift')} · ${t('show')}</h4>`+a.elev.map((p,i)=>opt('point:'+i,'map-pin',liftSummary(a,p,i))).join('');
  if(a.lift9)r+=a.lift9.map(v=>`<p class="explain">${v.map(x=>esc(localDetail(x))).join(' · ')}</p>`).join('');
 }else if(k==='gate')r=hint(t('taphelp'),2);
 else{
  for(let [l,type,where,inside] of a.fac)if(type===(k==='wc'?'toilet':'locker'))r+=`<div class="facdetail">${badge(l)}<div><b>${inside?t(inside==='내부'?'inside':'outside'):t(k)}</b><p>${esc(localDetail(where))}</p></div></div>`;
 }
 r+=hint(!r?t('unconfirmed'):k==='lift'?t('checkLift'):t('notice'),3);
 if(a.imgs.length)r+=bt('view:original',icon('map',21)+t('mapmore'),'primary');
 show('detail',t(k),r)
}
function sources(){
 const a=S[state.id],z=DB.stats;
 let r=`<div class="sourcetext"><b>${nm(a,true)}</b><p>${tr('약도는 이동 순서를 설명하는 참고용입니다. 지하 GPS로 층과 승강장을 식별하지 않습니다. 계단 없는 경로, 엘리베이터 가동 여부 및 열차 시간은 현장에서 확인하세요.','Schematic guide only. GPS cannot identify a floor or platform. Verify step-free access, elevator status and train times on site.','略図です。GPSで階やホームは判別できません。段差のない経路・エレベーター稼働・時刻は現地で確認してください。','此图仅供参考。GPS无法判断楼层及站台。无障碍通道、电梯运行及列车时刻请在现场确认。')}</p>
 ${a.id===Y?`<p>${tr('연신내역 입체도는 제공된 6호선 현장 사진과 3·6호선 도면을 참고했습니다. 중간층과 통로를 단순화해 방향이나 거리, 개찰구 위치가 실제와 다릅니다.','Yeonsinnae uses a Line 6 on-site photo and Metro plans. Intermediate levels, bearings, gates and distances are simplified.','延新内駅は6号線の案内板の写真と構内図をもとに中間階、方位や距離、改札位置を簡略化しています。','延新内站根据6号线现场照片及站内图制作，简化了中间层、方向、距离和闸机位置。')}</p>`:''}
 ${streetSources(a)}
 ${coverageInfo(a)}${sources12()}
 ${external('https://data.seoul.go.kr/dataList/OA-12927/S/1/datasetView.do',tr('서울교통공사 · 상가 임대 현황','Seoul Metro · Retail leases','ソウル交通公社 · 店舗賃貸','首尔交通公社 · 商铺租赁'))}
 <h4>${indoorName()} · ${hintApprox()}</h4>
 <p>${tr('방면별 인접 문과 운행층 자료로 재현한 예시입니다. 문 순서로 방향을 확인하세요. 벽과 통로의 좌우, 거리, 시설 외형은 현장과 다를 수 있습니다. 시간표 예시에는 지연과 공휴일을 반영하지 않습니다.','Check door order. Side, distance and appearance are illustrative. Schedule examples omit holidays and delays.','ドア順を確認してください。左右・距離・外観は模式的です。休日・遅延未反映。','请核对门号顺序。左右、距离、外观为示意。未考虑节假日和延误。')}</p>
 ${onPlatform()&&DOOR[currentKey()]?.slug?external('https://kjihacheol.com/fast-exit?station='+DOOR[currentKey()].slug,'K지하철 · '+doorName()):''}
 ${external('https://data.seoul.go.kr/dataList/OA-22749/S/1/datasetView.do','서울교통공사 · 빠른하차')}
 ${external('https://data.seoul.go.kr/dataList/OA-13305/F/1/datasetView.do','서울교통공사 · 승강장 구조')}
 ${external('https://data.seoul.go.kr/dataList/OA-12514/S/1/datasetView.do','서울교통공사 · 승강기번호 / 운행층')}
 ${external('https://www.data.go.kr/data/15179308/fileData.do','서울교통공사 · 3D 역사도면 안내')}
 ${a.id===Y?external('https://www.youtube.com/watch?v=5P6XMei0mKM','GTX-A · 6호선 환승 엘리베이터 영상'):''}
 ${external('https://data.seoul.go.kr/dataList/OA-22486/F/1/datasetView.do','서울교통공사 · 에스컬레이터')}
 ${external('https://data.seoul.go.kr/dataList/OA-22521/F/1/datasetView.do','서울교통공사 · 환승 위치')}
 ${external('https://data.seoul.go.kr/dataList/OA-22522/F/1/datasetView.do','서울교통공사 · 시간표 2025.09')}
 ${external('https://api.seoulmetro.co.kr:21000/viewer/public/flrpln/3d','서울교통공사 · 3D')}
 <h4>${t('src')} · 2026.12</h4>
 ${external('https://www.seoulmetro.co.kr/kr/cyberStation.do','서울교통공사 · Cyber Station')}<p>${z.lines} ${tr('개 노선','lines','路線','条线路')} · ${z.stations} ${tr('개 역','stations','駅','个车站')}<br>${t('original')} · ${z.maps} / ${z.plans} ${tr('개 역','stations','駅','个车站')}<br>${t('old')}</p>
 ${external('https://t-data.seoul.go.kr/dataprovide/trafficdataviewfile.do?data_id=36','서울시 · '+t('station'))}
 ${external('https://data.seoul.go.kr/dataList/OA-21213/S/1/datasetView.do','서울시 · '+t('walk')+' · '+z.passages)}
 ${external('https://data.seoul.go.kr/dataList/OA-21212/S/1/datasetView.do','서울시 · '+t('lift'))}
 ${external('https://data.seoul.go.kr/dataList/OA-22464/F/1/datasetView.do','서울시 · 9 '+t('lift'))}
 ${external('https://data.seoul.go.kr/dataList/OA-11984/S/1/datasetView.do','서울교통공사 · '+t('original'))}
 ${external('https://data.seoul.go.kr/dataList/OA-22501/F/1/datasetView.do','서울교통공사 · '+t('wc'))}
 ${external('https://data.seoul.go.kr/dataList/OA-22489/S/1/datasetView.do','서울교통공사 · '+t('locker'))}
 ${external('https://www.k-sub.com/ko/stations/'+(a.src||''),'K-Sub · '+t('exit')+' · '+z.exits)}
 <p>${tr('출구 좌표와 인근 승강기 표시는 보조 자료입니다. 일부 출구 간 연결은 서울시 통로망에서 가까운 지점을 이용한 추정입니다.','Exit pins and nearby lifts are supplemental. Links to the city passage network are estimated by proximity.','出口と周辺エレベーターは補助資料です。通路への接続は近接点による推定です。','出口和附近电梯信息仅供参考。与通道的连接按距离估算。')}</p>
 ${external('https://korean.visitseoul.net/','Visit Seoul · '+t('poi')+' · '+z.poi)}
 ${a.pois.map(p=>external(p[5],poiLabel(p))).join('')}
 <p>© Seoul Metro · Seoul Metropolitan Government · Visit Seoul · K-Sub<br>Lucide · ISC / Pretendard · SIL OFL</p></div>`;
 show('sources',t('about'),r)
}
function stopGPS(){if(geoId!=null)navigator.geolocation?.clearWatch(geoId);geoId=null}
function locationChip(){
 const el=$('#gps');
 if(!el)return;
 const label=tr('위치 추적 중지','Stop tracking','追跡停止','停止定位');
 el.innerHTML=following?bt('unfollow',icon('locate-fixed',16)+(state.gps?'GPS ± '+metres(state.gps.err):t('wait'))+icon('x',15),'gpspill',label):''
}
function locate(){
 if(following){dispatch('unfollow');return}
 searchKind='station';stopGPS();
 show('loc',t('gps'),`<div id="locinfo" aria-live="polite">${t('wait')}</div>${hint(t('gpsnote'),3)}<div id="followopt"></div><div id="gpslist"></div>${opt('search','search',t('search'))}`);
 const fail=()=>{if($('#locinfo'))$('#locinfo').textContent=t('gpsfail');if(following){dispatch('unfollow');notify(t('gpsfail'))}};
 if(!navigator.geolocation)return fail();
 geoId=navigator.geolocation.watchPosition(pos=>{
  if(currentModal!=='loc'&&!following)return;const point=[pos.coords.latitude,pos.coords.longitude],err=Math.max(1,Math.round(pos.coords.accuracy));
  state.gps={point,err,at:Date.now()};
  clearTimeout(timers.gps);timers.gps=setTimeout(()=>{if(following){state.gps=null;locationChip();if(state.view==='2d')renderMap()}},45000);
  if(following){locationChip();if(state.view==='2d')renderMap();return}
  $('#followopt').innerHTML=bt('follow',icon('locate-fixed',18)+tr('지도에서 위치 계속 보기','Track location on map','地図で現在地を追跡','持续显示我的位置'),'followbtn');
  $('#locinfo').textContent=t('acc')+' '+metres(err)+' · '+t('away');
  const nearby=all.filter(a=>a.p).map(a=>[a,distance(a.p,point)]).sort((x,y)=>x[1]-y[1]).slice(0,5);
  $('#gpslist').innerHTML=gpsCandidate(point,err)+nearby.map(([a,d])=>stationRow(a,-1,metres(d))).join('')
 },fail,{enableHighAccuracy:true,maximumAge:8000,timeout:11000})
}
function settings(){
 show('settings',t('settings'),statusToggle('night','night','moon')+statusToggle('reduce','motion','eye')+statusToggle('voice','voice','volume-2')+opt('language','globe',langNames[lang])+opt('testvoice','volume-2',tr('음성 미리 듣기','Test voice','音声を試す','试听语音'))+opt('saved','bookmark',t('saved'))+opt('help','user-round',helpTitle())+opt('sources','info',t('src')))
}
function stopVoice(){window.speechSynthesis?.cancel()}
function speak(prefix='',force=false){
 if(!state.guiding)return;
 const steps=buildSteps(),step=steps[state.step];if(!step)return;
 const cue=transferCue(steps,state.step);
 const o=calcOrigin(),confirmed=state.anchorKey===o.key&&o.index>=0&&!state.preview
 let door=''
 if(step.stage==='platform'&&confirmed&&canFollowLift(o)){
  const here=doorLabel(o.index),adjacent=doorLabel(o.index+o.sign)
  const direction=o.relative===1?tr('오른쪽','right','右','右边'):tr('왼쪽','left','左','左边')
  const action=o.relative?tr('승강장 문을 마주 본 상태에서 '+direction+'입니다.','Facing the platform doors, go '+direction+'.','ホームドアに向かって'+direction+'です。','面向站台门，往'+direction+'。'):''
  door=[tr('입력한 문 번호 ','Entered door ','入力したドア番号 ','输入的门号 ')+here,
   o.sign?action:'',o.sign?tr('다음 확인 번호는 ','Next door to confirm ','次に確認する番号 ','下一个门号 ')+adjacent:'',
   tr('승강기 근처 문 번호 ','Door near the lift ','エレベーター付近のドア ','电梯附近的门号 ')+o.target].filter(Boolean).join('. ')
 }
 let title=cue?.title||step.title,body=cue?.body||step.body
 const after=steps[state.step+1]
 if(cue&&['hall','passage','platform'].includes(step.simpleMark)&&!step.turn){
  const line=lineName(cue.leg.l),next=nm(S[cue.leg.ids[1]])
  title=[step.from,step.sign].filter(Boolean).join('. ')
  if(step.simpleMark==='platform'){
   title=step.from||''
   body=tr(line+' 승강장입니다. 열차를 타기 전에 다음 역이 '+next+'인지 역 방송이나 직원에게 확인하세요.',
    'For '+line+', confirm the next stop is '+next+' by announcement or with staff before boarding.',
    line+'です。乗る前に、次が'+next+'か放送か係員に確認してください。',
    line+'站台。上车前请听广播或向工作人员确认下一站是'+next+'。')
  }else{
   const goal=after?.kind==='elevator'?t('lift'):after?.simpleMark==='passage'?walk12():hall12()
   body=tr(line+' '+next+' 방면으로 갈아탑니다. 다음 확인 지점은 '+goal+'입니다.',
    'Transfer to '+line+' toward '+next+'. Next checkpoint, '+goal+'.',
    line+'、'+next+'方面に乗り換えます。次の目印は'+goal+'です。',
    '换乘'+line+'，往'+next+'方向。下一处确认点是'+goal+'。')
   if(!after||after.kind!=='elevator'&&!['hall','passage'].includes(after.simpleMark))body=cue.body
  }
 }
 if(step.stage==='rise'&&step.kind==='elevator'&&step.from&&step.to){
  if(step.body==='대합실 방향 엘리베이터 탑승')body=''
  if(cue&&step.simpleMark==='lift'&&after?.simpleMark==='platform')body=tr('다음은 '+lineName(cue.leg.l)+' 승강장입니다.','Next, the platform for '+lineName(cue.leg.l)+'.','次は'+lineName(cue.leg.l)+'のホームです。','下一处是'+lineName(cue.leg.l)+'站台。')
 }
 const text=MichiAccess.instruction([1,0,2,3,4][lang],{index:state.step,total:steps.length,
  preview:!!state.preview||(!confirmed&&onPlatform()&&state.step===0),
  title,body,door,
  lift:step.stage==='rise'&&step.kind==='elevator',from:step.from,to:step.to,
  unit:step.unit?unitName()+' '+step.unit:'',uncertain:step.stage==='unknown'||step.stage==='liftStop'})
 announce([prefix,text].filter(Boolean).join('. '),force)
}
function endGuide(){
 state.liftReview=null;state.streetConfirmed=null;
 simpleMode=false;
 stopMotion12();
 if(state.preview){
  state.preview=false;state.anchorKey='';state.faces=0;state.door='';state.dir='';
  state.easy=getLocal('easy',true);state.preference='stair';
  const u=new URL(location.href);u.searchParams.delete('michi');
  try{history.replaceState(null,'',u.href)}catch{}
 }
 state.observed=null;state.guiding=false;state.step=0;stopVoice()
}
function setStation(id,p=null,platform=null){
 const a=S[id];if(!a)return;state.streetOnly=false;state.returnExit='';state.preferLine12=null;state.goalHub=null;state.hub=null;state.fieldTarget=null;
 const exits=exitsOf(a);
 endGuide();Object.assign(state,{id,tab:'exits',from:platform&&a.l.includes(platform)?platform:id===Y?'6':a.l[0],poi:p,destinationPOI:null,
 exit:p?.[0]||(id===Y?'6':state.easy&&a.lift.length?a.lift[0]:exits[0]||''),img:0,
 view:'indoor',dir:'',anchorKey:'',altLift:false,door:'',full:false,expanded:false,dest:id==='0317'?'0150':'0317'});
 if(!state.exit&&allLinks(id).length===1&&allLinks(id)[0][6]==='terminalAir')state.hub=allLinks(id)[0][0];
 state.recent=[id,...state.recent.filter(k=>k!==id)].slice(0,8);putLocal('recent',state.recent);
 render(true);$('#panel').scrollTop=0
}
function setExit(n,p=null){
 if(!n)return;
 endGuide();state.hub=null;state.goalHub=null;state.altLift=false;state.tab='exits';state.exit=n;state.poi=p;state.expanded=false;
 if('e:'+n===state.from)state.from='hall';
 if(!S[state.id].ex[n]&&state.id!==Y){state.view=S[state.id].imgs.length?'original':'2d';notify(t('only'))}
 else if(onPlatform())state.view='indoor';else if(state.view!=='3d')state.view='2d';
 render(true);$('#panel').scrollTop=0
}
function guideStep(){
 if(state.step>0)stopMotion12();
 const focus=buildSteps()[state.step];state.expanded=false;
 if(focus?.stage==='liftStop'||focus?.stage==='streetCheck'){state.streetOnly=false;state.view='2d'}
 else if(focus?.symbol==='flag'&&state.tab==='transfer'&&state.view!=='original')state.view='indoor';
 else if((building()||onPlatform()||focus?.passage||state.step===buildSteps().length-1&&state.tab==='exits')&&state.view!=='original')state.view=state.tab==='transfer'&&!focus?.stage?'lineMap':'indoor';
 render();$('#panel').scrollTop=0;
 const step=buildSteps()[state.step];
 if(state.view==='lineMap'&&rides()?.length>3)focusPoint('leg'+step?.leg,1.12);
 else if(state.view==='3d')focusPoint(step?.target,smallScreen()?1.55:1.23);
 else if(state.view==='2d'&&step?.target)focusPoint(step.target,step.passage?2.5:1.5);
 speak()
}
let applyingQuick=false;
function dispatch(act,el){
 const [kind,v,extra]=act.split(':'),a=S[state.id];
 if(MichiDestinations.handle(act))return;
 if(kind==='compactBack'){state.expanded=false;if(state.tab==='fac')state.tab='exits';render();$('#panel').scrollTop=0;return}
 if(['destHub','gtx'].includes(kind))state.preferLine12=null;
 if(kind==='tour3d'){showTour();return}
 if(['quick','qexclude','qrestore','qconfirm','qprevious','qcorrect','qskip','qexit','qtransfer','qdoor','qlift','qread','qeasy','qvoice','qmap','qsimple','qout','qline'].includes(kind)){quickAction(kind,v,extra);return}
 if(quickIntent&&(kind==='dapply'||kind==='dstop13')){
  applyingQuick=true
  try{indoorAction(kind,v)}finally{applyingQuick=false}
  if(!modal.open)quickAfterDoor()
  return
 }
 if(hubAction(kind,v,extra))return;
 if(['select','fromset','tab','exit','destHub','door','rerail','gtx'].includes(kind))state.preferLine12=null;
 if(kind==='tab'&&v==='transfer'||kind==='select'&&searchKind==='dest'){state.goalHub=null;if(state.hub&&!state.exit)state.exit=exitsOf(a)[0]||'';state.hub=null}
 if(assistAction(kind,v,extra))return;
 if(indoorAction(kind,v))return;
 if(['select','exit','herepoi','fromset','image','view','go','point','tab','startleg'].includes(kind))closeModal();
 switch(kind){
 case 'home':location.assign('./');break;
 case 'search':search();break;
 case 'dest':search('dest');break;
 case 'filter':searchFilter=v;results();break;
 case 'select':{
  if(searchKind==='relocate'){searchKind='station';resumeAtStation(v);break}
  const p=S[v].pois[Number(extra)]||null;
  if(searchKind==='dest'&&el?.closest('#modal')){
   if(v===state.id){notify(t('same'));break}
   endGuide();state.tab='transfer';state.dest=v;state.returnExit='';state.destinationPOI=p;state.view='lineMap';state.full=false;state.expanded=false;render(true)
  }else if(state.tab==='transfer'&&v===state.dest&&!el?.closest('#modal'))arriveAt(v,rides()?.at(-1)?.l);else {setStation(v,p);if(!p)quickHome()}
  searchKind='station';break
 }
 case 'saved':searchKind='station';show('saved',t('saved'),state.saved.length?state.saved.filter(x=>S[x]).map(x=>stationRow(S[x])).join(''):hint(t('nosave'),3));break;
 case 'star':state.saved=state.saved.includes(a.id)?state.saved.filter(x=>x!==a.id):[a.id,...state.saved];putLocal('saved',state.saved);renderPanel();notify(state.saved.includes(a.id)?t('saved')+' · '+nm(a,true):t('unsave'));break;
 case 'settings':settings();break;
 case 'language':show('language',langNames[lang],langNames.map((n,i)=>opt('lang:'+i,'globe',n,lang===i?icon('check',20):'',false)).join(''));break;
 case 'lang':lang=Number(v);putLocal('language',locales[lang]);closeModal();render();speak();break;
 case 'voice':case 'night':case 'reduce':case 'easy':
  if(kind==='easy'){state.altLift=false;state.preference=state.easy?'stair':'elevator'}
  state[kind]=!state[kind];putLocal(kind,state[kind]);
  if(kind==='voice'){if(!state.voice)stopVoice();else speak()}
  if(kind==='easy'&&!building()&&!state.guiding&&state.tab==='exits'&&state.easy&&!a.lift.includes(state.exit)&&a.lift.length)state.expanded=true;
  render();if(currentModal==='settings')settings();break;
 case 'close':closeModal();break;
 case 'sources':sources();break;
 case 'help':showHelp();break;
 case 'loc':locate();break;
 case 'follow':{
   if(!state.gps||geoId==null)break;
   const point=state.gps.point;following=true;closeModal();
   const near=all.map(a=>[a,distance(a.p,point)]).sort((a,b)=>a[1]-b[1])[0];
   if(!state.guiding&&near[1]<600&&distance(a.p,point)>750)setStation(near[0].id);
   state.view='2d';render(true);locationChip();
   if(distance(S[state.id].p,point)>900)notify(t('gpsnote'));
   break
 }
 case 'unfollow':following=false;stopGPS();state.gps=null;locationChip();renderMap();break;
 case 'tab':{
  endGuide();state.tab=v;state.expanded=v==='fac';
  state.view=v==='transfer'?'lineMap':onPlatform()?'indoor':'2d';render(true);$('#panel').scrollTop=0;break
 }
 case 'view':if(v==='original')state.img=Math.max(0,a.imgs.findIndex(x=>x[0]===state.from));if(v==='3d'&&originExit()&&state.tab==='exits'&&!underground(a,originExit(),state.exit))notify(t('only'));state.view=v;state.expanded=false;render(true);if(v==='2d'&&smallScreen()&&state.exit)focusPoint('e:'+state.exit,1.78);break;
 case 'image':state.img=Number(v);renderMap(true);break;
 case 'plus':zoom(1.32);break;
 case 'minus':zoom(1/1.32);break;
 case 'reset':position={scale:1,x:0,y:0};fit();break;
 case 'full':state.full=!state.full;state.expanded=false;render(true);break;
 case 'expand':state.expanded=!state.expanded;render();$('#panel').scrollTop=0;break;
 case 'from':openPosition(false);break;
 case 'to':openPosition(true);break;
 case 'exit':setExit(v);break;
 case 'herepoi':setExit(a.pois[v][0],a.pois[v]);break;
 case 'fromset':case 'floor':
  endGuide();state.altLift=false;state.from=extra?'e:'+extra:v;
  if(state.from==='e:'+state.exit){state.exit=exitsOf(a).find(n=>n!==extra)||'';state.poi=null}
  if(state.tab==='fac')state.tab='exits';
  if(extra)state.view=state.tab==='transfer'?'lineMap':'2d';
  else state.view=state.tab==='transfer'?'lineMap':onPlatform()?'indoor':'2d';
  state.expanded=false;render(true);break;
 case 'fac':showFacility(v);break;
 case 'tip':show('tip',t('exits'),guideHint()+opt('help','user-round',helpTitle())+opt('fac:lift','lift',t('lift')));break;
 case 'point':state.view='2d';state.expanded=false;render(true);focusPoint('lift'+v,2);break;
 case 'verify':verifyRide(Number(v));break;
 case 'compare':verifyRide(Number(v),extra);break;
 case 'ride':{
  const leg=rides()[Number(v)];if(!leg)return;
  show('ride',lineName(leg.l),bt('verify:'+v,icon('circle-check',17)+verifyTitle(),'verifybar')+hint(t('nextstop')+' · '+nm(S[leg.ids[1]])+'<br>'+t('short'))+
  `<ol class="stoplist" style="--line:${L[leg.l][2]}">${leg.ids.map(id=>`<li>${esc(nm(S[id]))} <small>${esc(subName(S[id]))}</small></li>`).join('')}</ol>`);break
 }
 case 'go':askGo();break;
 case 'back':if(state.step>0){state.streetConfirmed=null;state.step--;guideStep()}break;
 case 'streetHelp':showLiftOptions();break;
 case 'liftPoint':case 'liftMap':{
  const target=kind==='liftMap'?'e:'+v:'lift'+v
  if(state.guiding)state.liftReview={key:state.id+':'+state.exit,target}
  closeModal();simpleMode=false;state.view='2d';state.full=false;state.expanded=false;render(true)
  focusPoint(target,2);if(state.guiding)speak();break
 }
 case 'onStreet':
  if(buildSteps()[state.step]?.stage==='streetCheck'){
   state.streetConfirmed=streetKey();closeModal();guideStep()
  }
  break
 case 'next':if(buildSteps()[state.step]?.stage==='streetCheck'){
  show('confirmStreet',streetCheckTitle(),'<div class="qbox streetHelp"><p>'+esc(buildSteps()[state.step].body)+'</p>'+bt('streetHelp',liftOptionsTitle(),'qaction')+bt('onStreet',tr('지상 도착을 확인했어요','I am at street level','地上に着きました','已到地面'),'qoption')+'</div>');break
 }
 if(buildSteps()[state.step]?.stage==='liftStop'){showLiftOptions();break}
 if(state.step+1>=buildSteps().length){
  if(state.tab==='transfer'){const hub=state.goalHub;arriveAt(state.dest,rides()?.at(-1)?.l);if(hub&&building())startIndoor()}
  else{endGuide();render(true)}
 }else{state.step++;guideStep()}break;
 case 'stop':endGuide();render(true);break;
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]')
 if(!el||el.disabled)return
 const action=el.dataset.act
 dispatch(action,el)
 if(!el.isConnected){
  if(modal.open&&/^(qeasy|qvoice|dline:|ddir:|dkind:|dface:)/.test(action))restoreAction(modal,action)
  if(!modal.open){
   if(action==='voice')restoreAction($('#panel'),action)
   if(action==='compactBack')$('#panel .planDetails')?.focus()
   if(action==='expand')$('#panel .compactBack')?.focus()
   if(action==='stop'||action==='next'&&!state.guiding)$('#panel [data-act="quick"]')?.focus()
  }
 }
});
// The editor's legacy Enter handler applies the door but bypasses the quick
// guide dispatcher. Use the same path as pressing the visible submit button.
modal.addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.isComposing||e.target.id!=='dinput')return
 e.preventDefault()
 e.stopPropagation()
 const submit=modal.querySelector('[data-act="dapply"]')
 if(!submit.disabled){submit.click();return}
 const direction=modal.querySelector('[data-act^="ddir:"]')
 if(direction&&!modal.querySelector('[data-act^="ddir:"][aria-pressed="true"]'))direction.focus()
 else{
  const feedback=modal.querySelector('#dsummary')
  feedback.tabIndex=-1
  feedback.focus()
 }
},true)
modal.addEventListener('input',e=>{
 if(e.target.id==='dinput')e.target.setAttribute('aria-invalid',String(!!e.target.value&&!parseDoor(e.target.value)))
})
document.addEventListener('keydown',e=>{
 if(document.getElementById('launch')){if(e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();$('#query14')?.focus()}return}
 if(modal.open)return;
 if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();search()}
 if(e.key==='Escape'&&state.full)dispatch('full');
 if(e.target.closest('#scene')){
  if(['+','=','-','0'].includes(e.key))dispatch(e.key==='-'?'minus':e.key==='0'?'reset':'plus');
  if(['Enter',' '].includes(e.key)&&e.target.closest('[data-act]')){e.preventDefault();dispatch(e.target.closest('[data-act]').dataset.act,e.target)}
 }
});
const phoneLayout=matchMedia('(max-width:760px)');phoneLayout.addEventListener('change',()=>render(true));
let handleY;
$('#panel').addEventListener('touchstart',e=>{handleY=e.target.closest('.handle,.stationhead')?e.touches[0].clientY:null},{passive:true});
$('#panel').addEventListener('touchend',e=>{if(handleY===null||!e.changedTouches.length)return;const dy=e.changedTouches[0].clientY-handleY;if(Math.abs(dy)>32){state.expanded=dy<0;render()}handleY=null},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
window.addEventListener('pagehide',()=>{stopMotion12();stopScan12();clearLive12();stopGPS();following=false;state.gps=null});
// Named, read-only examples. No location or user profile is accepted via URL.
function routeExample(){
 if(route12())return;
 const key=new URLSearchParams(location.search).get('michi');
 const scenes=new Map([
  ['lift',['3','elevator',s=>s.stage==='rise']],
  ['stairs',['3','stair',s=>s.stage==='rise']],
  ['escalator',['6','escalator',s=>s.stage==='rise']],
  ['turn',['6','escalator',s=>s.turn===-1]],
  ['right',['6','escalator',s=>s.turn===1]],
  ['street',['6','elevator',s=>s.stage==='finish']],
  ['exit6',['6','elevator',s=>s.stage==='finish']],
  ['outside',['6','elevator',s=>s.stage==='outside']]
 ]);
 if(!scenes.has(key))return;
 const [line,kind,find]=scenes.get(key);
 Object.assign(state,{preview:true,from:line,exit:key==='right'?'5':'6',preference:kind,easy:kind==='elevator',guiding:true});
 const idx=buildSteps().findIndex(find);
 if(idx<0){endGuide();return}
 state.step=idx;
 if(key==='exit6')state.preview='exit6'
}
function language15(install=false,previous='',back=false){
 const host=document.createElement('div');
 host.id='launch';document.body.classList.add('launch');document.body.append(host);
 document.documentElement.lang=locales[lang];
 document.documentElement.classList.toggle('night',state.night);
 const title=tr('언어 선택','Choose your language','言語を選択','选择语言');
 document.title=title+' · Michi';
 host.innerHTML='<article class="welcome"><div class="word"><img src="michi.svg" width="48" alt="">Michi</div><h1>'+title+'</h1><p>'+tr('지구본을 눌러 언제든 변경할 수 있어요.','Tap the globe to switch anytime.','地球アイコンからいつでも変更できます。','随时可点按地球图标切换语言。')+'</p>'+[1,0,2,3,4].map(i=>'<button class="choice" lang="'+locales[i]+'" id="pick'+i+'"><span>'+['KO','EN','JA','简','繁'][i]+'</span>'+langNames[i]+icon(i===lang?'check':'chevron-right',21)+'</button>').join('')+'</article>';
 const finish=i=>{
  if(i>=0){lang=i;putLocal('language',locales[i])}
  host.remove();launch14(install);
  if(!install&&previous){const q=$('#query14');q.value=previous;q.oninput()}
 };
 host.querySelectorAll('.choice').forEach(b=>b.onclick=()=>finish(Number(b.id.slice(4))));
 if(back)host.onkeydown=e=>{if(e.key==='Escape')finish(-1)};
}
function launch14(install){
 document.body.classList.add('launch');
 document.documentElement.lang=locales[lang];document.documentElement.classList.toggle('night',state.night);
 const root=document.createElement('div');root.id='launch';document.body.append(root);
 root.innerHTML='<article><div class="word"><img alt="" src="michi.svg" width="49">Michi</div><div id="entry"></div></article>';
 const box=$('#entry'),article=root.firstChild;
 const change=document.createElement('button');change.id='change15';change.innerHTML=icon('globe',18)+langNames[lang]+icon('chevron-down',15);
 change.onclick=()=>{const val=$('#query14')?.value||'';root.remove();language15(install,val,true)};
 article.insertBefore(change,box);
 if(!install){
  const switcher=document.createElement('button')
  switcher.className='regionSwitch'
  switcher.textContent=['한국','South Korea','韓国','韩国','韓國'][lang]+' ⌄'
  switcher.setAttribute('aria-label',['나라 변경','Change country','国・地域を変更','切换国家或地区','切換國家或地區'][lang])
  switcher.onclick=()=>location.assign('./preview/')
  change.before(switcher)
 }
 if(!install){
  document.title='Michi · '+t('search');
  box.innerHTML='<label>'+icon('search',24)+'<input type="search" enterkeyhint="search" autocomplete="off" id="query14" aria-label="'+esc(t('search'))+'" placeholder="'+esc(t('search'))+'"></label><div hidden id="filters"></div><div id="results" aria-live="polite"></div>';
  box.insertAdjacentHTML('beforeend',MichiAccess.visitor([1,0,2,3,4][lang]))
  const q=$('#query14');
  q.oninput=()=>{searchVal=q.value;article.classList.toggle('typed',!!q.value);if(normalize(q.value))results();else $('#results').innerHTML=''};
  q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#results button')?.click()};
  root.addEventListener('click',e=>{if(e.target.closest('[data-act]')){document.body.classList.remove('launch');root.remove();searchVal='';}},true);
  return
 }
 article.className='install';
 let ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 let done=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
 const title=tr('Michi 설치하기','Install Michi','Michi をインストール','安装 Michi');
 document.title=title;
 window.refreshInstall=()=>{
 const steps=ios?[tr('Safari에서 이 링크를 열어요.','Open this link in Safari.','Safari でこのリンクを開きます。','在 Safari 中打开此链接。'),tr('공유 버튼을 누르고 ‘홈 화면에 추가’를 선택해요.','Tap Share, then Add to Home Screen.','共有から「ホーム画面に追加」を選びます。','轻点“共享”，再选“添加到主屏幕”。'),tr('‘웹 앱으로 열기’가 보이면 켜고 ‘추가’를 눌러요.','Enable Open as Web App if shown, then tap Add.','「Webアプリとして開く」があればオンにし、「追加」をタップします。','若显示“作为网页 App 打开”，请开启，然后轻点“添加”。')]:
 [tr('Android의 Chrome에서 이 링크를 열어요.','Open this link in Chrome on Android.','Android の Chrome でこのリンクを開きます。','用 Android 设备上的 Chrome 打开此链接。'),tr('오른쪽 위 ⋮ 메뉴에서 ‘설치 및 바로가기 만들기’ 또는 ‘홈 화면에 추가’를 찾아요.','Open ⋮ and choose Install and create shortcuts or Add to Home screen.','右上の ⋮ から「インストールとショートカットの作成」または「ホーム画面に追加」を選びます。','点按右上角 ⋮，选择“安装和创建快捷方式”或“添加到主屏幕”。'),tr('‘설치’ 또는 ‘추가’를 눌러 확인해요.','Tap Install or Add to confirm.','「インストール」または「追加」をタップします。','点按“安装”或“添加”以确认。')];
 const native=installEvent&&!ios&&!done;
 box.innerHTML='<h1>'+(done?tr('설치 완료','Installed','インストール完了','已安装'):title)+'</h1>'+(done?'':'<div class="os"><button aria-pressed="'+!ios+'">Android</button><button aria-pressed="'+ios+'">iPhone · iPad</button></div><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+(native?'<button class="cta" id="install14">'+title+'</button>':''))+'<a href="./" class="'+(native?'quiet':'')+'">'+tr('Michi 열기','Open Michi','Michi を開く','打开 Michi')+'</a>';
 box.querySelectorAll('.os button').forEach((b,i)=>b.onclick=()=>{ios=!!i;refreshInstall()});
 if(native)$('#install14').onclick=async()=>{const ev=installEvent;installEvent=null;try{await ev.prompt();await ev.userChoice}catch{}refreshInstall()}
 };
 window.addEventListener('appinstalled',()=>{done=true;refreshInstall()});refreshInstall()
}
initSpace();
const p14=new URLSearchParams(location.search);
if(p14.has('install'))launch14(true);
else if(S[p14.get('gtx')||p14.get('station')]||/^(lift|stairs|escalator|turn|right|street|exit6|outside)$/.test(p14.get('michi'))){routeExample();render(true);
if(p14.get('quick')==='1'&&!state.guiding)quickHome();
if(p14.get('live')==='1'&&/^[1-8]$/.test(state.from))requestLive12()}
else if(p14.has('ui')||locales.includes(getLocal('language','')))launch14(false);
else language15();

function streetCheckTitle(){
 return tr('지상 도착 확인','Check arrival','地上到着を確認','确认到达地面')
}
function liftOptionsTitle(){
 return tr('승강기 위치와 도움','Lift locations and help','エレベーターと支援','电梯位置和帮助')
}
function showLiftOptions(){
 const a=S[state.id],n=state.exit,{exits,points}=streetOptions(a,n)
 const row=x=>bt('liftMap:'+x.exit,icon('lift',20)+exitName(x.exit)+' · '+(a.id==='0151'?'B1 '+lineName(x.exit==='6'?'1':'2')+' · ':'')+(x.exit===n?t('lift'):mapGap(x.m)||t('lift')),'qoption')
 const detail=tr('목표 출구 기준입니다. 직선거리는 걸어가는 거리와 다릅니다. 지도 속 승강기는 실내용일 수 있습니다.','From the requested exit, not walking distance. Map markers may be indoor lifts.','希望出口からの直線距離です。歩行距離とは異なり、地図記号は屋内用の場合があります。','按目标出口的直线距离，非步行距离。地图标记可能仅供室内使用。')
 const plans=a.imgs.map(([l,file])=>'<a class="qoption" href="maps/'+file+'" target="_blank" rel="noopener">'+lineName(l)+' · '+t('mapmore')+' ↗</a>').join('')
 const markers=points.map(x=>bt('liftPoint:'+x.i,t('lift')+' · '+(x.near?exitName(x.near)+' · ':'')+(x.m==null?'':metres(x.m))+' ↗','qoption')).join('')
 show('streetHelp',liftOptionsTitle(),'<div class="qbox streetHelp"><b>'+exitName(n)+'</b><p>'+streetWarning()+'</p>'+bt('help',helpTitle(),'qaction')+exits.map(row).join('')+'<small>'+detail+'</small>'+plans+(markers?'<details '+(exits.length?'':'open')+'><summary>'+t('lift')+' · '+t('mapmore')+'</summary>'+markers+'</details>':'')+'</div>')
}
