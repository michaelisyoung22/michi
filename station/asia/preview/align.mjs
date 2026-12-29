import anchors from './anchors.mjs'
import {sign} from './signs.mjs'

// Match the operator and the exact sign. Repeated lift names need both neighbours.
export function alignment(row,plan){
 if(row.country!=='JP'||!plan?.steps)return []
 const s=plan.steps
 if(plan.stopAtLift&&row.operator==='Tokyo Metro'&&s.length===2){
  const ids=row.code==='M17'&&s[0]==='丸ノ内線 ホーム（中央）'?['tokyoApproach','tLift']:
    row.code==='M08'&&s[0]==='丸ノ内線 ホーム（池袋寄り）'?['shinjukuApproach','sLift']:[]
  return ids.map((id,i)=>({i,id,label:s[i],lines:anchors[id].lines}))
 }
 const labels={
  '東京/Tokyo Metro':{'丸ノ内線 ホーム（中央）':'tokyo','エレベーターで B1F へ':'tLift','東京メトロ中央改札を出る':'metroGate','JR線の案内に従う':'toJR','JR丸の内地下中央口':'jrGate','M10 出入口（オアゾ内 5:10～終車時）':'m10'},
  '新宿/Tokyo Metro':{'丸ノ内線 ホーム（池袋寄り）':'shinjuku','東改札':'mEast','B12a 出入口':'b12','メトロプロムナード 東改札付近':'promenade'},
  '新宿/JR East':{'成田エクスプレス 5・6番線':'narita','新南改札 5:45～24:00':'south','東改札 B1F':'east','西改札 B1F':'west','東改札外 B1F':'east','東西自由通路':'eastWest','西改札前 B1F':'west'},
  '渋谷/Tokyo Metro':{'半蔵門線 ホーム（押上寄り）':'shibuya'},
  '渋谷/JR East':{'ハチ公改札 1F':'hachi','新南改札 3F':'newSouth'},
  '池袋/Tokyo Metro':{'有楽町線 ホーム（和光市寄り）':'ikebukuro','4番出入口（エソラ）':'esola'}
 }[row.local+'/'+row.operator]
 if(!labels)return []
 return s.flatMap((label,i)=>{
  let id=labels[label]
  if(label==='エレベーター'&&labels[s[i-1]]==='shinjuku'&&labels[s[i+1]]==='mEast')id='sLift'
  if(id==='toJR'&&(labels[s[i-1]]!=='metroGate'||labels[s[i+1]]!=='jrGate'))return []
  if(!Object.hasOwn(anchors,id))return []
  const via=id==='metroGate'&&labels[s[i-1]]==='tLift'?'toCentral':id==='mEast'&&s[i-1]==='エレベーター'&&labels[s[i-2]]==='shinjuku'?'toEast':null
  return [{i,id,label,lines:[...(via?anchors[via].lines:[]),...anchors[id].lines]}]
 })
}
export function legend(points,step,lang){
 const active=points.find(p=>p.i===step)
 const text=(...v)=>v[lang]
 return '<small>'+text('Approximate plan view on 3D surroundings. No floor heights or step-free verification.','주변 3D 위에 평면 위치를 표시합니다. 층 높이와 무장애 이동은 미확인입니다.','周辺3D上の平面位置です。高さとバリアフリー経路は未確認です。','三维周边叠加平面位置。楼层高度及无障碍通行未核实。','立體周邊疊加平面位置。樓層高度及無障礙通行未核實。')+'</small><strong role="status">'+
 (active?'● '+sign(active.label,lang):text('This step is unmapped. Compare nearby signs.','이 단계의 좌표는 없습니다. 앞뒤 표지를 대조하세요.','位置未確認。前後の目印をご確認ください。','位置未核实，请核对前后路标。','位置未核實，請核對前後路標。'))+'</strong><div class="anchorSteps">'+
 points.map(p=>'<button data-act="point'+p.i+'" aria-current="'+(p===active?'step':'false')+'">'+(p.i+1)+' · '+sign(p.label,lang)+'</button>').join('')+'</div><small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · <a href="./anchors.mjs" download>ODbL 1.0 ↓</a></small>'
}

// Project only surveyed map geometry. Never interpolate between disconnected features.
export function overlay(canvas,points,step){
 const wrap=document.createElement('div'),layer=document.createElement('canvas')
 wrap.className='projected'
 layer.width=760;layer.height=680;layer.setAttribute('aria-hidden','true')
 canvas.before(wrap);wrap.append(canvas,layer)
 const ctx=layer.getContext('2d')
 const ordered=[...points].sort((a,b)=>Number(a.i===step)-Number(b.i===step))
 const coords=points.flatMap(p=>p.lines.flat())
 const center=[0,1].map(i=>{
  const all=coords.map(p=>p[i])
  return (Math.max(...all)+Math.min(...all))/2
 })
 const approach=points[0]?.id.endsWith("Approach")
 const radius=Math.max(approach?9:58,...coords.map(([e,n])=>Math.hypot(e-center[0],n-center[1])))
 function draw(angle,k,x,y,overview){
  let direction
  const c=Math.cos(angle),s=Math.sin(angle)
  ctx.clearRect(0,0,760,680)
  ctx.lineCap=ctx.lineJoin='round'
  if(approach){
   const path=points[0].lines[0]
   const pixels=path.map(([e,n])=>[380*(1+x+(e*c-n*s)*k),340*(1-y-1.117647*.70*(e*s+n*c)*k)])
   ctx.save()
   ctx.beginPath()
   for(const p of pixels)ctx.lineTo(...p)
   ctx.lineWidth=26;ctx.strokeStyle='white';ctx.stroke()
   ctx.lineWidth=17;ctx.strokeStyle='#145ff1';ctx.stroke()
   ctx.restore()
  }
  for(const p of ordered){
   const active=p.i===step
   const color=active?'#ffec59':approach?'#1764ff':'#54f4ff'
   let mark
   for(const line of p.lines){
    ctx.beginPath()
    const projected=[]
    for(const [e,n] of line){
     const u=380*(1+x+(e*c-n*s)*k),v=340*(1-y-1.117647*.70*(e*s+n*c)*k)
     projected.push([u,v])
     if(line.length===1||projected.length===Math.ceil(line.length/2))mark=[u,v]
     if(line.length===1)ctx.arc(u,v,active?17:10,0,2*Math.PI)
     else ctx.lineTo(u,v)
    }
    if(active&&(p.id==='toJR'||p.id==='eastWest'||p.id==='promenade')){
     const lengths=projected.slice(1).map(([u,v],i)=>Math.hypot(u-projected[i][0],v-projected[i][1]))
     const total=lengths.reduce((a,b)=>a+b,0)
     let remaining=total*.58
     for(const [i,d] of lengths.entries()){
      if(remaining>d){remaining-=d;continue}
      const [a,b]=projected[i],[u,v]=projected[i+1]
      if(total>90&&d>0)direction=[a+(u-a)*remaining/d,b+(v-b)*remaining/d,Math.atan2(v-b,u-a)]
      break
     }
     mark=projected.at(-1)
    }
    if(approach&&line.length>1){mark=projected[0];continue}
    ctx.lineWidth=active?19:12;ctx.strokeStyle='#061b39';ctx.stroke()
    ctx.lineWidth=active?11:5;ctx.strokeStyle=color;ctx.stroke()
    if(line.length===1){ctx.fillStyle=color;ctx.fill()}
   }
   if(active){
    const [u,v]=mark
    ctx.fillStyle=color
    ctx.beginPath();ctx.arc(u,v-58,33,0,2*Math.PI)
    ctx.moveTo(u-20,v-34);ctx.lineTo(u,v-5);ctx.lineTo(u+20,v-34)
    ctx.fill()
    ctx.fillStyle='#061b39';ctx.font='bold 39px system-ui';ctx.textAlign='center'
    ctx.fillText(String(step+1),u,v-45)
   }
  }
  if(direction){
   const [u,v,a]=direction
   ctx.save();ctx.translate(u,v);ctx.rotate(a)
   ctx.beginPath();ctx.moveTo(23,0);ctx.lineTo(-15,18);ctx.lineTo(-8,0);ctx.lineTo(-15,-18);ctx.closePath()
   ctx.strokeStyle='#061b39';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='#ffec59';ctx.fill();ctx.restore()
  }
  if(!overview)return
  // Fixed north-up overview includes the mall even for platforms beyond its footprint.
  ctx.clearRect(516,16,228,204)
  ctx.strokeStyle='#afcdec';ctx.lineWidth=3;ctx.strokeRect(516,16,228,204)
  ctx.strokeStyle='#ffec59';ctx.lineWidth=6
  ctx.beginPath()
  ctx.arc(630+114*center[0]*overview,118-114*.70*center[1]*overview,Math.max(8,radius*overview*114),0,2*Math.PI)
  ctx.stroke()
 }
 return {center,radius,draw}
}
