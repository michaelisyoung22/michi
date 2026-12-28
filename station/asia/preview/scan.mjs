// Photo contents never leave this device. Do not use a text match to auto-advance.
const clean=s=>s.normalize('NFKC').toUpperCase().replace(/[\s·]/g,'')
export function matchSign(value, labels){
 const q=clean(value)
 if(!q)return []
 return labels.flatMap((items,i)=>items.some(item=>{
  const normalized=clean(item)
  if(!q.match(/\d/))return q.length>=2&&normalized.includes(q)
  // Do not confuse A1 with A11 or B12a with B12.
  const token=q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
  return new RegExp('(^|[^A-Z0-9-])'+token+'($|[^A-Z0-9-])').test(item.normalize('NFKC').toUpperCase())
 })?[i]:[])
}
let engine
function install(){
 if(window.Tesseract)return Promise.resolve()
 return engine??=new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  tag.src='../ocr/tesseract.min.js'
  tag.onload=resolve
  tag.onerror=()=>{engine=null;reject(Error('OCR'))}
  document.head.append(tag)
 })
}
export async function readPhoto(file,script='eng'){
 if(!['eng','kor','jpn','chi_tra','chi_sim'].includes(script))throw Error('Unknown script')
 const bitmap=await createImageBitmap(file)
 // Accept plain station/exit codes only. Never follow a URL from a QR.
 if(window.BarcodeDetector){
  try{
   const detector=new BarcodeDetector({formats:['qr_code']})
   const codes=await detector.detect(bitmap)
   if(codes.length===1&&/^[a-zA-Z]{1,3}[- ]?\d{1,3}[a-zA-Z]?$/.test(codes[0].rawValue)){
    bitmap.close()
    return codes[0].rawValue
   }
  }catch{} // Optional API on some mobile browsers.
 }
 const canvas=document.createElement('canvas')
 const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height))
 canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale
 canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
 bitmap.close()
 await install()
 const root=new URL('../ocr/',location.href).href
 const worker=await window.Tesseract.createWorker(script,1,{
  workerPath:new URL('ocr-worker.js',location.href).href,workerBlobURL:false,corePath:root+'tesseract-core-lstm.wasm.js',langPath:root.slice(0,-1)
 })
 try{
  // Retry short East Asian signs as a single word. Segmentation can
  // change the recognized characters. Never auto-advance on a score.
  const read=async mode=>{
   await worker.setParameters({tessedit_pageseg_mode:mode})
   const {data}=await worker.recognize(canvas)
   return {value:data.text.trim().slice(0,100),score:data.confidence}
  }
  const first=await read('6')
  if(script==='eng'||first.score>=90||first.value.length>12||first.value.includes('\n'))return first.value
  const other=await read('8')
  return other.value&&other.score>first.score?other.value:first.value
 }finally{await worker.terminate()}
}

// Use only relative changes. Heading cannot be anchored to an unmeasured corridor.
export function rotation(button,output,t){
 let first=null,timer,active=false
 const stop=()=>{
  active=false
  clearTimeout(timer)
  removeEventListener('deviceorientation',update)
  button.textContent=t(69)
 }
 const fail=()=>{stop();output.textContent=t(71)}
 function update(e){
  if(!button.isConnected){stop();return}
  if(!Number.isFinite(e.alpha))return
  clearTimeout(timer)
  first??=e.alpha
  const angle=Math.round((e.alpha-first+540)%360-180)
  output.textContent=t(70)+' · '+angle+'°'
  timer=setTimeout(fail,4000)
 }
 button.onclick=async()=>{
  if(active){stop();output.textContent='';return}
  const Sensor=window.DeviceOrientationEvent
  if(!Sensor)return fail()
  first=null
  active=true
  button.textContent=t(72)
  try{
   if(Sensor.requestPermission&&await Sensor.requestPermission()!=='granted')return fail()
   if(!active||!button.isConnected)return stop()
   addEventListener('deviceorientation',update)
   timer=setTimeout(fail,4000)
  }catch{fail()}
 }
 return stop
}

// Allow only another documented start for exactly the same transfer.
// Bare numbers, elevator names and common corridor signs are ambiguous.
export function alternateStarts(station,current,value,translate){
 const active=station.routes?.[current]
 if(!active?.transfer_to||!/[0-9]/.test(value.normalize('NFKC')))return []
 return station.routes.flatMap((p,d)=>{
  if(d===current||p.transfer_to!==active.transfer_to||p.steps[0]===active.steps[0])return []
  const start=p.steps[0]
  if(!/ホーム|番線/.test(start))return []
  const mark=start.match(/\d+番線/)?.[0]
  const labels=[start,translate(start),mark,mark&&'Platform '+mark.slice(0,-2)].filter(Boolean)
  return labels.some(x=>clean(x)===clean(value))?[d]:[]
 })
}

// Match complete exit tokens in a longer OCR result, even with line breaks.
// A station code by itself must never imply a specific platform.
export function signCandidates(value,labels){
 const direct=matchSign(value,labels)
 if(direct.length)return direct
 const raw=value.normalize('NFKC').toUpperCase()
 const tokens=raw.split(/[^A-Z0-9-]+/).filter(s=>/^[A-Z]{1,3}[0-9]{1,3}[A-Z]?$/.test(s))
 return [...new Set(tokens.flatMap(token=>matchSign(token,labels)))]
}
export function nearby(coords){
 const {latitude,longitude,accuracy}=coords
 if(![latitude,longitude,accuracy].every(Number.isFinite)||accuracy<=0||accuracy>1000)return null
 const distance=r=>{
  if(!r.p)return Infinity
  const rad=Math.PI/180
  const a=Math.sin((r.p[0]-latitude)*rad/2)**2+Math.cos(latitude*rad)*Math.cos(r.p[0]*rad)*Math.sin((r.p[1]-longitude)*rad/2)**2
  return Math.round(12742000*Math.asin(Math.min(1,Math.sqrt(a))))
 }
 distance.error=Math.ceil(accuracy)
 return distance
}
