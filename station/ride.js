// Shared by all three PWA scopes. Session-only choices. No remote data.
;(()=>{
 const copy=[
 ['Ask staff','Directions','Elevator','Close','Keep screen on','Vibrate','Unavailable','Station','Destination'],
 ['직원에게 보여주기','길 묻기','엘리베이터 요청','닫기','화면 켜두기','진동','사용 불가','역','목적지'],
 ['駅員に見せる','道を聞く','エレベーター','閉じる','画面をオンに保つ','振動','利用不可','駅','目的地'],
 ['给工作人员看','问路','需要电梯','关闭','保持亮屏','振动','不可用','车站','目的地'],
 ['給職員看','問路','需要升降機','關閉','保持螢幕開啟','震動','無法使用','車站','目的地']
 ]
 const local={
 KR:['ko','여기로 가려면 어느 쪽으로 가야 하나요?','계단을 피하고 싶어요. 이용 가능한 엘리베이터까지 안내해 주시겠어요?','역','목적지'],
 JP:['ja','ここへ行くには、どちらに進めばいいですか？','階段を使わずに行きたいです。利用できるエレベーターまで案内していただけますか？','駅','行き先'],
 HK:['zh-Hant','請問去這裡應該怎樣走？','我想避開樓梯。可以帶我到能使用的升降機嗎？','車站','目的地'],
 SG:['en','Could you show me the way here?','I’d like to avoid stairs. Could you show me the way to a working lift?','Station','Destination']
 }
 const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 let lock=null,want=false,pending=false,buzz=false,failed=false
 const active=()=>document.querySelector('.ride[data-active="1"]:not(dialog:not([open]) *)')
 function refresh(){
  document.querySelectorAll('[data-ride="wake"]').forEach(b=>{
   b.setAttribute('aria-pressed',String(!!lock))
   b.disabled=pending||!navigator.wakeLock
   const msg=failed||!navigator.wakeLock?b.dataset.fail:'';if(b.nextElementSibling.textContent!==msg)b.nextElementSibling.textContent=msg
  })
  document.querySelectorAll('[data-ride="buzz"]').forEach(b=>b.setAttribute('aria-pressed',String(buzz)))
 }
 function release(){
  const old=lock;lock=null
  old?.release().catch(()=>{})
  refresh()
 }
 async function acquire(){
  if(!want||lock||pending||document.hidden||!active())return
  pending=true;failed=false;refresh()
  try{
   const handle=await navigator.wakeLock.request('screen')
   if(!want||document.hidden||!active()){await handle.release();return}
   lock=handle
   handle.addEventListener('release',()=>{
    if(handle!==lock)return
    lock=null
    if(!document.hidden){want=false;failed=true}
    refresh()
   })
  }catch{want=false;failed=true}
  finally{pending=false;refresh()}
 }
 function stop(){want=false;failed=false;release()}
 addEventListener('pagehide',stop)
 document.addEventListener('visibilitychange',()=>document.hidden?release():acquire())
 function card(host){
  const {country,station,target,locale,lift}=host.dataset
  const t=copy[locale],l=local[country]
  const dialog=document.createElement('dialog')
  dialog.className='staffSheet'
  dialog.setAttribute('aria-label',t[0])
  dialog.innerHTML='<div><button autofocus>'+t[3]+'</button><section lang="'+l[0]+'"><small>'+l[3]+'</small><h2>'+escape(station)+'</h2>'+
   (target?'<small>'+l[4]+'</small><h2>'+escape(target)+'</h2>':'')+'<p aria-live="polite"></p></section><footer></footer></div>'
  document.body.append(dialog)
  const close=()=>{dialog.remove();host.querySelector('button')?.focus()}
  dialog.addEventListener('close',close,{once:true})
  dialog.querySelector('button').onclick=()=>dialog.close?dialog.close():close()
  function select(i){
   dialog.querySelector('p').textContent=l[i]
   for(const b of dialog.querySelectorAll('footer button'))b.setAttribute('aria-pressed',String(+b.value===i))
  }
  for(const i of target?[1,2]:[2]){
   const b=document.createElement('button')
   b.value=i;b.textContent=t[i];b.onclick=()=>select(i)
   dialog.querySelector('footer').append(b)
  }
  select(lift==='1'||!target?2:1)
  if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','')
 }
 window.rideTools=(locale,country,station,target,active=true,lift=false)=>{
  const t=copy[locale]
  return '<div class="ride" data-active="'+Number(active)+'" data-lift="'+Number(lift)+'" data-country="'+country+'" data-station="'+escape(station)+'" data-target="'+escape(target)+'" data-locale="'+locale+'">'+
   '<button type="button" data-ride="staff">'+t[0]+'</button>'+
   (active?'<button type="button" data-ride="wake" data-fail="'+t[6]+'" aria-pressed="'+!!lock+'">'+t[4]+'</button><small role="status"></small>'+
   (navigator.vibrate?'<button type="button" data-ride="buzz" aria-pressed="'+buzz+'">'+t[5]+'</button>':''):'')+'</div>'
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-ride]')
  if(b){
   e.stopPropagation()
   if(b.dataset.ride==='staff')card(b.closest('.ride'))
   if(b.dataset.ride==='wake'){if(want)stop();else{want=true;acquire()}}
   if(b.dataset.ride==='buzz'){buzz=!buzz;refresh();if(buzz)navigator.vibrate(28)}
   return
  }
  const next=e.target.closest('[data-act="next"],[data-act="qconfirm"]')
  if(!next||!active())return
  setTimeout(()=>{
   if(next.isConnected||!active())return
   const el=document.querySelector('dialog[open] .liftCues section,.quickGuide section,.guide .steptext,.directions article')
   if(!el)return
   el.classList.add('rideChanged')
   if(buzz)navigator.vibrate?.(28)
   el.setAttribute('tabindex','-1')
   el.focus({preventScroll:true})
  })
 },true)
 new MutationObserver(records=>{
  if(!records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches('.ride')||n.querySelector('.ride')))))return
  if(!active())stop();else refresh()
 }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
})()
