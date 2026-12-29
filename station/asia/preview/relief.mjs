// Extrude the path, not a fictional street grid. View is oblique throughout.
// x/y are local planar units. Vertical transitions retain their own elevation.
import {sign} from './signs.mjs'
export function relief(ctx,route,r,parts,cues,pos,lang){
 const {stops,at,position,path,length}=route
 const i=Math.min(Math.floor(pos),stops.length-2),d=position(pos)
 const compact=length<20
 let [cx,cy,cz]=at(compact?length*.5+(d-length*.5)*.22:d)
 if(route.seoul){
  cx=.68*(route.offset-10)+.32*cx
  cy=.68*(-7.5)+.32*cy
  cz=.68*2+.32*cz
 }
 const angle=route.seoul ? -.37 : (route.mapped||route.diagram) ? .64 : .86
 const c=Math.cos(angle),s=Math.sin(angle)
 const scale=route.seoul?14.4:compact?Math.min(51,360/(length+3.5)):24+4*Math.cos(Math.PI*2*d/length)
 const view=([x,y,z])=>[320+scale*((x-cx)*c-(y-cy)*s),232-scale*(.57*((x-cx)*s+(y-cy)*c)+.82*(z-cz))]
 const face=(points,col,line)=>{
  ctx.beginPath()
  for(const p of points)ctx.lineTo(...p)
  ctx.closePath();ctx.fillStyle=col;ctx.fill()
  if(line){ctx.strokeStyle=line;ctx.lineWidth=.7;ctx.stroke()}
 }
 const line=(points,col,w)=>{
  ctx.beginPath();for(const p of points)ctx.lineTo(...p)
  ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()
 }
 const point=(x,y,size,color)=>{
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill()
 }
 const box=([x,y,z],w,l,h,top,side='#b7bcc4',front='#d2d5da')=>{
  const base=[[x-w,y-l,z],[x+w,y-l,z],[x+w,y+l,z],[x-w,y+l,z]]
  const p=base.map(view),q=base.map(([x,y,z])=>view([x,y,z+h]))
  face([p[3],p[0],q[0],q[3]],side)
  face([p[0],p[1],q[1],q[0]],front)
  face(q,top,'#ffffffb0')
 }
 ctx.save()
 const bg=ctx.createLinearGradient(0,0,480,400)
 bg.addColorStop(0,'#e3e5e9');bg.addColorStop(1,'#faf9f6')
 ctx.fillStyle=bg;ctx.fillRect(0,0,640,400)
 ctx.lineCap='round';ctx.lineJoin='round'
 for(let j=-24;j<=24;j+=2){
  const u=Math.floor(cx/2)*2+j,v=Math.floor(cy/2)*2+j
  line([view([u,cy-36,cz]),view([u,cy+36,cz])],'#8d939e24',.7)
  line([view([cx-36,v,cz]),view([cx+36,v,cz])],'#8d939e24',.7)
 }
 const pts=path.map(p=>view(p.xyz))
 const spaces=stops.slice(1).map((v,j)=>({p:at(v),kind:parts[j].kind,j})).filter(o=>Math.abs(o.p[2]-cz)<8)
 spaces.sort((a,b)=>view(a.p)[1]-view(b.p)[1])
 // Diagram context: decks follow the recorded legs. In the absence of a
 // building outline only show the strip occupied by the path.
 function deck(center,axis,half,width,z,accent,platform){
  const [x,y]=center,[dx,dy]=axis
  const q=(u,v,h=0)=>view([x+u*dx-v*dy,y+u*dy+v*dx,z+h])
  const tile=(u,v,w,l,h,col)=>face([q(u,v,h),q(u+w,v,h),q(u+w,v+l,h),q(u,v+l,h)],col)
  const rim=[q(-half,-width),q(half,-width),q(half,width),q(-half,width)]
  ctx.save()
  ctx.shadowColor='#29304042';ctx.shadowBlur=14;ctx.shadowOffsetX=-8;ctx.shadowOffsetY=12
  face(rim,'#999da6')
  ctx.restore()
  for(let h=7;h>=0;h-=2)face(rim.map(([u,v])=>[u,v+h]),'#a8adb6')
  face(rim,'#f7f7f6','#fff')
  for(let n=-half+.75;n<half;n+=.85)line([q(n,-width),q(n,width)],'#2a334118',.75)
  for(let v=-width+.75;v<width;v+=.85)line([q(-half,v),q(half,v)],'#2a334118',.75)
  if(!platform)return
  tile(-half,width-.5,2*half,.16,.01,accent)
  for(let k=-half+.5;k<half-.2;k+=1.7){
   const u=x+dx*k-dy*(width-.18),v=y+dy*k+dx*(width-.18)
   box([u,v,z],.08,.08,.56,'white','#7a8491','#d3d9de')
  }
 }
 const tint=cues[0].lines?.[0]?.color||'#26589c'
 if(route.seoul){
  const x=route.offset
  deck([x-2,0],[1,0],10,2.6,0,'#00a5de',true)
  deck([x-18,-15],[1,0],10,2.6,0,'#0052a4',true)
  deck([x-2,0],[1,0],9,2.35,4,tint,false)
  deck([x-15,-15],[1,0],8,2.35,4,tint,false)
 }else if(route.mapped||route.diagram){
  for(const {p,kind,j} of spaces){
   if(!['platform','hall','gate','passage'].includes(kind))continue
   const a=at(stops[j]),b=at(stops[j+1])
   const len=Math.hypot(b[0]-a[0],b[1]-a[1])
   if(len<.5||a[2]!==b[2])continue
   const axis=[(b[0]-a[0])/len,(b[1]-a[1])/len]
   deck(p,axis,kind==='platform'?6:3.5,2.2,p[2],tint,kind==='platform')
  }
 }
 const w=scale*2.25
 ctx.save()
 ctx.shadowColor='#1c243959';ctx.shadowBlur=15;ctx.shadowOffsetX=-9;ctx.shadowOffsetY=14
 line(pts,'#999da6',w)
 ctx.restore()
 for(let k=9;k>=0;k-=3)line(pts.map(([x,y])=>[x,y+k]),k?'#adb2ba':'#fcfcfc',w)
 for(const {p,kind} of spaces){
  const [x,y,z]=p
  const size=kind==='platform'?2.1:1.5
  if(kind==='gate')for(const k of [-1,1]){
    box([x+k,y,z],.2,1,.92,'#515b69')
    box([x+k,y-.65,z+.93],.17,.22,.05,'#17ae8e')
  }
  box([x,y,z-.38],size,1.5,.38,'#f9f9fa')
  for(const side of [-1,1]){
   const u=x+side*(size-.33)
   if(kind==='platform'){
    for(let j=-1;j<=1;j++)box([u,y+j*.9,z],.18,.24,kind==='gate'?.85:.52,'white')
   }
  }
 }
 line(pts,'#c4cbd4',scale*.77)
 line(pts,'#ffffff',scale*.65)
 line(pts,'#1562e4',scale*.43)
 const passed=path.filter(p=>p.d<d).map(p=>view(p.xyz))
 line([...passed,view(at(d))],'#5b6b81',scale*.43)
 for(let j=1;j<path.length;j++){
  const p=path[j-1],q=path[j]
  if(p.xyz[2]!==q.xyz[2])line([pts[j-1],pts[j]],'#bf7000',scale*.42)
 }
 for(let u=Math.ceil((d+1)/2)*2;u<Math.min(length,d+32);u+=2){
  const [x,y]=view(at(u)),[X,Y]=view(at(u+.05))
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(Y-y,X-x));line([[-3,-3],[1,0],[-3,3]],'white',1.9);ctx.restore()
 }
 for(const {p,kind,j} of spaces){
  const [x,y,z]=p
  if(kind==='lift'&&j>0){
   const low=at(stops[j])[2]
   if(low!==z){
    box([x+.85,y,Math.min(low,z)],.58,.58,Math.abs(low-z),'#f7f8fc','#86909c','#c4ced9')
    line([view([x+.85,y-.6,z]),view([x+.85,y-.6,low])],'#fff',2)
   }
  }
  if(kind==='lift'||kind==='entrance'){
   box([x+.85,y,z],.62,.63,1.95,'#fff','#8f99a8','#c5cbd2')
   box([x+.85,y-.65,z],.43,.03,1.48,'#e9e9ea','#707985','#78889a')
   box([x+.85,y-.67,z+1.54],.44,.035,.18,'#fff','#edac19','#edac19')
  }
  const [u,v]=view(p)
  point(u,v,7,'white');point(u,v,4,'#234775')
  if(j===i){
   line([[u,v],[u,v-43]],'#193656',2)
   point(u,v-43,16,'#193656');ctx.fillStyle='white';ctx.font='bold 19px system-ui';ctx.textAlign='center';ctx.fillText(j+1,u,v-37)
  }
 }
 const [x,y]=view(at(d)),[x0,y0]=view(at(d-.28)),[x1,y1]=view(at(d+.28))
 ctx.translate(x,y);ctx.rotate(Math.atan2(y1-y0,x1-x0))
 point(0,0,20,'#1667ff33');point(0,0,15,'#fff')
 face([[12,0],[-8,9],[-4,0],[-8,-9]],'#095fea')
 ctx.restore()
 ctx.save();ctx.fillStyle='#ffffffed';ctx.fillRect(0,0,640,56)
 ctx.fillStyle='#15233c';ctx.textAlign='center';ctx.font='bold 22px system-ui'
 ctx.fillText([r.local,r.steps[i].startsWith(cues[i].floor)?'':cues[i].floor,sign(r.steps[i],lang)].filter(Boolean).join(' · '),320,36,609)
 ctx.fillStyle='#acbaca';ctx.fillRect(0,392,640,8);ctx.fillStyle='#145fee';ctx.fillRect(0,392,640*d/length,8)
 ctx.restore()
}

export function routeFromRuns(runs,mapped=0,diagram=false){
 const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const smooth=t=>t*t*(3-2*t)
 const path=[],stops=[0]
 let length=0
 for(const run of runs){
  for(const xyz of run){
   const last=path.at(-1)
   if(last)length+=dist(last.xyz,xyz)
   if(!last||last.d!==length)path.push({d:length,xyz})
  }
  stops.push(length)
 }
 function at(d){
  if(d<=0)return path[0].xyz
  const j=path.findIndex(v=>v.d>=d)
  if(j===-1)return path.at(-1).xyz
  const p=path[j-1],q=path[j]
  return mix(p.xyz,q.xyz,(d-p.d)/(q.d-p.d))
 }
 function position(pos){
  const i=Math.min(runs.length-1,Math.floor(pos))
  return stops[i]+(stops[i+1]-stops[i])*smooth(Math.min(1,pos-i))
 }
 return {path,stops,at,position,length,mapped,diagram:!!diagram}
}
