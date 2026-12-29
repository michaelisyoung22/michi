// Shared between Station, Asia Korea and the Asia preview. No voice data is stored here.
;(()=>{
 const words={
  en:['en-US','Where are you getting off?','Voice search','Listen','Say or type the station name, then select it from the results.','Your browser may send audio to its speech service. Use the microphone for this search?','Use mic','Cancel','Listening…','Stop','Voice search unavailable. Type a station name.','No speech detected. Try again or type the name.','Audio unavailable.','Check the name and choose a result.'],
  ko:['ko-KR','어느 역에서 내리세요?','음성 검색','안내 듣기','역 이름을 말하거나 입력한 뒤 검색 결과에서 선택하세요.','브라우저가 음성을 외부 음성 인식 서비스에 보낼 수 있어요. 이번 검색에 마이크를 사용할까요?','마이크 사용','취소','듣고 있어요…','정지','음성 검색을 사용할 수 없어요. 역 이름을 직접 입력하세요.','잘 들리지 않았어요. 다시 말하거나 직접 입력하세요.','음성을 재생할 수 없어요.','역 이름을 확인하고 검색 결과를 선택하세요.'],
  ja:['ja-JP','どの駅で降りますか？','音声検索','案内を聞く','駅名を話すか入力して、検索結果から駅を選んでください。','ブラウザが音声を外部の音声認識サービスに送信する場合があります。今回の検索でマイクを使いますか？','マイクを使う','キャンセル','聞き取り中…','停止','音声検索を利用できません。駅名を入力してください。','聞き取れませんでした。もう一度話すか入力してください。','音声を再生できません。','駅名を確認して検索結果から選んでください。'],
  zh:['zh-CN','您在哪一站下车？','语音搜索','听说明','说出或输入站名，再从结果中选择车站。','浏览器可能将音频发送至外部语音识别服务。本次搜索是否使用麦克风？','使用麦克风','取消','正在聆听…','停止','无法使用语音搜索，请输入站名。','未听清，请重试或输入站名。','无法播放语音。','请核对站名并选择搜索结果。'],
  hant:['zh-HK','您在哪一站下車？','語音搜尋','聽說明','說出或輸入站名，再從結果中選擇車站。','瀏覽器可能將音訊傳送至外部語音辨識服務。這次搜尋要使用麥克風嗎？','使用麥克風','取消','正在聆聽…','停止','無法使用語音搜尋，請輸入站名。','未聽清楚，請再試或輸入站名。','無法播放語音。','請核對站名並選擇搜尋結果。']
 }
 const icons=['<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/>','<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>','<rect x="5" y="5" width="14" height="14" rx="2"/>']
 const label=(button,i,text)=>{
  button.innerHTML='<svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[i]+'</svg>'
  button.append(text)
 }
 function attach(input){
  const language=document.documentElement.lang
  const w=words[/^zh-(Hant|HK|TW)/i.test(language)?'hant':language.split('-')[0]]||words.en
  const preview=!input.id
  const panel=document.createElement('section')
  panel.className='michi-welcome'
  panel.innerHTML='<img class="welcome-dog" width="54" height="82" alt=""><div class="welcome-copy"><p class="welcome-question"></p><div class="welcome-actions"><button type="button" class="welcome-mic"></button><button type="button" class="welcome-speak"></button></div></div><p class="welcome-status" role="status"></p><div class="welcome-consent" hidden><button type="button" class="welcome-allow"></button><button type="button" class="welcome-deny"></button></div>'
  const get=c=>panel.querySelector('.welcome-'+c)
  get('dog').src=(preview?'../':'')+'shiba0.webp'
  get('question').textContent=w[1]
  const mic=get('mic'),speak=get('speak'),status=get('status'),consent=get('consent'),allow=get('allow'),deny=get('deny')
  status.id='michi-voice-info'
  allow.setAttribute('aria-describedby',status.id)
  allow.textContent=w[6]
  deny.textContent=w[7]
  input.closest('label').before(panel)
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition
  let recognition,utterance,timeout
  function stop(message=''){
   clearTimeout(timeout)
   const active=recognition
   recognition=null
   try{active?.abort()}catch{}
   if(utterance){
    utterance=null
    window.speechSynthesis.cancel()
   }
   consent.hidden=true
   status.textContent=message
   label(mic,0,w[2])
   label(speak,1,w[3])
  }
  function cancel(){stop();mic.focus()}
  deny.onclick=cancel
  panel.onkeydown=e=>{if(e.key==='Escape')cancel()}
  mic.onclick=()=>{
   if(recognition||!consent.hidden)return cancel()
   stop()
   if(!SR||!window.isSecureContext){status.textContent=w[10];input.focus();return}
   status.textContent=w[5]
   consent.hidden=false
   allow.focus()
  }
  allow.onclick=()=>{
   if(consent.hidden)return
   stop(w[8])
   mic.focus()
   label(mic,2,w[9])
   try{
    const session=recognition=new SR()
    session.lang=w[0]
    session.continuous=false
    session.interimResults=false
    session.onresult=e=>{
     if(recognition!==session||!input.isConnected)return
     const value=e.results?.[e.resultIndex||0]?.[0]?.transcript?.trim()
     if(!value)return stop(w[11])
     stop()
     input.value=value
     input.dispatchEvent(new Event('input',{bubbles:true}))
     if(preview)input.closest('main').classList.add('typing')
     status.textContent=w[13]
    }
    session.onerror=e=>{if(recognition===session)stop(w[e.error==='no-speech'?11:10])}
    session.onend=()=>{if(recognition===session)stop(w[11])}
    timeout=setTimeout(()=>stop(w[11]),15000)
    session.start()
   }catch{stop(w[10])}
  }
  speak.onclick=()=>{
   if(utterance)return stop()
   stop(w[4])
   try{
    if(!window.speechSynthesis)throw Error()
    const u=utterance=new SpeechSynthesisUtterance(w[1]+' '+w[4])
    u.lang=w[0]
    label(speak,2,w[9])
    u.onend=()=>{if(utterance===u)stop()}
    u.onerror=()=>{if(utterance===u)stop(w[12]+' '+w[4])}
    speechSynthesis.speak(u)
   }catch{stop(w[12]+' '+w[4])}
  }
  input.addEventListener('input',()=>stop())
  input.addEventListener('focus',()=>{if(recognition||utterance||!consent.hidden)stop()})
  stop()
  return stop
 }
 let current,clean
 function sync(){
  if(current?.isConnected)return
  clean?.()
  clean=null
  current=document.querySelector('#launch #query14, main .panel label input[type=search]')
  if(current)clean=attach(current)
 }
 document.addEventListener('michiVoiceTakeover',()=>clean?.())
 addEventListener('pagehide',()=>clean?.())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clean?.()})
 // Watch direct replacements of the launch shell or the preview content, not search results.
 const observer=new MutationObserver(sync)
 observer.observe(document.body,{childList:true})
 const main=document.querySelector('main')
 if(main)observer.observe(main,{childList:true})
 sync()
})()
