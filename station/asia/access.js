// Locale order follows the global preview. Speak user-confirmed steps only.
;(function(root){
 const phrase=(l,...a)=>a[l]||a[0]
 function words(input,l){
  const tr=(...a)=>phrase(l,...a)
  return String(input)
   .replace(/\bB(\d+)F?\b/g,(_,n)=>tr('basement level '+n,'지하 '+n+'층','地下'+n+'階','地下'+n+'层','地下'+n+'層'))
   .replace(/\b(\d+)F\b/g,(_,n)=>tr('floor '+n,n+'층',n+'階',n+'楼',n+'樓'))
   .replace(/\bL(\d+)\b/g,(_,n)=>tr('level '+n,n+'층',n+'階',n+'层',n+'層'))
   .replace(/\b(\d{1,2})-([1-6])\b/g,(_,a,b)=>a+tr(' dash ',' 다시 ','の','杠','杠')+b)
   .replace(/E\/S/g,tr('escalator','에스컬레이터','エスカレーター','自动扶梯','扶手電梯'))
   .replace(/→/g,tr(' to ','에서 ','から','到','到')).replace(/[·•\n]|…/g,', ').replace(/\s+/g,' ').trim()
 }
 function instruction(l,{index,total,preview,title,body,from,to,lift,door,stop,uncertain,unit}){
  const tr=(...a)=>phrase(l,...a)
  const n=index+1
  const step=tr('Step '+n+' of '+total,total+'단계 중 '+n+'번째',total+'段階の'+n+'番目','共'+total+'步，第'+n+'步','共'+total+'步，第'+n+'步')
  const warning=tr('Preview. Start not confirmed.','출발 위치가 확인되지 않은 예시입니다.','出発位置が未確認の例です。','起点未确认，仅供预览。','起點未確認，僅供預覽。')
  const ask=tr('If unsure, stop somewhere safe and ask staff.','위치가 불확실하면 안전한 곳에서 멈추고 직원에게 도움을 요청하세요.','位置が不明な時は安全な場所で止まり、係員にお尋ねください。','位置不明时请在安全处停下，向工作人员求助。','位置不明時請在安全處停下，向職員求助。')
  let action=title,detail=body
  if(lift&&from&&to&&from!==to&&!stop){
   action=tr('At '+from+', check the lift serves '+to+'. Get off at '+to,from+'에서 승강기가 '+to+'에 서는지 확인하고, '+to+'에서 내리세요',from+'で停止階を確認し、エレベーターで'+to+'まで移動してください','在'+from+'确认电梯停靠'+to+'，在'+to+'下电梯','在'+from+'確認升降機停靠'+to+'，在'+to+'離開升降機')
  }
  if(door){action=door;detail=''}
  return [...new Set([preview&&warning,step,action,unit,detail,stop,(uncertain||index===0)&&ask].filter(Boolean).map(x=>words(x,l).replace(/[.。]+$/,'')))].join(l>1?'。':'. ')
 }
 const transit=[
 ['Korea · Maps and fares','한국 교통카드와 길 찾기','韓国の交通カードと地図','韩国交通卡与地图','韓國交通卡與地圖'],
 ['Subway · Tap a funded transit card when entering and leaving. Single-use tickets are sold at station machines.','지하철은 잔액이 있는 교통카드를 들어갈 때와 나올 때 모두 찍으세요. 역 발매기에서 1회용 승차권도 살 수 있어요.','地下鉄は入場時と出場時に交通カードをタッチ。券売機で1回券も購入できます。','地铁进出站均需刷交通卡，也可在售票机购买单程票。','地鐵進出站均需拍交通卡，也可在售票機購買單程票。'],
 ['Tmoney and EZL · Ask at a convenience store displaying the logo. Bring Korean won for top-ups. Foreign bank cards may not work.','Tmoney와 EZL은 로고가 있는 편의점에서 문의하세요. 충전할 때 해외카드가 안 될 수 있어 원화 현금을 준비하세요.','Tmoney・EZLはロゴのあるコンビニへ。海外発行カードが使えない場合に備え、チャージ用に韓国ウォンの現金を用意しましょう。','可向有标志的便利店咨询 Tmoney 和 EZL。境外银行卡可能无法充值，请备韩元现金。','可向有標誌的便利店查詢 Tmoney 和 EZL。海外銀行卡可能無法增值，請備韓元現金。'],
 ['Bus · Some buses are cashless. Tap when boarding and leaving for eligible transfers.','버스는 현금을 받지 않는 노선도 있어요. 환승하려면 같은 교통카드를 승차와 하차 때 모두 찍으세요.','現金が使えないバスがあります。乗り継ぎには乗車時と降車時に同じカードをタッチ。','部分公交车不收现金。换乘时上下车均刷同一张卡。','部分巴士不收現金。轉乘時上下車均拍同一張卡。'],
 ['Taxi · k.ride supports registration of overseas credit cards. Check the selected payment method before booking.','택시는 k.ride에서 해외 신용카드를 등록할 수 있어요. 호출 전에 결제 수단을 확인하세요.','タクシーはk.rideで海外のクレジットカードを登録できます。配車前に支払い方法を確認。','k.ride 可登记境外信用卡。叫车前请确认支付方式。','k.ride 可登記海外信用卡。叫車前請確認付款方式。'],
 ['Open the local station name in a map and check the exit before walking.','현지 역명으로 지도를 열고 출구 번호를 대조하세요.','現地の駅名で地図を開き、出口番号を確認。','用当地站名打开地图，核对出口编号。','用當地站名開啟地圖，核對出口編號。'],
 ['Listen','듣기','聞く','朗读','朗讀'],['Stop reading','읽기 중지','停止','停止','停止']
 ]
 function visitor(l,station=''){
  const q=encodeURIComponent(station)
  const link=(href,name)=>'<a target="_blank" rel="noopener noreferrer" href="'+href+'">'+name+' ↗</a>'
  return '<details class="transitHelp"><summary>'+transit[0][l]+'</summary>'+
  '<button type="button" data-narrate>'+transit[6][l]+'</button><button type="button" data-quiet>'+transit[7][l]+'</button>'+
  (q?'<p>'+transit[5][l]+'</p>'+link('https://map.naver.com/p/search/'+q,'NAVER Map')+link('https://map.kakao.com/?q='+q,'KakaoMap'):'')+
  transit.slice(1,5).map(a=>'<p>'+a[l]+'</p>').join('')+
  link('https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=1590034','VISITKOREA · Apps (EN)')+
  link('https://english.visitkorea.or.kr/svc/contents/infoBscView.do?vcontsId=140663','VISITKOREA · Tmoney (EN)')+'</details>'
 }
 root.MichiAccess={words,instruction,visitor}
})(globalThis)
if(typeof document!=='undefined'){
 document.addEventListener('click',e=>{
  const host=e.target.closest?.('.transitHelp')
  if(!host||!e.target.closest('[data-narrate],[data-quiet]'))return
  window.speechSynthesis?.cancel()
  if(!e.target.closest('[data-narrate]')||!window.speechSynthesis)return
  const u=new SpeechSynthesisUtterance([...host.querySelectorAll('p')].map(p=>p.textContent).join(' '))
  u.lang=document.documentElement.lang;u.rate=.9
  speechSynthesis.speak(u)
 })
 document.addEventListener('toggle',e=>{
  if(e.target.matches('.transitHelp:not([open])'))window.speechSynthesis?.cancel()
 },true)
}

// Decorate only the isolated previews. The shared production card stays intact.
if(typeof document!=='undefined')document.addEventListener('click',event=>{
 const trigger=event.target.closest?.('[data-ride=staff]')
 if(!trigger)return
 const {country,locale,station,target}=trigger.closest('.ride').dataset
 setTimeout(()=>{
  const dialog=document.querySelector('dialog.staffSheet')
  if(!dialog||dialog.querySelector('.staffRead'))return
  const t={6:['Voice unavailable','음성 지원 안 됨','音声は利用できません','语音不可用','語音不可用'][locale]}
  function select(){
   dialog.querySelector('p').textContent=assistance[country]
   for(const b of dialog.querySelectorAll('footer button'))b.setAttribute('aria-pressed',String(b.value==='5'))
  }
  dialog.addEventListener('close',()=>window.speechSynthesis?.cancel(),{once:true})
  dialog.querySelector('footer').addEventListener('click',()=>window.speechSynthesis?.cancel())
  const assistance={
   KR:'안내 표지를 읽기 어렵습니다. 안전한 곳까지 동행하고 다음 이동 방향을 말로 알려 주시겠어요?',
   JP:'案内表示が読みにくいので、安全な場所まで付き添い、次に進む方向を言葉で教えていただけますか。',
   HK:'我看不清指示牌。可否陪我到安全的地方，並口頭告訴我下一步怎麼走？'
  }
  const assist=document.createElement('button')
  assist.textContent=['Ask for an escort','동행 요청','付き添いを依頼','请求陪同','請求陪同'][locale]
  assist.value=5;assist.onclick=()=>select(5)
  dialog.querySelector('footer').prepend(assist)
  const read=document.createElement('button'),status=document.createElement('small')
  read.textContent=['Read to staff','현지어로 들려주기','現地語で読み上げ','用当地语言朗读','用當地語言朗讀'][locale]
  read.className='staffRead';status.setAttribute('role','status')
  read.onclick=()=>{
   const failed=()=>status.textContent=t[6]
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return failed()
   speechSynthesis.cancel()
   const u=new SpeechSynthesisUtterance([station,target,dialog.querySelector('p').textContent].filter(Boolean).join('。'))
   u.lang={KR:'ko-KR',JP:'ja-JP',HK:'zh-HK'}[country];u.rate=.87
   u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))failed()}
   speechSynthesis.speak(u)
  }
  dialog.firstElementChild.append(read,status)

 })
},true)

// One opt-in reader for the station and international shells.
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
 const doc=document, find=s=>doc.querySelector(s)
 const labels=[
 ['Accessibility','Read screens and controls','Highlight changes','Read this screen','Stop reading','Close','Speech unavailable','Results','No results','Find lifts, escalators, toilets and lockers where mapped. 3D is illustrative.'],
 ['접근성','화면과 버튼 자동 읽기','변경된 정보 강조','현재 화면 읽기','읽기 중지','닫기','음성을 사용할 수 없습니다','검색 결과','검색 결과가 없습니다','등록된 승강기·에스컬레이터·화장실·물품보관함을 찾아드려요. 3D는 이해를 돕는 모형입니다.'],
 ['アクセシビリティ','画面とボタンの読み上げ','変更を強調','画面を読む','読み上げ停止','閉じる','音声を利用できません','検索結果','該当なし','登録されたエレベーター、エスカレーター、トイレ、ロッカーを検索。3Dは模式図です。'],
 ['无障碍','自动朗读屏幕和按钮','突出显示变更','朗读当前屏幕','停止朗读','关闭','无法播放语音','搜索结果','无结果','查找已标注的电梯、扶梯、洗手间和储物柜。三维图仅供参考。'],
 ['無障礙','自動朗讀畫面和按鈕','突出顯示變更','朗讀目前畫面','停止朗讀','關閉','無法播放語音','搜尋結果','無結果','查找已標示的升降機、扶手電梯、洗手間和儲物櫃。立體圖僅供參考。']
 ]
 const locale=()=>({ko:1,ja:2,zh:3,'zh-Hans':3,'zh-Hant':4})[doc.documentElement.lang]||0
 const word=i=>labels[locale()][i]
 const speech=window.speechSynthesis
 const pref=k=>{try{return localStorage.getItem('michi.access.'+k)==='1'}catch{return false}}
 let auto=pref(1),visual=pref(2),timer,sequence=0
 const panel=doc.createElement('dialog')
 panel.id='accessSettings';panel.setAttribute('aria-labelledby','accessTitle')
 doc.body.append(panel)
 const root=()=>find('dialog[open]:not(#accessSettings)')||find('#launch')||find('#panel')||find('main')
 const text=el=>el?.getAttribute('aria-label')||el?.innerText?.trim()||el?.placeholder||''
 function stop(){clearTimeout(timer);sequence++;speech?.cancel()}
 function read(value){
  stop()
  if(!value||!speech||!window.SpeechSynthesisUtterance)return
  const l=locale(),id=sequence
  const parts=MichiAccess.words(value,l).match(/.{1,145}(?:[。,.!? ]|$)|.{1,145}/gu)||[]
  function play(){
   if(sequence!==id||!parts.length)return
   const u=new SpeechSynthesisUtterance(parts.shift())
   u.lang=['en-US','ko-KR','ja-JP','zh-CN','zh-TW'][l];u.rate=.9
   u.onend=play
   u.onerror=e=>{if(id===sequence&&!['interrupted','canceled'].includes(e.error))panel.querySelector('output')?.replaceChildren(word(6))}
   speech.speak(u)
  }
  play()
 }
 function feedback(el,message,delay=180){
  if(visual&&el){find('.accessFocus')?.classList.remove('accessFocus');el.classList.add('accessFocus')}
  if(!auto||panel.open||doc.documentElement.classList.contains("hf-active"))return
  if(!message){clearTimeout(timer);return}
  clearTimeout(timer);timer=setTimeout(()=>read(message),delay)
 }
 function sync(){
  doc.documentElement.classList.toggle('accessVisual',visual)
  for(const el of doc.querySelectorAll('.accessOpen'))el.setAttribute('aria-label',word(0))
 }
 function settings(){
  const host=root()
  stop()
  panel.innerHTML='<h2 id="accessTitle">'+word(0)+'</h2>'+[1,2].map((i)=>'<label><input type="checkbox" data-opt="'+i+'">'+word(i)+'</label>').join('')+
   '<button class="accessRead">'+word(3)+'</button><button class="accessStop">'+word(4)+'</button><output role="status"></output><p>'+word(9)+'</p><button class="accessClose">'+word(5)+'</button>'
  const [a,v]=panel.querySelectorAll('input')
  a.checked=auto;v.checked=visual
  if(!speech||!window.SpeechSynthesisUtterance){
   a.disabled=panel.querySelector('.accessRead').disabled=true
   panel.querySelector('output').textContent=word(6)
  }
  panel.onchange=e=>{
   auto=a.checked;visual=v.checked
   try{localStorage.setItem('michi.access.'+e.target.dataset.opt,Number(e.target.checked))}catch{}
   sync()
   if(e.target===a)doc.dispatchEvent(new CustomEvent('michiNarration',{detail:auto}))
   if(auto)read(e.target.parentElement.innerText)
   else stop()
  }
  panel.querySelector('.accessRead').onclick=()=>{
   const content=[host.innerText,...[...host.querySelectorAll('button[aria-label],input[aria-label]')].filter(b=>b.getClientRects().length&&!b.innerText?.trim()).map(text)]
   read(content.join('. '))
  }
  panel.querySelector('.accessStop').onclick=stop
  panel.querySelector('.accessClose').onclick=()=>panel.close()
  panel.onclose=()=>{stop();if(auto)feedback(host.querySelector('h1,h2,.planTop'),text(host.querySelector('h1,h2,.planTop,.welcome-question')))}
  panel.showModal()
 }
 function mount(el){
  if(el.querySelector('.accessOpen'))return
  const button=doc.createElement('button')
  button.type='button';button.className='accessOpen';button.setAttribute('aria-label',word(0));button.setAttribute('aria-haspopup','dialog')
  button.innerHTML='<svg width="24" height="24" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="4" r="2"/><path d="M3 8Q12 11 21 8M12 10V14L7 22M12 14L17 22"/></svg>'
  button.onclick=settings
  el.append(button)
 }
 doc.addEventListener('click',e=>{
  if(panel.open||!auto||e.target.closest('.accessOpen,[data-narrate],[data-quiet],.michi-welcome'))return
  if(e.target.closest('[data-act],[data-ride],summary'))stop()
 },true)
 doc.addEventListener('focusin',e=>{
  if(panel.open||e.target.closest('#accessSettings'))return
  if(e.target.matches('button,a,summary,input,select,textarea')){
   const label=text(e.target)||text(e.target.labels?.[0])
   feedback(e.target,label)
  }
 })
 doc.addEventListener('input',e=>{
  if(!e.target.matches('input[type=search],#searchInput,#query14'))return
  const field=e.target
  queueMicrotask(()=>{
   const results=find('#results')
   if(!results||!field.value)return
   const buttons=results.querySelectorAll('button')
   feedback(buttons[0]||results,buttons.length?word(7)+' '+buttons.length+'. '+text(buttons[0].querySelector("b")||buttons[0]):text(results)||word(8),420)
  })
 })
 const hooks='#launch .word,#head .headmenu,main>header,.modalhead'
 function refresh(){
  doc.querySelectorAll(hooks).forEach(mount)
  sync()
 }
 refresh()
 new MutationObserver(records=>{
  if(!records.some(r=>r.type==='attributes'||r.target===doc.body||r.target.matches?.('main,#head,#panel,#modal,#intent,#toast,.welcome-status,.railPicker output,#matches,#voiceStatus')))return
  refresh()
  if(panel.open||!auto&&!visual)return
  const host=root()
  const expanded=records.find(r=>r.target.matches?.('details[open]'))?.target
  if(expanded){feedback(expanded,text(expanded).slice(0,260));return}
  const step=host.querySelector('.steptext,.quickGuide section,.directions article[aria-live],.liftCues')
  const status=records.find(r=>r.target.matches?.('.railPicker output,#matches,#voiceStatus')&&text(r.target))?.target
  const el=status||find('#toast:not([hidden])')||host.querySelector('#halt,#intent:not(:empty),.welcome-status:not(:empty)')||step||host.querySelector('h1,h2,.planTop,.welcome-question')
  if(!el)return
  const guide=el===step||el.id==='halt'
  const intro=host.querySelector('.intents,.qactions,.planTop + .planField,.welcome-question')
  const extra=host.querySelector('.streetHelp p,.helpko,.explain,article > h2')
  feedback(el,guide?'':[...new Set([text(el),text(extra),text(intro)].filter(Boolean))].join('. ').slice(0,260))
 }).observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']})
 MichiAccess.auto=()=>auto
 if(auto)doc.dispatchEvent(new CustomEvent('michiNarration',{detail:true}))
 MichiAccess.cancelPending=()=>clearTimeout(timer)
})
