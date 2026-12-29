// One session-scoped opt-in. No audio or transcripts are persisted by this controller.
;(()=>{
 const messages=[
 ['Auto voice input','For this tab, listen once when a field opens or receives focus. Your browser may send audio to its speech service.','Enable','Cancel','Listening starts in 3 seconds.','Listening…','Stop','Turn off auto input','Try again','Check the entry','No clear match. Try again or type.','Microphone unavailable. Check permissions or type.','Platform door, for example four dash two','Seven digit lift ID','Seconds','Sign text','Station or destination','Stopped','Voice input is unavailable in this browser. Type instead.'],
 ['자동 음성 입력','이 탭에서 입력칸이 열리거나 선택되면 한 번씩 듣습니다. 브라우저가 외부 음성 서비스로 소리를 보낼 수 있어요.','켜기','취소','3초 후 듣기 시작합니다.','듣고 있어요…','중지','자동 입력 끄기','다시 말하기','입력값을 확인하세요','잘 듣지 못했어요. 다시 말하거나 직접 입력하세요.','마이크 권한을 확인하거나 직접 입력하세요.','승강장 문 번호, 예를 들어 사 다시 이','승강기 번호 일곱 자리','남은 시간, 초 단위','표지판 내용','역 이름 또는 목적지','중지했어요','이 브라우저에서는 음성 인식을 지원하지 않아요. 직접 입력하세요.'],
 ['自動音声入力','このタブで入力欄を開くか選ぶと一度聞き取ります。ブラウザが音声を外部サービスに送る場合があります。','有効にする','キャンセル','3秒後に聞き取ります。','聞き取り中…','停止','自動入力をオフ','もう一度話す','入力を確認してください','もう一度話すか入力してください。','マイクの許可を確認するか入力してください。','ドア番号、例は四の二','エレベーター番号7桁','残り秒数','標識の文字','駅名または目的地','停止しました','音声入力非対応です。文字で入力してください。'],
 ['自动语音输入','在此标签页打开或选择输入框时听取一次。浏览器可能将语音发送至外部服务。','开启','取消','3秒后开始听取。','正在听…','停止','关闭自动输入','再说一次','请确认输入','请重说或手动输入。','请检查麦克风权限或手动输入。','车门编号，例如四杠二','电梯编号七位数','剩余秒数','标志文字','车站或目的地','已停止','不支持语音，请手动输入。'],
 ['自動語音輸入','在此分頁開啟或選取輸入欄時聆聽一次。瀏覽器可能將語音傳送到外部服務。','開啟','取消','3秒後開始聆聽。','聆聽中…','停止','關閉自動輸入','再說一次','請確認輸入','請重說或手動輸入。','請檢查麥克風權限或手動輸入。','車門編號，例如四槓二','升降機編號七位數','剩餘秒數','標誌文字','車站或目的地','已停止','不支援語音，請手動輸入。']]
 const lang=()=>/^zh-(Hant|HK|TW)/i.test(document.documentElement.lang)?4:({ko:1,ja:2,zh:3}[document.documentElement.lang.split('-')[0]]||0)
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition
 const key='michi.voice.tab.v1'
 let enabled=false,job=null,active=null,applying=false
 try{enabled=sessionStorage.getItem(key)==='on'}catch{}
 const selector='input:not([type]),input[type=text],input[type=search],input[type=number],textarea'
 const door=f=>f.id==='ocrResult12'&&f.placeholder==='5-2'||['door','dinput','adjacent12'].includes(f.id)
 function decimal(s){
  return s.replace(/[일이삼사오육칠팔구]?십[일이삼사오육칠팔구]?|[一二三四五六七八九]?十[一二三四五六七八九]?/g,m=>{
   const [a,b]=m.split(/[십十]/)
   return (a?digits(a):'1')+(b?digits(b):'0')
  })
 }
 const digits=s=>s.replace(/zero|one|two|three|four|five|six|seven|eight|nine|ten/gi,m=>'zero one two three four five six seven eight nine ten'.split(' ').indexOf(m.toLowerCase()))
  .replace(/[공영일이삼사오육칠팔구零一二三四五六七八九〇]/g,c=>Math.max(0,'영일이삼사오육칠팔구'.indexOf(c),'零一二三四五六七八九'.indexOf(c)))
 function parse(f,raw){
  let s=raw.normalize('NFKC').trim().replace(/[.。!?]$/,'')
  if(!s||s.length>180)return ''
  if(f.type==='search'||f.id==='sign'){
   const spelled=s.match(/^(엠|에이|비|씨|시|디|이|[a-z]{1,3})\s+((?:[공영일이삼사오육칠팔구0-9 ]+|(?:zero|one|two|three|four|five|six|seven|eight|nine| )+))$/i)
   if(spelled){
    const letter=({엠:'M',에이:'A',비:'B',씨:'C',시:'C',디:'D',이:'E'})[spelled[1]]||spelled[1].toUpperCase()
    const number=digits(spelled[2]).replace(/ /g,'')
    if(number.length<=3)return letter+number
   }
   const code=s.match(/^([a-z]{1,3})\s*(\d{1,3})$/i)
   return code?code[1].toUpperCase()+code[2]:s
  }
  s=digits(decimal(s).replace(/다시|대시|dash|hyphen|の|杠|槓|[-–—]/gi,'-')).replace(/\s/g,'')
  if(door(f)){
   s=s.replace(/^car/i,'').replace(/호차|号車|车厢|車廂|door/i,'-').replace(/번문$|번$|番ドア$|号门$|號門$/,'')
   const m=s.match(/^([1-9]|1[0-2])-?([1-4])$/)
   if(!m)return ''
   const cars=f.parentElement?.querySelectorAll('[data-car]').length
   if(cars&&(+m[1]>cars||!f.parentElement.querySelector('[data-num="'+m[2]+'"]')))return ''
   return m[1]+'-'+m[2]
  }
  if(f.id==='idFind')return /^\d{4}-?\d{3}$/.test(s)?s.replace('-',''):''
  if(f.id==='sec'){
   s=s.replace(/초$|秒$|seconds?$/i,'')
   return /^\d+$/.test(s)&&+s>0&&+s<=3600?s:''
  }
  if(f.id==='ocrResult12'){
   if(f.placeholder==='02:30'){
    const m=s.match(/^(\d{1,2})(?:분|:|minutes?)(\d{1,2})(?:초|秒|seconds?)?$/i)
    return m&&+m[1]<60&&+m[2]<60&&(+m[1]||+m[2])?m[1]+':'+m[2].padStart(2,'0'):''
   }
   return /^\d{4}-?\d{3}$/.test(s)?s:''
  }
  return raw.trim()
 }
 let nextId=0
 window.MichiFields={lang,selector,parse,disable:()=>mode(false)}
 const controls=new Map()
 function reflectMode(){document.documentElement.classList.toggle('auto-dictation',enabled)}
 reflectMode()
 function visible(f){
  const modal=Array.from(document.querySelectorAll('dialog[open]')).at(-1)
  return !document.hidden&&f.isConnected&&!f.disabled&&!f.readOnly&&!f.closest('[inert],[hidden],[aria-hidden=true],details:not([open])')&&(!modal||modal.contains(f))&&!!f.getClientRects().length&&getComputedStyle(f).visibility==='visible'
 }
 function paint(c,msg=''){
  const w=messages[lang()]
  c.count.textContent=''
  c.status.textContent=msg
  c.primary.textContent=w[!enabled?0:job?.c===c?6:8]
  c.off.textContent=w[7];c.off.hidden=!enabled
  c.yes.textContent=w[2];c.no.textContent=w[3]
 }
 function cancel(msg=''){
  const j=job;job=null
  if(!j)return
  clearTimeout(j.timer)
  if(j.speech)window.speechSynthesis?.cancel()
  try{j.rec?.abort()}catch{}
  paint(j.c,msg)
 }
 function mode(on){
  cancel();enabled=on;reflectMode()
  try{if(on)sessionStorage.setItem(key,'on');else sessionStorage.removeItem(key)}catch{}
  controls.forEach(c=>{c.confirm.hidden=true;paint(c)})
 }
 function say(j,message,then){
  const done=()=>{if(job!==j||!j.speech)return;j.speech=null;clearTimeout(j.timer);then()}
  try{
   const u=j.speech=new SpeechSynthesisUtterance(message)
   u.lang=j.locale;u.onend=done;u.onerror=done
   j.timer=setTimeout(()=>{if(job===j){cancel(messages[lang()][17])}},18000)
   speechSynthesis.speak(u)
  }catch{j.speech=null;clearTimeout(j.timer);then()}
 }
 function begin(c){
  const f=c.f,w=messages[lang()]
  if(!enabled||!visible(f))return
  cancel()
  if(!SR||!isSecureContext){mode(false);paint(c,w[18]);return}
  document.dispatchEvent(new Event('michiVoiceTakeover'))
  const j=job={c,locale:['en-US','ko-KR','ja-JP','zh-CN','zh-HK'][lang()],original:f.value}
  const valid=()=>job===j&&visible(f)&&f.value===j.original&&enabled
  const field=door(f)?w[12]:f.id==='idFind'||f.id==='ocrResult12'&&f.placeholder==='2268-770'?w[13]:f.id==='sec'?w[14]:f.id==='ocrResult12'?w[15]+' '+f.placeholder:f.id==='sign'?w[15]:f.getAttribute('aria-label')||f.placeholder||w[16]
  const prompt=field+'. '+w[4]
  paint(c,prompt)
  say(j,prompt,()=>{
   let left=3
   function tick(){
    if(!valid()){if(job===j)cancel();return}
    if(left){c.count.textContent=left--;j.timer=setTimeout(tick,1000);return}
    c.count.textContent=''
    try{
     const r=j.rec=new SR()
     r.lang=j.locale;r.continuous=false;r.interimResults=false
     r.onstart=()=>{if(valid())paint(c,w[5]);else if(job===j)cancel()}
     r.onerror=e=>{
      if(job!==j)return
      if(e.error==='no-speech'||e.error==='aborted')cancel(w[10])
      else{mode(false);paint(c,w[11])}
     }
     r.onend=()=>{if(job===j)cancel(w[10])}
     r.onresult=e=>{
      if(!valid()){if(job===j)cancel();return}
      const result=e.results?.[e.resultIndex||0]
      if(result?.isFinal===false)return
      const v=parse(f,result?.[0]?.transcript||'')
      if(!v||(f.maxLength>0&&v.length>f.maxLength)){cancel(w[10]);return}
      clearTimeout(j.timer);j.rec=null;r.onend=r.onerror=r.onresult=null;try{r.abort()}catch{}
      j.done=true;applying=true
      try{
       f.value=v
       if(f.matches('main .panel input[type=search]'))f.closest('main').classList.add('typing')
       f.dispatchEvent(new Event('input',{bubbles:true}))
      }finally{applying=false}
      if(job!==j)return
      if(!visible(f))return cancel()
      const value=door(f)?v.replace('-',[' dash ',' 다시 ',' の ',' 杠 ',' 槓 '][lang()]):f.id==='idFind'?v.split('').join(' '):v
      const msg=value+'. '+w[9]
      paint(c,msg);say(j,msg,()=>cancel(msg))
     }
     j.timer=setTimeout(()=>{if(job===j)cancel(w[10])},15000)
     r.start()
    }catch{mode(false);paint(c,w[11])}
   }
   tick()
  })
 }
 function mount(f){
  const box=document.createElement('div')
  box.className='voice-entry'
  box.innerHTML='<button type="button"></button><button type="button"></button><span aria-hidden="true"></span><div role="status" aria-atomic="true"></div><div hidden><button type="button"></button><button type="button"></button></div>'
  const [primary,off,count,status,confirm]=box.children,[yes,no]=confirm.children
  const c={box,f,primary,off,count,status,confirm,yes,no}
  status.id='dictation-info-'+(++nextId)
  yes.setAttribute('aria-describedby',status.id)
  primary.setAttribute('aria-describedby',status.id)
  if(f.id)primary.setAttribute('aria-controls',f.id)
  const anchor=f.closest('.searchbox,label')||f
  anchor.after(box)
  if(f.id==='ocrResult12')f.setAttribute('aria-label',messages[lang()][15]+' '+f.placeholder)
  if(!f.getAttribute('aria-label')&&!f.labels?.length)f.setAttribute('aria-label',door(f)?messages[lang()][12]:f.placeholder||messages[lang()][16])
  primary.onclick=()=>{
   const w=messages[lang()]
   if(!SR||!isSecureContext)return paint(c,w[18])
   if(!enabled)document.dispatchEvent(new Event('michiVoiceTakeover'))
   if(enabled)return job?.c===c?cancel(w[17]):begin(c)
   paint(c,w[1]);confirm.hidden=false;yes.focus()
  }
  no.onclick=()=>{confirm.hidden=true;paint(c);primary.focus()}
  yes.onclick=()=>{mode(true);primary.focus();begin(c)}
  off.onclick=()=>{mode(false);primary.focus();paint(c,messages[lang()][17])}
  controls.set(f,c);paint(c)
  return c
 }
 function sync(){
  if(document.hidden)return
  const fields=[...document.querySelectorAll(selector)].filter(visible)
  for(const [f,c] of controls)if(!fields.includes(f)||!c.box.isConnected){
   if(job?.c===c)cancel()
   controls.delete(f);c.box.remove()
  }
  if(job&&job.original!==job.c.f.value&&!job.done)cancel()
  const fresh=fields.filter(f=>!controls.has(f))
  fresh.forEach(mount)
  const next=fresh.at(-1)||fields.find(f=>f===document.activeElement)||fields.at(-1)
  if(!next){active=null;return}
  if(active!==next&&fresh.length){active=next;if(enabled)begin(controls.get(next))}
 }
 let queued=false
 function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;sync()})}}
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden','disabled','inert']})
 document.addEventListener('focusin',e=>{
  const f=e.target
  if(f.closest('.voice-entry'))return
  if(job&&f!==job.c.f)cancel()
  if(!f.matches(selector))return
  active=f
  if(enabled&&job?.c.f!==f&&visible(f))begin(controls.get(f)||mount(f))
 },true)
 document.addEventListener('beforeinput',()=>cancel(),true)
 document.addEventListener('input',()=>{if(!applying)cancel()},true)
 document.addEventListener('click',e=>{if(!e.target.closest('.voice-entry')&&e.target!==job?.c.f&&e.target.closest('label')?.control!==job?.c.f)cancel()},true)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'||e.target===job?.c.f&&e.key==='Enter')cancel()},true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();else schedule()})
 window.addEventListener('pagehide',()=>cancel())
 schedule()
})()
