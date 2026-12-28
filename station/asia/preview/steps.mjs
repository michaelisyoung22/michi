// Streaming adaptation of node-pedometer © 2016 Maximilian Bügler (MIT).
// See PEDOMETER-LICENSE.txt. Estimates movement only. No position inference.
export function detector(){
 const samples=[]
 let peak=-Infinity,run=0,total=0
 return (a,time)=>{
  if(!a||![a.x,a.y,a.z,time].every(Number.isFinite))return null
  if(samples.length && time<=samples.at(-1).time)return total
  const value=Math.hypot(a.x,a.y,a.z)-9.81
  samples.push({value,time})
  while(samples[0].time<time-1000||samples.length>200)samples.shift()
  if(samples.length<3)return total
  const mid=samples.at(-2)
  if(mid.value<samples.at(-3).value||mid.value<=value||mid.time-peak<=300)return total
  const max=Math.min(8,Math.max(...samples.map(x=>x.value)))
  const mean=samples.reduce((n,s)=>n+s.value,0)/samples.length
  if(mid.value>Math.max(2,max*.5+mean)&&mid.value<8){
   run=mid.time-peak<950?run+1:1
   peak=mid.time
   if(run>=3)total+=run===3?3:1
  }
  return total
 }
}
const labels=[
 ['Count steps','Stop','Estimated steps','Motion unavailable. Check signs manually.','On device only. No position tracking.'],
 ['걸음 측정 시작','정지','추정 걸음 수','동작 감지 불가 · 표지판을 직접 확인하세요.','기기 안에서만 계산하며 위치를 추적하지 않습니다.'],
 ['歩数を測る','停止','推定歩数','利用不可。案内表示を確認してください。','端末内で計算します。位置追跡は行いません。'],
 ['开始计步','停止','估计步数','无法计步，请查看指示牌。','仅在本机计算，不追踪位置。'],
 ['開始計步','停止','估計步數','無法計步，請查看指示牌。','僅在本機計算，不追蹤位置。']
]
export function pedometer(container,lang){
 if(!container)return ()=>{}
 const t=labels[lang]||labels[0]
 const btn=document.createElement('button'),out=document.createElement('small')
 btn.type='button'
 btn.className='row'
 btn.textContent=t[0]
 out.textContent=t[4]
 container.append(btn,out)
 let running=false,disposed=false,timer,sample,token=0,previous
 function motion(e){
  const count=sample(e.accelerationIncludingGravity,e.timeStamp)
  if(count===null)return
  clearTimeout(timer)
  timer=setTimeout(failed,4500)
  if(count!==previous)out.textContent=t[2]+' · '+count
  previous=count
 }
 function stop(){
  ++token
  running=false
  sample=null
  clearTimeout(timer)
  window.removeEventListener('devicemotion',motion)
  btn.textContent=t[0]
 }
 function failed(){stop();out.textContent=t[3]}
 function hide(){if(document.hidden)stop()}
 btn.onclick=async()=>{
  if(running)return stop()
  const id=++token
  running=true
  btn.textContent=t[1]
  const api=window.DeviceMotionEvent
  if(!api||!window.isSecureContext)return failed()
  try{
   const result=api.requestPermission?await api.requestPermission():'granted'
   if(disposed||id!==token)return
   if(result!=='granted')return failed()
   previous=null
   out.textContent=t[4]
   sample=detector()
   window.addEventListener('devicemotion',motion)
   timer=setTimeout(failed,4500)
  }catch{if(id===token)failed()}
 }
 document.addEventListener('visibilitychange',hide)
 window.addEventListener('pagehide',stop)
 return ()=>{
  disposed=true
  stop()
  btn.onclick=null
  document.removeEventListener('visibilitychange',hide)
  window.removeEventListener('pagehide',stop)
 }
}
