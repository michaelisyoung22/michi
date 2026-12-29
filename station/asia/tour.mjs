import {relief,routeFromRuns} from './preview/relief.mjs'
// A single walking leg only. Never join two stations across a train ride.
export function leg(steps,step){
 const ride=s=>!s||s.stage==='streetCheck'||s.stage==='liftStop'||s.stage==='unknown'||s.symbol==='flag'||s.symbol==='train-front'&&!s.anchor12
 if(ride(steps[step]))return []
 let start=step,end=step
 while(!ride(steps[start-1]))start--
 while(!ride(steps[end+1]))end++
 return steps.slice(start,end+1).map((s,i)=>({...s,index:i+start}))
}
const floor=v=>/^B\d+$/.test(v)?-Number(v.slice(1)):/^\d+F$/.test(v)?parseInt(v)-1:null
export function model(steps,{id,from,to}){
 const parts=steps.map((s,i)=>({kind:s.stage==='platform'||s.simpleMark==='platform'?'platform':
  s.stage==='gate'||s.card?'gate':s.kind==='elevator'?'lift':s.kind==='stair'?'stairs':s.kind==='escalator'?'escalator':s.simpleMark||'hall'}))
 const start=steps.findIndex(s=>s.stage==='rise')
 const connected=id==='0150'&&from==='4'&&to==='1'&&start>=1&&
  steps.slice(start).map(s=>s.stage==='rise'?s.from+s.to+s.kind:s.simpleMark).join('|')==='B2B1elevator|hall|passage|hall|B1B2elevator|platform'
 // Relative layout traced against Seoul Metro m4-104 and m1-009.
 // Four bends between the two concourses are diagram geometry, not turn advice.
 if(connected){
  const runs=steps.slice(0,start).map((_,i)=>i?[[i*5,0,0]]:[[-5,0,0],[0,0,0]])
  const x=(start-1)*5
  runs.push([[x,0,4]],[[x-6,0,4],[x-6,-3,4]],[[x-14,-3,4],[x-14,-9,4],[x-10,-12,4],[x-10,-15,4]],
   [[x-18,-15,4]],[[x-18,-15,0]],[[x-23,-15,0]])
  parts[start-1].kind='platform'
  return {route:{...routeFromRuns(runs,0,true),seoul:true,offset:x},parts}
 }
 let x=0,y=0,z=0,angle=0
 const runs=steps.map((s,i)=>{
  const path=i?[]:[[x,y,z]]
  const a=floor(s.from),b=floor(s.to)
  const dz=s.stage==='rise'&&a!==null&&b!==null?(b-a)*3.3:0
  if(s.turn===1||s.turn===-1)angle+=s.turn*Math.PI/2
  const l=s.stage==='gate'?4:dz?3:7
  x+=Math.sin(angle)*l;y+=Math.cos(angle)*l
  if(dz&&s.kind==='elevator')path.push([x,y,z])
  z+=dz;path.push([x,y,z])
  return path
 })
 return {route:routeFromRuns(runs),parts}
}
export function play(host,steps,info){
 const {route,parts}=model(steps,info)
 const {labels,lang,local}=info
 const canvas=host.querySelector('canvas'),ctx=canvas.getContext('2d')
 ctx.scale(1.5,1.5)
 const range=host.querySelector('input'),btn=host.querySelector('button'),caption=host.querySelector('output')
 const station={local,steps:steps.map(s=>s.title),country:'KR'}
 const cues=steps.map(s=>({floor:s.from||'',lines:[{color:s.color}]}))
 let pos=Math.max(0,steps.findIndex(s=>s.index===info.step)),frame=0,last=0
 range.max=steps.length
 canvas.dataset.view=route.diagram?'diagram':'sequence'
 host.querySelector('small').textContent=labels[route.diagram?2:3]
 function draw(){
  const i=Math.min(steps.length-1,Math.floor(pos))
  relief(ctx,route,station,parts,cues,pos,lang)
  const txt=(i+1)+' / '+steps.length+' · '+steps[i].title
  if(caption.textContent!==txt){caption.textContent=txt;range.setAttribute('aria-valuetext',txt)}
  range.value=pos
 }
 function pause(){cancelAnimationFrame(frame);frame=last=0;btn.textContent=labels[0]}
 function tick(now){
  if(!host.isConnected||!host.closest('dialog')?.open||document.hidden)return pause()
  if(last)pos=Math.min(steps.length,pos+Math.min(now-last,100)/3400)
  draw();last=now
  if(pos>=steps.length)return pause()
  frame=requestAnimationFrame(tick)
 }
 btn.onclick=()=>{
  if(frame)return pause()
  if(pos===steps.length)pos=0
  btn.textContent=labels[1];frame=requestAnimationFrame(tick)
 }
 range.oninput=()=>{pause();pos=range.valueAsNumber;draw()}
 draw()
 if(!info.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches)btn.click()
}
