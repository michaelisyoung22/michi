import {floorLinks} from './floor-links.mjs'
// Local coordinates, east / north / schematic elevation. A route never snaps to
// a nearby, disconnected feature. The sign-only view uses an abstract axis.
import anchors from './anchors.mjs'
import {sign} from './signs.mjs'
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const rise=(line,h)=>line.map(([x,y])=>[x,y,h])
const smooth=t=>t*t*(3-2*t)
export function trajectory(r,parts){
 const s=r.steps
 if(!s?.length||s.length<2||!r.stopAtLift&&!['東京','新宿','渋谷','池袋','大阪','梅田','なんば','大阪難波','京都','博多','中環','香港','金鐘','尖沙咀','尖東'].includes(r.local))return
 let runs=[],mapped=0
 const a=anchors
 // OSM footway nodes in the same ENU frame as the PLATEAU layer.
 if(r.operator==='Tokyo Metro'&&r.code==='M17'&&s.slice(0,5).join('|')==='丸ノ内線 ホーム（中央）|エレベーターで B1F へ|東京メトロ中央改札を出る|JR線の案内に従う|JR丸の内地下中央口'){
  const hall=rise(a.toJR.lines[0],4)
  runs=[rise(a.tokyoApproach.lines[0],0),rise(a.tLift.lines[0],4),rise(a.toCentral.lines[0].slice(1),4),hall.slice(1,-1),hall.slice(-1)]
  mapped=5
 }else if(r.operator==='Tokyo Metro'&&r.code==='M08'&&s.slice(0,3).join('|')==='丸ノ内線 ホーム（池袋寄り）|エレベーター|東改札'){
  runs=[rise(a.shinjukuApproach.lines[0],0),rise(a.sLift.lines[0],4),rise(a.toEast.lines[0].slice(1),4)]
  mapped=3
  if(s[3]==='メトロプロムナード 東改札付近'){runs.push(rise(a.promenade.lines[0].slice(1),4));mapped=4}
 }else if(r.operator==='JR East'&&r.local==='新宿'&&s.join('|')==='東改札外 B1F|東西自由通路|西改札前 B1F'){
  const line=rise(a.eastWest.lines[0],0)
  runs=[line.slice(0,2),line.slice(2)]
  mapped=2 // The west gate is disconnected. End at the last passage node.
 }
 // Unsurveyed itineraries show the operator's sequence. No invented turns.
 const diagram=!r.stopAtLift&&floorLinks(r)
 if(diagram)runs=diagram
 if(r.stopAtLift&&r.operator==='Tokyo Metro'&&s.length===2){
  const line=r.code==='M17'&&s[0]==='丸ノ内線 ホーム（中央）'?a.tokyoApproach:
    r.code==='M08'&&s[0]==='丸ノ内線 ホーム（池袋寄り）'?a.shinjukuApproach:null
  if(line){
   const points=rise(line.lines[0],0),last=points.pop()
   points.push(mix(points.at(-1),last,.45))
   runs=[points,[last]];mapped=2
  }
 }
 if(!mapped&&!diagram){
  let x=0,y=-6,z=0,yaw=0
  runs=s.map((label,i)=>{
   const part=parts[i]
   const from=r.floors?.[i-1],to=r.floors?.[i+1]
   const floor=v=>/^B?\d+F$/.test(v)?parseInt(v.replace('B','-')):null
   let up=part.vertical
   if(part.kind==='lift'&&!up&&floor(from)!=null&&floor(to)!=null)up=Math.sign(floor(to)-floor(from))
   if(part.kind==='lift'&&!up){
    if((r.local==='梅田'&&i<=2)||/上がる/.test(label)||s[i+1]==='地上'||s[i+1]==='南海なんば駅3階(改札階)')up=1
    if(r.local==='渋谷'&&s[2]==='副都心線連絡通路 B4F'&&i===1)up=s[0].startsWith('副都心線')?1:-1
   }
   const line=i?[]:[[x,y,z]]
   if(part.kind==='lift'&&up){
    y+=Math.cos(yaw)*2;x+=Math.sin(yaw)*2
    line.push([x,y,z]);z+=up*4
   }else{
    const turn=part.turn||(/右折|右へ曲がり/.test(label)?1:/左折/.test(label)?-1:0)
    const length=Number(label.match(/約(\d+)\s*m/)?.[1])||7
    if(!/進み左へ|案内板で右折/.test(label))yaw+=turn*Math.PI/2
    x+=length*Math.sin(yaw);y+=length*Math.cos(yaw)
    if(/進み左へ|案内板で右折/.test(label))yaw+=turn*Math.PI/2
    if(part.kind==='escalator')z+=up*4
   }
   line.push([x,y,z])
   return line
  })
 }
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

export {relief as ribbon} from './relief.mjs'

// First-person projection. The camera travels along the polyline, including the
// vertical part of a lift. Render only one deck, with a cabin during the change.
export function travel(ctx,route,r,parts,cues,pos,lang){
 const {path,stops,position,at}=route
 const step=Math.min(Math.floor(pos),stops.length-2),d=position(pos)
 const [cx,cy,cz]=at(d)
 let heading=0,have=false,lift=null
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],dx=b.xyz[0]-a.xyz[0],dy=b.xyz[1]-a.xyz[1]
  if(!dx&&!dy){
   if(d>=a.d&&d<=b.d)lift=[a,b]
   continue
  }
  const angle=Math.atan2(dx,dy)
  if(!have){heading=angle;have=true;continue}
  const radius=Math.min(1,(b.d-a.d)/2,(a.d-path[j-2].d)/2)
  const u=smooth(Math.max(0,Math.min(1,(d-a.d+radius)/(2*radius))))
  heading+=u*Math.atan2(Math.sin(angle-heading),Math.cos(angle-heading))
 }
 const sn=Math.sin(heading),cs=Math.cos(heading)
 const world=([x,y,z])=>[(x-cx)*cs-(y-cy)*sn,z-cz,(x-cx)*sn+(y-cy)*cs]
 const project=([x,y,z])=>[320+x*330/z,178+(1.56-y)*330/z]
 function poly(fill,vertices){
  const clipped=[]
  for(let i=0;i<vertices.length;i++){
   const p=vertices[i],q=vertices[(i+1)%vertices.length]
   if(p[2]>=.22)clipped.push(p)
   if((p[2]>=.22)!==(q[2]>=.22))clipped.push(mix(p,q,(.22-p[2])/(q[2]-p[2])))
  }
  if(clipped.length<3)return
  ctx.fillStyle=fill;ctx.beginPath()
  for(const p of clipped)ctx.lineTo(...project(p))
  ctx.closePath();ctx.fill()
 }
 const rect=(color,x,y,w,h,z)=>poly(color,[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]])
 const color=cues[step].lines[0]?.color||cues[0].lines[0]?.color||'#2563c2'
 const background=ctx.createLinearGradient(0,0,0,400)
 for(const [a,b] of [[0,'#8496ab'],[.4,'#eff5ff'],[.45,'#9caec0'],[.46,'#dce6ed'],[1,'#9fb2c4']])background.addColorStop(a,b)
 ctx.fillStyle=background;ctx.fillRect(0,0,640,400)
 const strip=(p,q,w,h,col)=>{
  const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)
  if(!l)return
  const offset=(a,k)=>world([a[0]+dy*k/l,a[1]-dx*k/l,a[2]+h])
  poly(col,[offset(p,-w),offset(p,w),offset(q,w),offset(q,-w)])
 }
 // Fixed world grid. These tiles and light panels are diagram furniture only.
 const gx=Math.floor(cx/2)*2,gy=Math.floor(cy/2)*2
 for(let n=-9;n<=9;n++){
  const x=gx+n*2,y=gy+n*2
  for(const h of [0,3.5]){
   strip([x,gy-18,cz],[x,gy+18,cz],.009,h,'#48557050')
   strip([gx-18,y,cz],[gx+18,y,cz],.009,h,'#48557050')
  }
 }
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j]
  if(a.d>d+35||b.d<d-3||Math.abs(a.xyz[2]-cz)>1.9&&Math.abs(b.xyz[2]-cz)>1.9)continue
  strip(a.xyz,b.xyz,.37,.015,'#dcefff')
  strip(a.xyz,b.xyz,.31,.021,'#1462ef')
  for(let u=a.d+.5;u<b.d;u+=1.45){
   if(u<d-2||u>d+30)continue
   const p=at(u),q=at(Math.min(b.d,u+.27))
   const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)
   if(!l)continue
   for(const side of [-1,1]){
    strip([p[0]+side*.21*dy/l,p[1]-side*.21*dx/l,p[2]],q,.029,.03,'white')
    const lum=v=>[v[0]+side*1.45*dy/l,v[1]-side*1.45*dx/l,v[2]]
    strip(lum(p),lum(at(Math.min(b.d,u+1))),.12,3.46,'#fffef2')
   }
  }
 }
 // Place schematic edge strips and station columns along long open stretches.
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],span=b.d-a.d
  if(a.d>d+30||b.d<d-4||span<4||Math.abs(a.xyz[2]-cz)>.1||a.xyz[2]!==b.xyz[2])continue
  const dx=(b.xyz[0]-a.xyz[0])/span,dy=(b.xyz[1]-a.xyz[1])/span
  const side=(q,m,h)=>[q[0]+dy*m,q[1]-dx*m,q[2]+h]
  for(const k of [-1,1]){
   const wall=(low,high,col)=>poly(col,[world(side(a.xyz,k*3.8,low)),world(side(b.xyz,k*3.8,low)),world(side(b.xyz,k*3.8,high)),world(side(a.xyz,k*3.8,high))])
   wall(0,3.55,'#dbe3e8');wall(.04,.19,'#71849a');wall(2.31,2.46,color)
   for(let u=Math.min(b.d-2,a.d+28+Math.max(0,Math.floor((d-a.d)/4)*4));u>a.d+1;u-=4){
    if(u<d-3)break
    const [x,y,z]=world(side(at(u),k*2.58,0))
    if(z<.65)continue
    rect('#9aaaba',x-.22,y,.44,3.5,z)
    rect('#f5f6f7',x-.14,y+.18,.36,3.32,z-.02)
    rect(color,x-.22,y+2.3,.44,.25,z-.03)
    if(z<10&&parts[step].kind==='platform'){
     const [px,py]=project([x,y+2.36,z])
     ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold '+Math.max(8,50/z)+'px system-ui'
     ctx.fillText(r.code?.split('/')[0]||r.local,px,py,125/z)
    }
   }
  }
 }
 const markers=[]
 for(let j=0;j<stops.length-1;j++){
  const kind=parts[j].kind
  const point=at(stops[j+1]),[x,y,z]=world(point)
  if(Math.abs(y)>.7||z<.5||z>32||stops[j+1]<d)continue
  markers.push({x,y,z,kind,j})
 }
 markers.sort((a,b)=>b.z-a.z)
 for(const {x,y,z,kind,j} of markers){
  if(kind==='gate'){
   for(const side of [-1,1]){
    const u=x+side*.79
    rect('#50657a',u-.17,y,.34,1.02,z)
    rect('#dce4e8',u-.16,y,.25,.91,z-.01)
    rect('#102639',u-.16,y+.64,.3,.21,z-.03)
    rect('#38ceb0',u-.10,y+.7,.17,.06,z-.05)
   }
  }
  if(kind==='platform'){
   for(const side of [-1,1]){
    const u=x+side*2.35
    rect('#8395a8',u-.23,y,.46,3.5,z)
    rect('#eef2f5',u-.17,y+.15,.34,3.35,z-.02)
    rect(color,u-.23,y+2.2,.46,.27,z-.04)
   }
  }
  if(j===step&&z>2.5&&Math.abs(x)+1.2<z*.92&&parts[j+1]?.kind!=='lift'){
   rect('#12223a',x-1.15,y+2,2.3,.45,z)
   rect(color,x-1.15,y+2,2.3,.07,z-.02)
   const [u,v]=project([x,y+2.13,z])
   ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='bold '+Math.max(9,72/z)+'px system-ui'
   ctx.fillText(sign(r.steps[j],lang),u,v,700/z)
  }
 }
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j]
  if(a.xyz[2]===b.xyz[2]||a.xyz[0]!==b.xyz[0]||a.xyz[1]!==b.xyz[1])continue
  const [x,y,z]=world(a.xyz)
  if(a.d<d||Math.abs(y)>.05||z<.25||z>22||a.d>d+9)continue
  const gap=smooth(Math.max(0,Math.min(1,1.9-z)))*.72
  for(const side of [-1,1]){
   const u=x+side*(.36+gap)
   rect('#64778d',u-.36,0,.72,2.35,z)
   rect('#c5d1d9',u-.345,.03,.69,2.26,z-.02)
   rect('#385166',u-.13,.9,.26,1.07,z-.03)
  }
  rect('#14263b',x-.76,2.35,1.52,.29,z)
 }
 if(r.stopAtLift){
  // The camera stops outside the doors. The cabin never opens or changes level.
  const [x,y,depth]=world(at(route.length))
  const z=depth+3.98
  if(depth>=0&&depth<22){
   const metal=ctx.createLinearGradient(project([x-.8,0,z])[0],0,project([x+.8,0,z])[0],0)
   for(const [k,col] of [[0,'#82919e'],[.23,'#dce3ec'],[.51,'#9daab6'],[.88,'#e9edf0'],[1,'#9ca9b8']])metal.addColorStop(k,col)
   const back=ctx.createLinearGradient(0,48,0,350)
   back.addColorStop(0,'#b2b9c1');back.addColorStop(.5,'#f6f6f4');back.addColorStop(1,'#b6bfc6')
   rect(back,x-16,y,32,3.55,z+.25)
   rect('#566270',x-16,y,32,.13,z+.18)
   rect(color,x-16,y+2.36,32,.12,z+.18)
   for(let k=-8;k<=8;k++)rect('#78899b50',x+k*1.32,y+.14,.014,3.32,z+.19)
   for(const side of [-1,1]){
    const u=x+side*2.65
    rect('#8c97a3',u-.22,y,.48,3.52,z-.24)
    rect('#e5e8ea',u-.18,y+.15,.34,3.34,z-.29)
    rect(color,u-.22,y+2.31,.48,.2,z-.3)
    rect('#fffefa',u-.52,y+3.06,1.04,.09,z-.3)
   }
   poly('#1b2e4330',[[x-1.27,y,z],[x+1.26,y,z],[x+1.03,y,z-.4],[x-1.62,y,z-.4]])
   rect('#697683',x-1.26,y,2.52,2.85,z+.08)
   rect('#f1f2f4',x-1.21,y+.04,2.42,2.81,z+.05)
   rect('#273748',x-.88,y,1.76,2.35,z)
   for(const side of [-1,1])rect(metal,x+(side<0?-.81:.01),y+.03,.80,2.23,z-.03)
   rect('#18324b',x-.83,y+2.39,1.66,.35,z)
   rect('#34495f',x+.97,y+.93,.16,.35,z)
   const [u,v]=project([x,y+2.48,z])
   ctx.textAlign='center';ctx.fillStyle='white';ctx.font='bold '+Math.max(9,72/z)+'px system-ui'
   ctx.fillText('⇅  '+r.steps.at(-1),u,v,510/z)
   const [bx,by]=project([x+1.05,y+1.1,z])
   ctx.beginPath();ctx.arc(bx,by,13/z,0,Math.PI*2);ctx.fillStyle='#ffcb49';ctx.fill()
  }
 }
 if(lift){
  const [a,b]=lift,t=(d-a.d)/(b.d-a.d)
  const opacity=Math.min(1,t*6,(1-t)*6)
  ctx.save();ctx.globalAlpha=opacity
  const panel=ctx.createLinearGradient(0,0,640,0)
  for(const [k,col] of [[0,'#61798e'],[.28,'#c5d2de'],[.5,'#899cab'],[.72,'#c5d2de'],[1,'#61798e']])panel.addColorStop(k,col)
  ctx.fillStyle=panel;ctx.fillRect(0,0,640,400)
  ctx.fillStyle='#445565';ctx.fillRect(318,0,4,400)
  ctx.fillStyle='#14253a';ctx.fillRect(196,130,248,96)
  ctx.fillStyle='#f6d153';ctx.font='bold 35px system-ui';ctx.textAlign='center'
  ctx.fillText((b.xyz[2]>a.xyz[2]?'↑ ':'↓ ')+(cues[step].floor||''),320,187,224)
  ctx.fillStyle='#5ce1cf';ctx.fillRect(196,219,t*248,7)
  ctx.restore()
 }
 ctx.fillStyle='#091831ed';ctx.fillRect(0,0,640,57)
 ctx.fillStyle=color;ctx.fillRect(0,53,640,4)
 ctx.fillStyle='#fff';ctx.font='bold 23px system-ui';ctx.textAlign='center'
 ctx.fillText([step+1,r.local,r.steps[step].startsWith(cues[step].floor)?"":cues[step].floor,sign(r.steps[step],lang)].filter(Boolean).join(' · '),320,36,608)
 ctx.fillStyle='#0c2036';ctx.fillRect(0,391,640,9)
 ctx.fillStyle='#4da9ff';ctx.fillRect(0,391,640*d/route.length,9)
}
