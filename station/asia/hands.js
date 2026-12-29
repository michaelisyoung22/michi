/* Command compiler adapted from TalAter/annyang v3.1.1, MIT, commit 616fb0e9.
The MIT License (MIT)

Copyright (c) 2024 Tal Ater

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

Copyright (c) 2010-2024 Jeremy Ashkenas, DocumentCloud

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.
*/
;(()=>{
// The command matching code is a modified version of Backbone.Router by Jeremy Ashkenas, under the MIT license.
const optionalParam = /\s*\((.*?)\)\s*/g;
const optionalRegex = /(\(\?:[^)]+\))\?/g;
const namedParam = /(\(\?)?:\w+/g;
const splatParam = /\*\w+/g;
const escapeRegExp = /[{}[\]+?.\\^$|]/g;
const commandToRegExp = (command) => {
  const parts = command.split(/([:*]\w+)/);
  const last = parts.length - 1;
  const ending = parts[last].replace(/[.!?]+$/, '');
  // Only relax sentence endings after literal text, never after a captured value
  // or an optional suffix that could disappear and expose a capture.
  const literalEnding = /\S/.test(ending) && (last === 0 || !ending.trimEnd().endsWith(')'));
  if (literalEnding) parts[last] = ending;
  const parsedCommand = parts
    .map((part, index) =>
      index % 2 ? part : part.replace(escapeRegExp, '\\$&').replace(/([\p{L}\p{N}]),?(?=\s+[\p{L}\p{N}])/gu, '$1,?')
    )
    .join('')
    .replace(optionalParam, '(?:$1)?')
    .replace(namedParam, (match, optional) => {
      return optional ? match : '([^\\s]+)';
    })
    .replace(splatParam, '(.*?)')
    .replace(optionalRegex, '\\s*$1?\\s*');
  return new RegExp(`^${parsedCommand}${literalEnding ? '[.!?]*' : ''}$`, 'iu');
};
// Only hard-coded command templates are compiled. Page labels are compared as plain text.
const phraseLists={
 stop:'핸즈프리 종료|음성 명령 종료|그만 듣기|마이크 끄기|정지|중지|stop listening|stop|hands free off|音声操作終了|停止|结束语音|結束語音',
 yes:'확인|실행|confirm|確認|确认|確定|确定',
 no:'취소|아니요|cancel|キャンセル|取消',
 help:'도움말|사용법|help|ヘルプ|帮助|幫助',
 list:'목록|목록 읽기|메뉴|list|options|一覧|菜单|選單',
 more:'다음 목록|more|next list|次の一覧|下一组|下一組',
 less:'이전 목록|previous list|前の一覧|上一组|上一組',
 read:'다시 듣기|화면 읽기|다시|repeat|read screen|もう一度|重读|重讀',
 pick:'선택 :index|:index 번째|:index 번 선택|select :index|option :index|選択 :index|选择 :index|選擇 :index',
 type:'입력 *value|검색 *value|search *value|type *value|入力 *value|输入 *value|輸入 *value'
}
const commands=Object.entries(phraseLists).flatMap(([key,s])=>s.split('|').map(pattern=>[key,commandToRegExp(pattern)]))
const aliases=[
 ['qlift lifts lift','승강기|엘리베이터|승강기 찾기|엘리베이터 찾기|lift|find a lift|elevator|エレベーター|电梯|升降機'],
 ['qtransfer transfer','갈아타기|환승|transfer|乗り換え|换乘|轉乘'],
 ['qexit out','출구|밖으로 나가기|exit|exit station|出口|出站'],
 ['start go qstart','시작|길 안내|길안내 시작|안내 시작|start|start route|案内開始|开始|開始'],
 ['qconfirm next','다음|다음 단계|next|next step|次へ|下一步'],
 ['qprevious back prev','이전|뒤로|previous|back|戻る|上一步'],
 ['close','닫기|close|閉じる|关闭|關閉'],
 ['dapply','위치 설정|이 위치로 보기|set location|位置設定|设置位置|設定位置'],
 ['staff','도움 요청|직원에게 보여주기|ask staff|staff|駅員|员工|職員'],
 ['qcorrect','위치 보정|correct location|位置修正|位置校正'],
 ['qskip','번호 모름|경로만 보기|preview only|unknown door|番号不明|不知道编号|不知道編號'],
 ['qmap model','지도|지도 보기|3d|show map|map|地図|地图|地圖'],
 ['quick','간편 안내|quick guide|かんたん案内|简明指引|簡明指引'],
 ['dest','도착역|목적지|destination|目的地'],
 ['home','홈|home|ホーム|首页|首頁']
]
const words=[
 ['Hands-free','For this session your browser may send speech to its provider. On supported devices the microphone listens during prompts. Say “stop listening” to end.','Enable','Cancel','Listening in 3 seconds.','Listening','Say a station name, or say help.','Say a label or select one, select two. Say more, repeat, or stop listening.','Say confirm or cancel.','Check the location before confirming.','No match.','More','Stopped','Check microphone and speech permissions.','Repeat','Stop','Say type, then the value.','Voice unavailable. Use touch or the keyboard.','Start voice control'],
 ['핸즈프리','이용 중 브라우저가 음성을 외부 서비스로 보낼 수 있어요. 지원 기기에서는 안내 중에도 마이크가 켜져요. “핸즈프리 종료”라고 말하면 멈춥니다.','켜기','취소','3초 후 듣기 시작합니다.','듣고 있어요','역 이름을 말하세요. 사용법은 도움말이라고 말하세요.','버튼 이름이나 선택 일, 선택 이처럼 말하세요. 다음 목록, 다시 듣기, 핸즈프리 종료도 가능합니다.','확인 또는 취소라고 말하세요.','위치와 방면을 확인한 뒤 진행하세요.','일치하는 항목이 없어요.','다음 목록','중지됨','마이크와 음성 권한을 확인하세요.','다시 듣기','종료','입력이라고 말한 뒤 값을 말하세요.','음성을 사용할 수 없어요. 터치나 키보드를 이용하세요.','음성 명령 시작'],
 ['音声操作','ブラウザが外部に音声を送信する場合があります。対応端末では案内中も聞き取ります。停止で終了します。','開始','キャンセル','3秒後に聞き取ります。','聞き取り中','駅名をどうぞ。','ボタン名、選択 1、次の一覧、もう一度、停止と言えます。','確認またはキャンセル。','現在地と方向を確かめてください。','一致しません。','次の一覧','停止','マイクの許可を確認してください。','もう一度','停止','入力に続けて話してください。','音声非対応です。直接入力してください。','音声操作開始'],
 ['语音操作','浏览器可能发送语音至外部服务。支持的设备在播报时也会听取。说停止即可结束。','开启','取消','3秒后开始听取。','正在听','请说站名。','请说按钮名、选择一、下一组、重读或停止。','请说确认或取消。','请核对位置和方向。','未匹配。','下一组','已停止','请检查麦克风权限。','重读','停止','请说输入和值。','不支持语音，请手动输入。','开始语音操作'],
 ['語音操作','瀏覽器可能傳送語音至外部服務。支援的裝置在播報時也會聆聽。說停止即可結束。','開啟','取消','3秒後開始聆聽。','聆聽中','請說站名。','請說按鈕名稱、選擇一、下一組、重讀或停止。','請說確認或取消。','請核對位置和方向。','未匹配。','下一組','已停止','請檢查麥克風權限。','重讀','停止','請說輸入和值。','不支援語音，請手動輸入。','開始語音操作']
]
const api=window.MichiFields
if(!api)return
const tr=i=>words[api.lang()][i]
const clean=t=>String(t||'').replace(/\s+/g,' ').trim()
const norm=s=>clean(s).normalize('NFKC').toLowerCase().replace(/[\s.?!。！？,，·]/g,'')
const ordinal=input=>{
 const s=norm(input).replace(/^(?:번호|number|option|第)/,'').replace(/(?:번째선택|번째|번선택|번|番目|番|ばん|号|號|个|個)$/,'')
 return ['1|일|하나|한|첫|one|first|一|いち|壱','2|이|둘|두|two|second|二|に|两|兩','3|삼|셋|세|three|third|三|さん','4|사|넷|네|four|fourth|四|よん|し','5|오|다섯|five|五|ご','6|육|여섯|six|六|ろく'].findIndex(v=>v.split('|').includes(s))
}
const resultTitle=b=>b.dataset.hfStation||((b.closest('#results,.stationrow,#matches'))?clean(b.querySelector('b,strong')?.textContent):'')
const marked=()=>document.querySelectorAll('[data-hf-number]').forEach(b=>delete b.dataset.hfNumber)
function expanded(b){
 for(let d=b.closest('details:not([open])');d;d=d.parentElement?.closest('details:not([open])')){
  if(!d.querySelector(':scope > summary')?.contains(b))return false
 }
 return true
}
const shown=b=>!!b?.isConnected&&expanded(b)&&!b.disabled&&b.getAttribute('aria-disabled')!=='true'&&!b.closest('[hidden],[inert],[aria-hidden=true],.voice-entry,.hf,.michi-welcome,.hf-launch')&&!!b.getClientRects().length&&getComputedStyle(b).visibility==='visible'
const root=()=>[...document.querySelectorAll('dialog[open]')].at(-1)||document.querySelector('#launch')||document.body
const caption=b=>resultTitle(b)||(b.id==='dinput'?['Door number','승강장 문 번호','ドア番号','车门编号','車門編號'][api.lang()]:clean(b.getAttribute('aria-label')||b.innerText||b.title||b.labels?.[0]?.innerText||b.placeholder||b.id))
const act=b=>b.dataset.act||b.dataset.ride||''
const visibleInputs=()=>[...root().querySelectorAll(api.selector)].filter(f=>shown(f)&&!f.readOnly)
function buttons(){
 const items=[...root().querySelectorAll('button,summary,input[type=checkbox],[role=button]')].filter(b=>shown(b)&&caption(b))
 const directional=items.some(b=>act(b).startsWith('ddir:')&&b.getAttribute('aria-pressed')==='true')
 const weight=b=>act(b).startsWith('go-')?-8:b.closest('#intent,#matches,.railPicker form')?-5:['next','start','dapply','qconfirm'].includes(act(b))?-3:act(b).startsWith('ddir:')&&!directional?-2:b.closest('#results,#matches,.railPicker form,#intent,.liftCues,.intents,.qactions')?0:
  /^(qlift|next|start|dapply|qconfirm|qline:.*|qout:.*|dline:.*|ddir:.*)$/.test(act(b))?1:2
 return items.sort((a,b)=>weight(a)-weight(b))
}
let offered=[],more=false,serial=false,listenWatch,echoRetry=0,firstTimer
const confirmHint=()=>['1, confirm. 2, cancel.','1번 확인. 2번 취소.','1番、確認。2番、キャンセル。','1号确认，2号取消。','1號確認，2號取消。'][api.lang()]
const pageHint=()=>[more?'5 '+tr(11):'',page?['6 previous list','6 이전 목록','6 前の一覧','6 上一组','6 上一組'][api.lang()]:''].filter(Boolean).join('. ')

let running=false,seq=0,rec,timer,watch,spoken,pending=null,page=0,miss=0
const bar=document.createElement('section')
bar.className='hf'
bar.innerHTML='<div role="status" aria-live="polite"></div><div><button type="button"></button><button type="button"></button></div>'
const [status,tools]=bar.children,[left,right]=tools.children
const muted=new Map()
function quietResults(){
 for(const el of root().querySelectorAll('#results[aria-live]')){
  if(!muted.has(el))muted.set(el,el.getAttribute('aria-live'))
  el.setAttribute('aria-live','off')
 }
}
function attach(){
 const host=root()
 if(bar.parentElement!==host)host.append(bar)
}
function cancel(){
 seq++;clearTimeout(firstTimer);clearTimeout(listenWatch);clearTimeout(timer);clearTimeout(watch)
 const r=rec;rec=null
 if(r){r.onresult=r.onerror=r.onend=r.onstart=null;try{r.abort()}catch{}}
 if(spoken){spoken=null;window.speechSynthesis?.cancel()}
}
function halt(reason){
 for(const [el,value] of muted)el.setAttribute('aria-live',value)
 muted.clear();marked();offered=[];cancel();running=false;pending=null;page=miss=0
 document.documentElement.classList.remove('hf-active')
 if(!reason){bar.remove();return}
 attach();status.textContent=reason;left.textContent=tr(18);right.textContent=tr(3)
 left.onclick=consent;right.onclick=()=>halt()
}
function consent(){
 if(running)return
 attach();status.textContent=tr(1);status.id='hf-permission'
 left.textContent=tr(2);right.textContent=tr(3);left.setAttribute('aria-describedby',status.id)
 left.onclick=start;right.onclick=()=>halt();left.focus()
}
function start(){
 if(!window.isSecureContext||!(window.SpeechRecognition||window.webkitSpeechRecognition)||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return halt(tr(17))
 api.disable()
 document.dispatchEvent(new Event('michiVoiceTakeover'))
 serial=false;running=true;document.documentElement.classList.add('hf-active')
 left.removeAttribute('aria-describedby');left.textContent=tr(14);right.textContent=tr(15)
 right.onclick=()=>halt();left.onclick=()=>cycle(describe())
 cycle(describe(),true)
}
function describe(){
 if(pending)return pending.label+'. '+confirmHint()
 marked();more=false
 quietResults()
 const scope=root()
 const cue=scope.querySelector('.liftCues section,.directions article,.quickGuide section,.guide,.railLeg,.steptext,#halt')
 const summary=clean(cue?.dataset.read||cue?.innerText||scope.querySelector('h2,h1')?.innerText)
 const f=visibleInputs().at(-1)
 if(f&&!f.value&&f.type==='search'&&!page&&!scope.querySelector('#results button')){offered=[];return tr(6)}
 const all=buttons()
 const hits=all.filter(b=>b.dataset.hfStation||(b.closest('#results')&&resultTitle(b)))
 if(!hits.length&&f?.type==='search'&&f.value&&scope.querySelector('#results')&&!all.some(b=>b.closest('#results'))){
  offered=[]
  return ['No results. Say another station.','검색 결과가 없어요. 다른 역을 말하세요.','該当なし。別の駅名をどうぞ。','未找到，请说其他站名。','找不到，請說其他站名。'][api.lang()]
 }
 const list=hits.length?hits:all
 if(page*4>=list.length)page=0
 more=list.length>(page+1)*4
 const group=list.slice(page*4,page*4+4)
 if(page)group[0]?.scrollIntoView({block:'center',behavior:'instant'})
 offered=group.map((b,i)=>{
  const title=caption(b)
  let label=title
  b.dataset.hfNumber=i+1
  if(hits.length){
   if(hits.some(x=>x!==b&&caption(x)===title)){
    const detail=b.dataset.hfDetail||clean(b.querySelector('small')?.textContent).split(' · ')[0]
    if(detail)label+=' '+detail
   }
  }
  return {b,title,key:act(b),label}
 })
 const entries=offered.map(({label},i)=>(i+1)+['. ','번, ','番、','号，','號，'][api.lang()]+label.slice(0,64))
 if(hits.length){
  const hint=['Say a number.','번호를 말하세요.','番号をどうぞ。','请说编号。','請說編號。'][api.lang()]
  return [...entries,pageHint(),hint].filter(Boolean).join('. ')
 }
 const prompt=f&&!f.value?(caption(f)+' '+tr(16)):''
 return [summary.slice(0,220),prompt,...entries,pageHint()].filter(Boolean).join('. ')||tr(7)
}
function cycle(message,first=false){
 cancel()
 if(!running||document.hidden)return halt()
 attach()
 const token=seq,locale=['en-US','ko-KR','ja-JP','zh-CN','zh-HK'][api.lang()]
 const verbal=message.replace(/\bB(\d+)F?\b/g,(_,n)=>['basement level '+n,'지하 '+n+'층','地下'+n+'階','地下'+n+'层','地下'+n+'層'][api.lang()]).replace(/\b(\d{1,2})-(\d)\b/g,(_,a,b)=>a+[' dash ',' 다시 ',' の ',' 杠 ',' 槓 '][api.lang()]+b)
 const msg=(first?tr(4)+' ':'')+verbal
 echoRetry=0
 status.textContent=msg;status.scrollTop=0
 const ready=()=>{
  if(token!==seq)return
  if(rec){
   status.textContent=tr(5)+(pending?' · '+confirmHint():pageHint()?' · '+pageHint():'')
   arm(token)
  }else if(!first||firstTimer===null)timer=setTimeout(()=>listen(token,locale,''),250)
 }
 try{
  window.MichiAccess?.cancelPending?.()
  speechSynthesis.cancel()
  const chunks=msg.match(/.{1,95}(?:\s|[。！？]|$)|.{1,95}/gu)||[msg]
  function play(){
  const u=spoken=new SpeechSynthesisUtterance(chunks.shift())
  u.lang=locale
  u.onend=()=>{
   if(!running||token!==seq||spoken!==u)return
   spoken=null;clearTimeout(watch)
   if(chunks.length)return play()
   ready()
  }
  u.onerror=()=>{
   if(token!==seq||spoken!==u)return
   spoken=null;clearTimeout(watch)
   if(rec){serial=true;return ready()}
   halt(tr(17))
  }
  watch=setTimeout(()=>halt(tr(17)),50000)
  speechSynthesis.speak(u)
  }
  if(first)firstTimer=setTimeout(()=>{
   firstTimer=null
   if(token===seq)listen(token,locale,spoken?msg:'')
  },3000)
  play()
  if(!first&&!serial&&spoken)listen(token,locale,msg)
 }catch{halt(tr(17))}
}
function arm(token){
 clearTimeout(listenWatch)
 listenWatch=setTimeout(()=>{if(token===seq)halt(tr(12))},16000)
}
function listen(token,locale,prompt){
 if(!running||token!==seq||document.hidden||rec)return
 let r
 try{r=rec=new (window.SpeechRecognition||window.webkitSpeechRecognition)()}
 catch{return halt(tr(17))}
 const current=()=>running&&token===seq&&rec===r&&!document.hidden
 const release=()=>{
  rec=null;clearTimeout(listenWatch)
  r.onresult=r.onend=r.onerror=r.onstart=null
  try{r.abort()}catch{}
 }
 // Keep reading on browsers that cannot capture during speech.
 function fallback(){
  release();serial=true
  if(!spoken)timer=setTimeout(()=>listen(token,locale,''),300)
 }
 function interrupt(){
  if(!spoken)return
  spoken=null;clearTimeout(watch)
  speechSynthesis.cancel()
  status.textContent=tr(5)
  arm(token)
 }
 r.lang=locale;r.continuous=false;r.interimResults=true;r.maxAlternatives=3
 r.onstart=()=>{if(current()&&!spoken){status.textContent=tr(5)+(pending?' · '+confirmHint():pageHint()?' · '+pageHint():'');arm(token)}}
 r.onresult=e=>{
  if(!current())return
  const result=e.results?.[e.resultIndex||0]
  let raw=clean(result?.[0]?.transcript)
  const key=norm(raw)
  // Drop prompt echoes. Short numbers may interrupt, but never execute interim results.
  const echo=prompt&&key&&(key.length>=8||key===norm(prompt))&&ordinal(raw)<0&&norm(prompt).includes(key)&&
    !commands.some(([,re])=>re.test(raw))&&!offered.some(x=>norm(x.label)===key||norm(x.label).split("방면")[0]===key)
  if(echo){
   if(result?.isFinal!==false){
    release()
    if(!spoken)timer=setTimeout(()=>listen(token,locale,''),200)
    else if(++echoRetry<3)timer=setTimeout(()=>{if(spoken)listen(token,locale,prompt)},140)
   }
   return
  }
  if(result?.isFinal===false){if(key)interrupt();return}
  if(!pending&&offered.length&&/^(?:이리|원|won|too|to|for|いっ)$/i.test(key)){
   const alt=Array.from(result).slice(1).find(a=>offered[ordinal(a.transcript)])
   if(alt)raw=clean(alt.transcript)
  }
  cancel()
  if(!raw||raw.length>160)return fail()
  handle(raw)
 }
 r.onend=()=>{if(current())spoken?fallback():fail()}
 r.onerror=e=>{
  if(!current())return
  if(prompt&&(spoken||e.error!=='no-speech')&&['audio-capture','aborted','no-speech'].includes(e.error))return fallback()
  if(e.error==='no-speech')fail()
  else halt(tr(13))
 }
 try{if(!spoken)arm(token);r.start()}catch{prompt?fallback():halt(tr(13))}
}
function fail(){
 if(++miss>=3)return halt(tr(12)+' · '+tr(10))
 cycle(tr(10)+' '+describe())
}
function after(fn){
 cancel();page=miss=0;pending=null
 const token=seq
 fn()
 if(!running||token!==seq)return
 timer=setTimeout(()=>{if(running&&token===seq)cycle(describe())},520)
}
function suggest(b,value){
 const label=value===undefined?(offered.find(x=>x.b===b)?.label||caption(b)):caption(b)+' '+value.replace('-', [' dash ',' 다시 ',' の ',' 杠 ',' 槓 '][api.lang()])
 marked()
 pending={b,value,label,host:root(),previous:b.value,action:act(b),title:caption(b)}
 miss=0
 b.scrollIntoView({block:'center',behavior:'instant'})
 cycle(label+'. '+(/^(qconfirm|dapply|start|next|go)$/.test(act(b))?tr(9)+' ':'')+confirmHint())
}
function accept(){
 const p=pending
 pending=null
 if(!p||!shown(p.b)||p.host!==root()||p.action!==act(p.b)||p.title!==caption(p.b)||p.previous!==p.b.value)return fail()
 after(()=>{
  if(p.value!==undefined){
   p.b.value=p.value
   p.b.dispatchEvent(new Event('input',{bubbles:true}))
  }else p.b.click()
 })
}
function handle(raw){
 raw=raw.replace(/[.。!?！？]+$/u,'').trim()
 const s=norm(raw)
 if(['핸즈프리종료','마이크끄기','그만듣기','stoplistening','stop','중지','정지','停止'].includes(s))return halt()
 let cmd,arg
 for(const [key,re] of commands){
  const match=re.exec(raw)||re.exec(raw.replace(/^(선택|选择|選擇|選択|검색|입력|入力|输入|輸入)(?=\S)/,'$1 '))
  if(match){cmd=key;arg=match[1];break}
 }
 if(cmd==='stop')return halt()
 if(cmd==='help')return cycle(tr(7)+(pending?' '+confirmHint():''))
 if(cmd==='no'){if(!pending)page=0;pending=null;return cycle(describe())}
 if(cmd==='read')return cycle(describe())
 const number=ordinal(cmd==='pick'?arg:s)
 if(pending){
  if(number===1){pending=null;return cycle(describe())}
  return cmd==='yes'||number===0?accept():fail()
 }
 if(number===4&&more)cmd='more'
 if(number===5&&page)cmd='less'
 if(cmd==='yes')return fail()
 const all=buttons()
 if(cmd==='list'||cmd==='more'||cmd==='less'){
  page=cmd==='list'?0:Math.max(0,page+(cmd==='more'?1:-1))
  return cycle(describe())
 }
 const pick=cmd==='pick'?ordinal(arg.replace(/번$/,'')):ordinal(s.replace(/번째$|번째선택$/,''))
 const numbered=offered.length>0
 if(cmd==='pick'||(pick>=0&&numbered)){
  const item=offered[pick]
  if(!item||!all.includes(item.b)||item.key!==act(item.b)||item.title!==caption(item.b))return fail()
  return suggest(item.b)
 }
 const koNumber=t=>t.replace(/^[일이삼사오육칠팔구]/,v=>'영일이삼사오육칠팔구'.indexOf(v))
 const alias=aliases.find(([,v])=>v.split('|').some(t=>norm(t)===s))
 const matches=all.filter(b=>{
  if(alias&&all.some(x=>alias[0].split(' ').includes(act(x))))return alias[0].split(' ').includes(act(b))
  if(norm(caption(b))===s||offered.some(x=>x.b===b&&norm(x.label)===s))return true
  if(act(b).startsWith('qout:'))return koNumber(s)===act(b).slice(5)+'번출구'||s==='exit'+act(b).slice(5)
  if(act(b).startsWith('qline:')){
   const target=norm(b.innerText).split('방면')[0]
   const station=target.replace(/역$/,'')
   const spokenName=s.replace(/방면$/,'').replace(/역$/,'')
   return station===spokenName||act(b).split(':')[1]+'호선'+station===koNumber(spokenName)
  }
  if(act(b).startsWith('dline:'))return koNumber(s)===act(b).split(':')[1]+'호선'
  if(act(b).startsWith('ddir:'))return norm(caption(b)).split('방면')[0]===s
  return false
 })
 if(matches.length===1&&cmd!=='type')return suggest(matches[0])
 if(matches.length>1||alias)return fail()
 const fs=visibleInputs()
 const f=fs.at(-1)
 if(!f||(!cmd&&f.value&&f.type==='search'&&offered.some(x=>x.b.closest('#results'))))return fail()
 const v=api.parse(f,cmd==='type'?arg:raw)
 if(!v||(f.maxLength>0&&v.length>f.maxLength))return fail()
 if(f.type!=='search')return suggest(f,v)
 after(()=>{
  f.value=v
  if(f.matches('main .panel input'))f.closest('main').classList.add('typing')
  f.dispatchEvent(new Event('input',{bubbles:true}))
 })
}
function mount(){
 const host=document.querySelector('.michi-welcome')
 if(!host||host.querySelector('.hf-launch'))return
 const b=document.createElement('button')
 b.className='hf-launch';b.type='button';b.textContent=tr(0);b.onclick=consent
 host.append(b)
}
new MutationObserver(mount).observe(document.body,{childList:true,subtree:true})
mount()
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
window.addEventListener('pagehide',()=>halt())
document.addEventListener('keydown',e=>{if(e.key==='Escape')halt()},true)
document.addEventListener('pointerdown',e=>{if(running&&!bar.contains(e.target))halt()},true)
document.addEventListener('click',e=>{if(running&&e.isTrusted&&!bar.contains(e.target))halt()},true)
document.addEventListener('beforeinput',e=>{if(running&&e.isTrusted)halt()},true)
})()
