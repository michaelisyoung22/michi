// 홈 화면 설치 안내와 오프라인 저장. 저장소 등록 없이 안드로이드와 아이폰에서 앱처럼 연다
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone
if('serviceWorker' in navigator&&import.meta.env.PROD)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
const seen=()=>{try{return localStorage.getItem('daytrip.install')}catch{return '1'}}
function show(text,action){
 if(standalone||seen()||document.querySelector('#install'))return
 const box=document.createElement('aside');box.id='install'
 box.innerHTML='<b>홈 화면에 Daytrip 추가</b><span></span><div><button class="no">나중에</button></div>'
 box.querySelector('span').textContent=text
 const close=()=>{box.remove();try{localStorage.setItem('daytrip.install','1')}catch{}}
 box.querySelector('.no').onclick=close
 if(action){const go=document.createElement('button');go.className='go';go.textContent='설치';go.onclick=async()=>{close();await action()};box.querySelector('div').append(go)}
 document.body.append(box)
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();setTimeout(()=>show('스토어 없이 바로 설치되고 전체 화면으로 열립니다.',()=>e.prompt()),6000)})
if(ios&&!standalone)setTimeout(()=>show('Safari 아래쪽 공유 버튼을 누른 뒤 ‘홈 화면에 추가’를 선택하세요. 전체 화면 앱으로 열립니다.'),6000)
// 기기의 뒤로가기는 앱을 끄지 않고 열린 창과 거리 화면을 먼저 닫는다
let guard=false
addEventListener('pointerdown',()=>{if(!guard){guard=true;history.pushState({daytrip:1},'')}})
addEventListener('popstate',()=>{guard=false;if(window.closePanel?.()){guard=true;history.pushState({daytrip:1},'')}})
