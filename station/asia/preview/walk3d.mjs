import {tapCard} from './fare.mjs'
import {cue,cueBadge} from './assist.mjs'
import { sign } from './signs.mjs'

const clamp = x => Math.max(0, Math.min(1, x))
const ease = x => clamp(x)**2 * (3-2*clamp(x))
const lift = s => /エレベーター|リフト/.test(s)
const gate = s => !lift(s)&&/改札|Unpaid area/.test(s)&&!/改札(?:口)?(?:前|外|への)|方面改札口前/.test(s)
const movingStairs=s=>/エスカレーターで(?:上へ|下る)/.test(s)
// Kintetsu Kyoto BF-01 gives only the axis and approximate walk length.
// Camera ranges include standoff for the signs. No fare transaction is simulated.
export const kyotoLink=r=>r.operator==='Kintetsu'&&r.en==='Kyoto'&&
 r.steps?.join('|')==='近鉄ホーム前方の改札口を出る|正面へ約10 m|JR新幹線中央口'
export const linkDepth=(i,t)=>i===0?15-4*ease(t):i===1?11-9*ease(t):2

// Synthetic scene coordinates only. The signs and their order come from the record.
function scene(ctx, station, i, t, clue) {
  const label = station.steps[i], code = station.code
  const osaka = station.city === 'Osaka'
  const platform = /ホーム|番線 [0-9]F|Island Line/.test(label)
  const airport = code === 'CG2'
  const outside = /^地上/.test(label) || i === station.steps.length-1 && /出入口/.test(label)
  const color = clue.lines[0]?.color || '#52667e'
  const hall = osaka ? 4.4 : airport ? 5 : 3.5
  const ceil = osaka && platform ? 5.6 : 3.55
  const isLift = lift(label), isGate = gate(label), escalator=movingStairs(label)
  const axis=kyotoLink(station)
  const distance = axis?linkDepth(i,t):isLift ? 5-3.25*ease(t/.29)-2.72*ease((t-.39)/.2)-2.9*ease((t-.84)/.16)
    : isGate ? 5-3.4*ease(t/.48)-4*ease((t-.68)/.32) : 6-6*t
  const project = (x,y,z) => [320+346*x/z, 188+346*(1.56-y)/z]
  function poly(fill, ...points) {
    ctx.fillStyle=fill
    ctx.beginPath()
    for (const point of points) ctx.lineTo(...point)
    ctx.closePath()
    ctx.fill()
  }
  function face(fill,x,y,w,h,z) {
    if(z<.15)return
    const [a,b] = project(x,y+h,z)
    ctx.fillStyle=fill
    ctx.fillRect(a,b,w*346/z,h*346/z)
  }
  function lengthwise(fill,x1,y1,x2,y2,near,far) {
    if(far<=.15)return
    near=Math.max(.15,near)
    poly(fill,project(x1,y1,near),project(x2,y2,near),project(x2,y2,far),project(x1,y1,far))
  }
  function gradient(a,b,top,bottom) {
    const g=ctx.createLinearGradient(0,top,0,bottom)
    g.addColorStop(0,a);g.addColorStop(1,b)
    return g
  }
  ctx.fillStyle=gradient(outside?'#86cefa':'#8d9daa','#eef7ff',0,190)
  ctx.fillRect(0,0,640,400)
  ctx.fillStyle=gradient('#f9fafb',osaka?'#b6b2a9':'#98aebe',188,400)
  ctx.fillRect(0,188,640,212)
  for(let x=-hall;x<hall;x+=1)lengthwise('#40576533',x,0,x+.014,0,.2,45)
  for(let z=distance+31;z>.15;z-=1)lengthwise('#29415a30',-hall,0,hall,0,z,z+.016)
  if(!outside){
    lengthwise('#d2dce4',-hall,ceil,hall,ceil,.2,44)
    for(const side of [-1,1]){
      const wall=side*hall
      lengthwise(airport?'#b7ddf1':platform?'#324550':'#dadfdc',wall,0,wall,ceil,.2,44)
      lengthwise(color,wall,.95,wall,1.08,.2,44)
      lengthwise('#f9ffff',side*1.25,ceil,side*1.6,ceil,.2,44)
      for(let z=distance+33;z>.15;z-=3){
        const x=side*(hall-.88)
        lengthwise('#809197',wall,0,wall,ceil,z,z+.05)
        if(platform){
          lengthwise('#9fbac9',wall,.15,wall,1.98,z,z+2.98)
          lengthwise('#384957',wall,.54,wall,1.75,z+.2,z+2.74)
          lengthwise('#627780',wall,.15,wall,1.98,z+1.42,z+1.55)
          lengthwise(color,wall,.28,wall,.4,z,z+2.98)
        }
        if(osaka && platform){
          for(let k=0;k<9;k++){
            const rib = (n,depth) => project(side*hall*Math.sin(n*Math.PI/18),ceil-2.3+2.3*Math.cos(n*Math.PI/18),depth)
            poly('#627582',rib(k,z),rib(k+1,z),rib(k+1,z+.17),rib(k,z+.17))
          }
        } else lengthwise('#899ba9',0,ceil,wall,ceil,z,z+.12)
        lengthwise('#556670',x,0,x,ceil,z,z+.5)
        face(osaka?'#e3d9c9':'#eef2f2',x-.18,0,.36,ceil,z)
        face(color,x-.18,1.2,.36,.31,z)
        face('#304457',x-.18,0,.36,.18,z)
      }
    }
  }
  const d=distance
  if(axis){
    // A wayfinding marker, not a reproduction of the station facade.
    face('#164676',-2.8,1.67,5.6,.84,d)
    face('#ebf5ff',-2.8,1.64,5.6,.03,d)
    for(const x of [-1.7,1.7])face('#d0dbe4',x-.15,0,.30,1.64,d)
    const [x,y]=project(0,1.95,d)
    ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold '+(125/d)+'px system-ui'
    ctx.fillText(station.steps[2],x,y,1650/d)
  }
  if(!isLift || d>1.85 || t>.93){
    // Blue app overlay shows checkpoint order. No surveyed floor markings.
    const end=axis?d:isGate||isLift?Math.max(1.65,d+.3):25
    const pt=(q,u=0)=>project(u,.032,q)
    lengthwise('#0068fd3d',-.4,.023,.4,.023,1,end)
    lengthwise('#136afa',-.27,.026,.27,.026,1,end)
    const turn=clue.kind==='left'?-1:clue.kind==='right'?1:0
    if(!turn)for(let q=distance+28.2;q>2.4;q-=1.41){
      if(q+.326<end)poly('#fff',pt(q,-.214),pt(q+.326),pt(q,.214),pt(q-.135,.214),pt(q+.155),pt(q-.135,-.214))
    }
    if(end>3.4){
      const g=.529,z=3.22
      for(const [r,col] of [[1.4,'#005aff26'],[1,'#fff'],[.88,'#076dff']]){
        poly(col,...Array.from({length:44},(_,i)=>pt(z+Math.sin(i*.1428)*g*r,Math.cos(i*.1428)*g*r)))
      }
      if(turn)poly('#fff',pt(z-g*.46,-turn*g*.48),pt(z,turn*g*.69),pt(z+g*.46,-turn*g*.48),pt(z,-turn*g*.22))
      else poly('#fff',pt(z-g*.45,-g*.506),pt(z+g*.69),pt(z-g*.45,g*.506),pt(z-g*.222))
    }
  }
  if(isLift){
    // Two thresholds hide the transition while the cabin moves.
    const sideWall=gradient('#566572','#cbd6da',0,400)
    for(const side of [-1,1]){
      lengthwise(sideWall,side*1.1,0,side*1.1,2.6,d,d+2.6)
      lengthwise('#eff5f8',side*1.1,.87,side*1.1,.94,d,d+2.6)
    }
    lengthwise('#c8cfce',-1.1,0,1.1,0,d,d+2.6)
    lengthwise('#f8ffff',-1.1,2.6,1.1,2.6,d,d+2.6)
    function doors(z,open){
      face('#3f5062',-1.3,0,.49,2.65,z)
      face('#3f5062',.81,0,.49,2.65,z)
      face('#26394b',-1.3,2.25,2.6,.4,z)
      for(const s of [-1,1]){
        const x=s>0?.81*open:-.81
        face(gradient('#cfd7da','#7b909f',0,400),x,0,.81*(1-open),2.25,z)
        if(open<1)face('#455969',s*.81*open-.006,0,.012,2.25,z)
      }
      face('#0c2034',.89,1.07,.16,.39,z)
      face(t<.22?'#bdd0d9':'#64ffc9',.93,1.26,.08,.08,z)
      face('#f8fdff',-.36,2.32,.72,.08,z)
      if(t>.58&&t<.76&&z>.15){
        const levels=station.floors||[]
        const from=levels[i-1],to=levels[i]||levels[i+1]
        const numeric=f=>/^B?\d+F$/.test(f)?parseInt(f.replace('B','-')):NaN
        const delta=numeric(to)-numeric(from)
        const direction=Math.sign(delta)||0
        const y=1.25+direction*.24*((t-.67)/.18)
        face('#132e44',-.18,1.07,.36,.55,z)
        if(direction){
          poly('#4ef7bd',project(-.1,y,z),project(0,y+.13*direction,z),project(.1,y,z))
          const [cx,cy]=project(0,1.51,z)
          ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 26px system-ui'
          ctx.fillText(t<.68?from:to,cx,cy)
        }else face('#4ef7bd',-.1,1.31,.2,.025,z)
      }
      if(z>.15){
        const [x,y]=project(0,1.8,z)
        ctx.fillStyle='#113955';ctx.textAlign='center';ctx.font='bold '+(52/z)+'px system-ui'
        if(open<.03 && t<.56)ctx.fillText('↕',x,y)
      }
    }
    doors(d+2.6,ease((t-.75)/.1))
    doors(d,ease((t-.28)/.12))
  }
  if(isGate&&!axis){
    for(const s of [-1,1]){
      const x=s*.55
      lengthwise('#344955',x,0,x,1.03,d,d+1.36)
      lengthwise('#b2c2c7',x,1.03,x+s*.4,1.03,d,d+1.36)
      face('#8ea2aa',s>0?x:x-.4,0,.4,1.03,d)
      face('#21394d',s>0?x:x-.4,.61,.4,.42,d)
      face(t<.59?'#ffd84b':'#54ffb8',x+s*.2-.08,.75,.16,.05,d)
      const wing=.55*(1-ease((t-.58)/.1))
      face('#1da3b9',s>0?x-wing:x,.21,wing,.68,d+.33)
    }
    tapCard(ctx,station.country||(station.city==='Hong Kong'?'HK':'JP'),t)
  }
  // A schematic moving staircase only when the operator specifies up/down.
  // Camera and treads share the same vertical profile on the inclined section.
  if(escalator){
    const up=/上へ/.test(label)?1:-1
    const eye=-4+16*t
    const height=z=>up*3.2*clamp(z/8)
    const tilt=Math.atan(.4)*up*ease((eye+2)/3)*ease((10-eye)/3)
    const at=(x,y,z)=>{
      const h=y+height(z)-height(eye)-1.56,f=z-eye
      const depth=Math.max(.1,f*Math.cos(tilt)+h*Math.sin(tilt))
      return [320+346*x/depth,181-346*(h*Math.cos(tilt)-f*Math.sin(tilt))/depth]
    }
    ctx.fillStyle=gradient('#9caebb','#ecf3f6',0,285)
    ctx.fillRect(0,0,640,400)
    const step=.4,offset=eye-Math.floor(eye/step)*step
    for(let k=72;k>=-12;k--){
      const a=k*step+offset,b=a+step
      if(a-eye<.2)continue
      const dy=height(a)-height(b)
      const quad=(fill,x1,x2,y,h)=>poly(fill,at(x1,y,a),at(x2,y,a),at(x2,h,b),at(x1,h,b))
      quad('#ced6da',-4,4,-.05,-.05)
      for(const side of [-1,1]){
        const x=side*4
        poly('#dee5e8',at(x,0,a),at(x,4,a),at(x,4,b),at(x,0,b))
        quad('#f8ffff',side*1.6,side*1.9,3.6,3.6)
      }
      if(a< -1||a>=9)continue
      quad('#536572',-.85,.85,0,dy)
      for(let j=-7;j<=7;j++)quad('#819098',j*.11,j*.11+.012,0,dy)
      poly('#243944',at(-.85,dy,b),at(.85,dy,b),at(.85,0,b),at(-.85,0,b))
      quad('#ffcb44',-.85,-.814,.01,dy+.01)
      quad('#ffcb44',.814,.85,.01,dy+.01)
      poly('#ffe481',at(-.85,0,a),at(.85,0,a),at(.85,.018,a+.032),at(-.85,.018,a+.032))
      if(a>=-1&&a<9)for(const side of [-1,1]){
        const x=side*.86
        poly('#7aabbfcc',at(x,0,a),at(x,.94,a),at(x,.94,b),at(x,0,b))
        quad('#253743',x-.07,x+.07,.98,.98)
        quad('#ecfaff',x-.04,x+.04,.87,.87)
      }
    }
  }
  // The entrance marker fills the upper view as the walker reaches it.
  if(axis&&d<4.7)return
  // The fixed overlay keeps typography stable during perspective movement.
  ctx.fillStyle=outside?'#ffe062':'#0d2339'
  ctx.beginPath();ctx.roundRect(92,19,456,66,9);ctx.fill()
  ctx.fillStyle=color;ctx.fillRect(105,30,7,44)
  ctx.textAlign='center';ctx.fillStyle=outside?'#0d2339':'white'
  ctx.font='700 24px system-ui,sans-serif'
  // Keep the original text at a legible width instead of squeezing long names.
  const full=(clue.arrow?clue.arrow+' ':'')+label
  if(ctx.measureText(full).width<=408)ctx.fillText(full,327,60)
  else{
    let a='',b=''
    ctx.font='700 21px system-ui,sans-serif'
    for(const word of full.split(/(\s+|(?=[\u3000-\u9fff]))/u)){
      if(b||ctx.measureText(a+word).width>405)b+=word
      else a+=word
    }
    ctx.fillText(a.trim(),327,46,408)
    ctx.fillText(b.trim(),327,71,408)
  }
  const fade=axis?0:Math.max(i>0?1-t*16:0,i<station.steps.length-1?(t-.94)*16.67:0)
  if(fade>0){ctx.fillStyle='rgba(233,243,255,'+clamp(fade)+')';ctx.fillRect(0,0,640,400)}
}

// The depth axis represents checkpoint order only. No inferred turns, walls,
// walking lengths or facility positions. The card is stable while the path moves.
function signSequence(ctx,cues,i,phase,lang){
 const c=cues[i],next=cues[i+1],accent=c.lines[0]?.color||'#478fff'
 const grad=ctx.createLinearGradient(0,0,0,400)
 grad.addColorStop(0,'#091d38');grad.addColorStop(1,'#163c60')
 ctx.fillStyle=grad;ctx.fillRect(0,0,640,400)
 function stroke(color,width,...points){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath()
  points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke()
 }
 const p=(x,z)=>[320+310*x/z,210+150/z]
 for(let x=-8;x<=8;x++)stroke('#36546f',1,p(x,.74),p(x,12))
 for(let j=11;j>0;j--){
  const z=j+1-ease(phase)
  stroke('#36546f',1,p(-9,z),p(9,z))
 }
 for(const [w,col] of [[.45,'#ffffff'],[.40,'#347aff']]){
  ctx.fillStyle=col;ctx.beginPath()
  for(const point of [p(-w,.7),p(-w,8),p(w,8),p(w,.7)])ctx.lineTo(...point)
  ctx.fill()
 }
 for(let j=0;j<5;j++){
  const z=1.05+j+ease(phase)
  stroke('#eafaff',5/z,p(-.17,z),p(0,z+.15),p(.17,z))
 }
 const label=(text,x,y,size,max,color='white')=>{
  ctx.fillStyle=color;ctx.font='700 '+size+'px system-ui,sans-serif'
  ctx.textAlign='center';ctx.fillText(text,x,y,max)
 }
 ctx.fillStyle='#f7fbff';ctx.beginPath();ctx.roundRect(36,24,568,187,20);ctx.fill()
 ctx.fillStyle=accent;ctx.fillRect(54,47,8,140)
 label([c.arrow,c.title,c.floor].filter(Boolean).join('   '),325,73,31,495,'#163759')
 label(c.raw,325,126,34,490,'#0a1935')
 const translation=sign(c.raw,lang)
 label(translation!==c.raw?translation:c.lines.map(l=>l.name).join(' · '),325,172,25,490,'#1a548c')
 // A vertical level gauge is shown only for a known pair of floors.
 const levels=c.floor.split(' → ')
 if(levels.length===2){
  const rank=f=>/^B/.test(f)?-parseInt(f.slice(1)):parseInt(f)
  const dy=rank(levels[1])-rank(levels[0])
  if(Number.isFinite(dy)&&dy){
   const a=dy>0?338:253,b=591-a
   stroke('#ccddee',5,[98,a],[98,b])
   levels.forEach((f,k)=>label(f,152,k?b+9:a+9,24,70))
   ctx.fillStyle='#ffe170';ctx.beginPath();ctx.arc(98,a+(b-a)*ease(phase),12,0,Math.PI*2);ctx.fill()
  }
 }
 const width=510/cues.length
 for(let k=0;k<cues.length;k++){
  ctx.fillStyle=k<i?'#8eecdb':k===i?'#ffdb74':'#6984a3'
  ctx.fillRect(65+k*width,378,width-5,6)
 }
 label((i+1)+' / '+cues.length,517,280,30,130)
 if(next)label('›  '+next.title,517,328,23,165,'#d6eeff')
}

export function walk3d(container, station, step=0, lang=0) {
  if(!station.steps?.length)return
  const txt=(...a)=>a[lang]||a[0]
  const warning=station.sequenceOnly?txt('Order only · Not a floor plan','표지 순서만 표시 · 실제 배치 미확인','順序のみ・実際の配置は未確認','仅示顺序，布局未核实','僅示次序，佈局未核實'):txt('C · Blue path is virtual','C등급 · 파란 선은 앱 표시','C等級 · 青い線はアプリの表示','C级 · 蓝线为应用示意','C級 · 藍線為應用程式示意')
  const play=txt('Play','재생','再生','播放','播放'), pause=txt('Pause','정지','一時停止','暂停','暫停')
  const node=tag=>document.createElement(tag)
  const canvas=node('canvas'), info=node('small'), text=node('div'), controls=node('div'), button=node('button'), slider=node('input')
  canvas.width=960;canvas.height=600
  canvas.style='display:block;width:100%;height:auto;border-radius:14px;margin:8px 0'
  canvas.setAttribute('aria-hidden','true')
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx)return
  ctx.scale(1.5,1.5)
  controls.style='display:flex;align-items:center;gap:10px'
  info.className='cue-preview'
  info.textContent=cue(station,station,0,lang).preview+' · '+warning
  button.type='button'
  button.style='justify-content:center;background:#e3efff;color:#124291;border-radius:12px;min-width:85px;padding:6px'
  slider.type='range';slider.min=0;slider.step='.01';slider.max=station.steps.length
  slider.setAttribute('aria-label',txt('Preview position','재생 위치','再生位置','播放位置','播放位置'))
  controls.append(button,slider)
  container.replaceChildren(info,canvas,text,controls)
  const limit=station.steps.length
  const cues=station.steps.map((_,i)=>cue(station,station,i,lang))
  let pos=Math.max(0,Math.min(step,limit-1)), last=0, frame=0, previous=-1
  function render(){
    const i=Math.min(limit-1,Math.floor(pos))
    const phase=pos-i
    if(station.sequenceOnly)signSequence(ctx,cues,i,phase,lang)
    else scene(ctx,station,i,frame||kyotoLink(station) ? phase : .065+phase*.87,cues[i])
    if(i!==previous){
      const clue=cues[i]
      text.className='scene-clue'
      text.innerHTML=cueBadge(clue)
      const translated=sign(clue.raw,lang)
      const position=[(i+1)+' / '+limit,clue.floor,translated].filter(Boolean).join(' · ')
      text.append(position)
      if(translated!==clue.raw){
        const native=node('small')
        native.textContent=clue.raw
        text.append(native)
      }
      slider.setAttribute('aria-valuetext',text.textContent)
      previous=i
    }
    slider.value=pos
  }
  function tick(time){
    if(!canvas.isConnected){stop();return}
    const s=station.steps[Math.floor(pos)]
    const duration=station.sequenceOnly?4500:kyotoLink(station)?[4000,8500,1600][Math.floor(pos)]:movingStairs(s)?12000:lift(s)?9200:gate(s)?6600:4800
    if(last)pos=Math.min(limit,pos+Math.min(80,time-last)/duration)
    last=time
    render()
    if(pos>=limit)stop()
    else frame=requestAnimationFrame(tick)
  }
  function stop(){
    cancelAnimationFrame(frame);frame=0;last=0
    button.textContent='▶ '+play
  }
  function start(){
    if(pos>=limit)pos=0
    if(!kyotoLink(station)&&pos===Math.floor(pos))pos+=.065
    button.textContent='Ⅱ '+pause
    frame=requestAnimationFrame(tick)
  }
  button.onclick=()=>frame?stop():start()
  slider.oninput=()=>{stop();pos=slider.valueAsNumber;render()}
  render()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)stop()
  else start()
  return stop
}
