// Extrude the path, not a fictional street grid. View is oblique throughout.
// x/y are local planar units. Vertical transitions retain their own elevation.
import {sign} from './signs.mjs'
export function relief(ctx,route,r,parts,cues,pos,lang){
 const {stops,at,position,path,length}=route
 const i=Math.min(Math.floor(pos),stops.length-2),d=position(pos)
 const compact=length<20
 const [cx,cy,cz]=at(compact?length*.5+(d-length*.5)*.22:d)
 const a=at(Math.max(0,d-6)),b=at(Math.min(length,d+9))
 const angle=(route.mapped||route.diagram) ? .64 : .86
 const c=Math.cos(angle),s=Math.sin(angle)
 const scale=compact?Math.min(51,360/(length+3.5)):24+4*Math.cos(Math.PI*2*d/length)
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
 const w=scale*2.25
 ctx.save()
 ctx.shadowColor='#1c243959';ctx.shadowBlur=15;ctx.shadowOffsetX=-9;ctx.shadowOffsetY=14
 line(pts,'#999da6',w)
 ctx.restore()
 for(let k=9;k>=0;k-=3)line(pts.map(([x,y])=>[x,y+k]),k?'#adb2ba':'#fcfcfc',w)
 for(const {p,kind} of spaces){
  const [x,y,z]=p
  const size=kind==='platform'?2.1:1.5
  box([x,y,z-.38],size,1.5,.38,'#f9f9fa')
  for(const side of [-1,1]){
   const u=x+side*(size-.33)
   if(kind==='gate'||kind==='platform'){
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
 const [x,y]=view(at(d)),[x0,y0]=view(a),[x1,y1]=view(b)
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
