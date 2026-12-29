import {trajectory,ribbon,travel} from './journey3d.mjs'
import {tapCard} from './fare.mjs'
import {cue,cueBadge} from './assist.mjs'
import { sign } from './signs.mjs'

const clamp = x => Math.max(0, Math.min(1, x))
const ease = x => clamp(x)**2 * (3-2*clamp(x))
// Only a recorded facility can trigger its animation. An area outside the
// gates, a directional sign or a gate mentioned as a landmark is not a tap.
const level=f=>/^B?\d+F$/.test(f)?parseInt(f.replace('B','-')):NaN
export function segment(station,i){
  const s=station.steps[i], levels=station.floors||[]
  if(station.stopAtLift&&i===station.steps.length-1)return {kind:"entrance",turn:0,vertical:0}
  const from=levels[i-1],to=levels[i]||levels[i+1]
  const delta=level(to)-level(from)
  const vertical=Number.isFinite(delta)?Math.sign(delta):/上へ|上がる/.test(s)?1:/下へ|下りる|下る/.test(s)?-1:0
  const turn=/左折|左へ/.test(s)?-1:/右折|右へ/.test(s)?1:0
  const lift=/エレベーター|リフト/.test(s)&&!/なし|専用口|階段[（(]|階段\(/.test(s)
  const moving=!lift&&/エスカレーター/.test(s)&&!!vertical
  const gate=!/通過|通り過ぎ/.test(s)&&/改札|乗車券を確認して入場|のりかえ口/.test(s)&&!/改札(?:口)?(?:付近|前|外|内連絡|への)|方面改札口前|エレベーター/.test(s)
  const crossing=/横断歩道を渡る|信号を渡る|交差点を渡る/.test(s)
  const bridge=/連絡橋/i.test(s)
  const platform=/番線|ホーム|番のりば|Line [1-9] · |Airport Express [1-9] · /.test(s)&&!/側へ|経由/.test(s)
  const outdoor=crossing||/^地上|^駅を出て|^徒歩 /.test(s)
  const kind=lift?'lift':moving?'escalator':gate?'gate':crossing?'crossing':outdoor?'street':bridge?'bridge':platform?'platform':/スロープ/.test(s)?'ramp':/ターミナル|Terminal |ロビー/.test(s)?'terminal':'hall'
  // Kintetsu Kyoto BF-02, page 2. Match the exact landmark chain
  // before rendering its stair bank and the upper concourse.
  const west=station.operator==='Kintetsu'&&station.en==='Kyoto'&&
    station.steps.join('|')==='近鉄ホーム前方の改札口を出る|左へ約30 m|階段右のエレベーターで1階分上がる|約50 m直進|右手のJR在来線西改札口'
  // MTR ADM layout pairs platforms by level. Ordering is the itinerary's,
  // never an inferred left or right relative to the traveller.
  const pair=station.operator==='MTR'&&station.code==='ADM'&&station.steps.length===2&&
    station.steps.map(v=>v.match(/^(L[23]) · (?:Island|Tsuen Wan) Line ([1-4]) · /))
  const deck=pair&&pair[0]&&pair[1]&&pair[0][1]===pair[1][1]&&
    ['L234','L312'].includes(pair[0][1]+pair[0][2]+pair[1][2])?
    {level:pair[0][1],platforms:pair.map(m=>m[2])}:null
  const namba=station.operator==='Kintetsu'&&station.en==='Osaka-Namba'
  const bearing=namba?(/背後/.test(s)?'↶':/右斜め/.test(s)?'↗':/左斜め/.test(s)?'↖':/右手の大阪/.test(s)?'→':''):''
  return {namba,bearing,kind,vertical,from,to,turn,west,deck,through:gate&&/改札(?:口)?を出|乗車券を確認して入場|乗換改札口/.test(s)}
}
// Kintetsu Kyoto BF-01 gives only the axis and approximate walk length.
// Camera ranges include standoff for the signs. No fare transaction is simulated.
export const kyotoLink=r=>r.operator==='Kintetsu'&&r.en==='Kyoto'&&
 r.steps?.join('|')==='近鉄ホーム前方の改札口を出る|正面へ約10 m|JR新幹線中央口'
export const linkDepth=(i,t)=>i===0?15-4*ease(t):i===1?11-9*ease(t):2

// Synthetic scene coordinates only. The signs and their order come from the record.
function scene(ctx, station, i, t, clue, part) {
  const label = station.steps[i]
  const osaka = station.city === 'Osaka'
  const platform = part.kind==='platform'
  const airport = part.kind==='terminal'
  const outside = ['crossing','street'].includes(part.kind)
  const bridge=part.kind==='bridge'
  const color = clue.lines[0]?.color || '#61768b'
  const hall = bridge?2.45:platform?3.75:airport?5.25:part.kind==='hall'?4.6:3.35
  const upper=part.west&&i>=3
  const ceil = upper?5:bridge?3.08:osaka && platform?5.6:airport?5.4:3.55
  const isLift=part.kind==='lift',isGate=part.kind==='gate',escalator=part.kind==='escalator'
  const axis=kyotoLink(station)
  // The virtual camera stops at gates unless the record specifies passage.
  const distance = axis?linkDepth(i,t):isLift ? 6-4.25*ease(t/.28)-2.72*ease((t-.39)/.2)-3.9*ease((t-.84)/.16)
    : isGate ? 6-4.4*ease(t/.48)-(part.through?4*ease((t-.68)/.32):0) : 8-6.4*t
  const focal=346
  const project = (x,y,z) => [320+focal*x/z, 188+focal*(1.56-y)/z]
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
  // Movable texture coordinates keep grout, reflections and beams anchored in world space.
  const phase=(distance%3.2+3.2)%3.2
  const steel=(x,w)=>{
    const g=ctx.createLinearGradient(x,0,x+w,0)
    for(const [p,col] of [[0,'#657786'],[.07,'#ebf1f2'],[.22,'#b5c5d0'],[.58,'#8797a5'],[.92,'#e4ebed'],[1,'#768796']])g.addColorStop(p,col)
    return g
  }
  const daylight=outside||bridge||airport
  ctx.fillStyle=gradient(daylight?'#5d9ccc':'#657281','#fffef7',0,190)
  ctx.fillRect(0,0,640,400)
  ctx.fillStyle=gradient(outside?'#adb5bb':'#d6dfe4',outside?'#4e5b64':osaka?'#9e9284':'#657486',188,400)
  ctx.fillRect(0,188,640,212)
  if(part.kind==='crossing'){
    const curb=distance+6.4
    lengthwise('#65717b',-35,0,35,0,curb,42)
    lengthwise('#bdc6cb',-35,.06,35,.06,curb,42)
    lengthwise('#dde8ea',-35,.075,35,.075,curb,curb+.3)
    for(let z=curb-1.2;z>.1;z-=1.2)lengthwise('#f0f1e9',-2,0,2,0,z,z+.64)
  }else{
    for(let x=-6;x<6;x+=.8)lengthwise('#26394f55',x,0,x+.008,0,.22,36)
    for(let z=phase%.8;z<20;z+=.8){
      lengthwise('#34404d55',-hall,0,hall,0,z,z+.009)
      lengthwise('#ffffff45',-hall,0,hall,0,z+.01,z+.014)
    }
  }
  if(!outside){
    const warm=osaka||station.en==='Tokyo'
    lengthwise(gradient(warm?'#8b8379':'#8495a3','#cdd6da',0,180),-hall,ceil,hall,ceil,.2,42)
    for(let x=-hall;x<=hall;x+=.32)lengthwise('#35455455',x,ceil,x+.018,ceil,.2,28)
    for(const side of [-1,1]){
      const wall=side*hall
      const column=side*(hall-.77)
      const sky=gradient('#74acce','#f6ffff',35,225)
      const wallColor=gradient(warm?'#fff2da':'#dce8ec',warm?'#ad9c88':'#7b909c',70,350)
      lengthwise(bridge||airport?sky:wallColor,wall,0,wall,ceil,.2,42)
      for(let j=0;j<6;j++){
        const x=side*(hall-j*.105)
        lengthwise('rgba(19,35,49,'+(.16-j*.024)+')',x,0,x-side*.12,0,.3,35)
      }
      lengthwise('#35485c',wall,0,wall,.18,.2,40)
      if(!bridge)lengthwise(color,wall,1.03,wall,1.16,.2,40)
      const rail=side*(bridge?1:1.5)
      lengthwise('#34435b',rail,ceil-.03,rail+side*.38,ceil-.03,.2,37)
      for(let n=0;n<5;n++){
        lengthwise('#faffff19',rail-side*n*.115,ceil-.065,rail+side*(.38+n*.115),ceil-.065,.4,34)
        lengthwise('#f9ffff09',rail-side*n*.17,0,rail+side*(.38+n*.17),0,.3,30)
      }
      for(let j=11;j>=0;j--){
        const z=phase+j*3.2
        const x=column
        const lit=warm?'#fff6dd':'#f2ffff'
        lengthwise(lit,rail+side*.035,ceil-.08,rail+side*.34,ceil-.08,z+.2,z+3.02)
        lengthwise('#ffffff30',rail,0,rail+side*.38,0,z+.28,z+2.92)
        lengthwise('#526576',wall,0,wall,ceil,z,z+.06)
        if(platform||bridge||airport){
          // Tinted translucent wall treatment, no inferred platform doors.
          lengthwise(platform?'#34495b':'#a7d4e64d',wall,.18,wall,2.48,z+.06,z+3.18)
          lengthwise('#d4f6ff38',wall,1.25,wall,2.24,z+.08,z+3.17)
          lengthwise(color,wall,.56,wall,.73,z+.08,z+3.17)
          if(z>.2)poly('#ffffff35',project(wall,.25,z+.3),project(wall,.25,z+.72),project(wall,2.22,z+1.46),project(wall,2.22,z+1.07))
        }else{
          for(let k=1;k<=5;k++)lengthwise('#36465740',wall,k*.55,wall,k*.55+.012,z,z+3.2)
        }
        if(osaka && platform||upper){
          for(let k=0;k<9;k++){
            const rib = (n,depth) => project(side*hall*Math.sin(n*Math.PI/18),ceil-2.3+2.3*Math.cos(n*Math.PI/18),depth)
            if(z>.17)poly('#627582',rib(k,z),rib(k+1,z),rib(k+1,z+.17),rib(k,z+.17))
          }
        } else lengthwise('#52616f',0,ceil,wall,ceil,z,z+.07)
        if(bridge||airport){
          lengthwise('#dbe5ed',wall-side*.12,0,wall-side*.12,ceil,z,z+.12)
          face('#4d6474',wall-.09,0,.18,ceil,z)
          continue
        }
        if((j-Math.floor(distance/3.2))%2)continue
        for(let k=4;k>0;k--)lengthwise('#10263719',x-.21-k*.07,0,x+.21+k*.07,0,z-.07*k,z+.58+.09*k)
        lengthwise('#586775',x-side*.23,0,x-side*.23,ceil,z,z+.58)
        lengthwise(color,x-side*.23,1.25,x-side*.23,1.43,z,z+.58)
        face(warm?'#f3ebe2':'#d4dee4',x-.23,0,.46,ceil,z)
        face('#ffffffbb',x-.23,0,.028,ceil,z)
        face(color,x-.23,1.25,.46,.18,z)
        face('#324253',x-.23,0,.46,.24,z)
        face('#627481',x-.245,ceil-.16,.49,.16,z)
      }
    }
  }
  const fog=ctx.createRadialGradient(320,188,2,320,188,daylight?176:90)
  fog.addColorStop(0,daylight?'#fffef9ee':'#e8f6ffb5');fog.addColorStop(1,'#d8efff00')
  ctx.fillStyle=fog;ctx.fillRect(0,0,640,400)
  const d=distance
  // A suspended context plate is an app annotation. Never infer a
  // platform number from a station code or a floor from its neighbours.
  if(!axis&&!outside&&!isLift&&!escalator&&d>0){
    const z=d+3.5
    const number=platform&&(label.match(/(\d+(?:[～･・]\d+)*)番(?:線|のりば)/)?.[1]||
      label.match(/(?:Line|Airport Express) (\d+) · /)?.[1])
    const title=[station.local,station.en].filter((v,n,a)=>v&&a.indexOf(v)===n).join('  ')
    const marker=number||clue.floor||''
    for(const x of [-1.39,1.39])face('#354754',x,2.91,.044,ceil-2.91,z)
    face('#1b2531',-1.87,2.12,3.74,.81,z)
    face('#607686',-1.87,2.91,3.74,.035,z)
    face('#0b1827',-1.84,2.16,3.68,.72,z)
    face(color,-1.84,2.16,3.68,.085,z)
    if(marker){
      face('#eff6fb',-1.77,2.31,.58,.51,z)
      ctx.textAlign='center';ctx.fillStyle='#10283b'
      ctx.font='bold '+(130/z)+'px system-ui'
      ctx.fillText(marker,...project(-1.48,2.43,z),180/z)
    }
    ctx.textAlign='center';ctx.fillStyle='#fff'
    ctx.font='bold '+(107/z)+'px system-ui'
    ctx.fillText(title,...project(marker ? .31 : 0,2.46,z),(marker?967:1190)/z)
    if(part.deck){
      // Paired line indices read as two rows, not a directional arrow.
      face('#0c2339',-1.87,1.23,3.74,.9,z)
      for(const [k,n] of part.deck.platforms.entries()){
        const y=1.72-.42*k
        face(n==='2'||n==='3'?'#0075c2':'#e2231a',-1.77,y,.46,.37,z)
        ctx.font='bold '+(96/z)+'px system-ui'
        ctx.fillStyle='#fff'
        ctx.fillText(n,...project(-1.54,y+.09,z))
        ctx.fillStyle=i===k?'#ffdf71':'#fff'
        ctx.fillText(part.deck.level+' · '+station.steps[k].split(' · ').at(-1),...project(.22,y+.09,z),995/z)
      }
    }
  }
  if(axis){
    // Kyoto BF-01 p.2: tiled approach, pale lintel and warm pillars.
    for(let k=0;k<14;k++){
      const z=d-.5-k*.88
      if(z<=.12)break
      for(let j=-4;j<5;j++)lengthwise(k%2===0&&j%2===0?'#52454c':'#e0dcd7',j*.89-.44,0,j*.89+.44,0,z,z+.87)
    }
    for(let j=0;j<5;j++)lengthwise('#efc94c',-.79+j*.051,.012,-.75+j*.051,.012,.2,d)
    face('#f3fcff',-2.7,1.75,5.4,.76,d)
    face('#374854',-2.7,1.72,5.4,.03,d)
    for(const x of [-1.83,1.83]){
      face(gradient('#ebd4b2','#a5836d',0,330),x-.22,0,.44,ceil,d)
      face('#453d3c',x-.22,0,.44,.15,d)
    }
    ctx.fillStyle='#182f3f';ctx.textAlign='center';ctx.font='bold '+(99/d)+'px system-ui'
    ctx.fillText('新幹線のりば（中央口）',...project(0,2.13,d),1030/d)
    ctx.font='bold '+(54/d)+'px system-ui'
    ctx.fillText('Shinkansen Tracks (Central Entrance)',...project(0,1.89,d),1030/d)
  }
  if(!isLift || d>1.85 || t>.93){
    // Blue app overlay shows checkpoint order. No surveyed floor markings.
    const end=axis?d:isGate&&part.through&&t>.68?Math.min(25,1.65+(t-.68)*100):isGate||isLift?Math.max(1.65,d+.3):25
    const pt=(q,u=0)=>project(u,.032,q)
    lengthwise('#0068fd3d',-.4,.023,.4,.023,1,end)
    lengthwise('#136afa',-.27,.026,.27,.026,1,end)
    const turn=isGate&&part.through&&t<.72 ? 0 : part.turn
    if(!turn&&!part.bearing)for(let q=distance+28.2;q>2.4;q-=1.41){
      if(q+.326<end)poly('#fff',pt(q,-.214),pt(q+.326),pt(q,.214),pt(q-.135,.214),pt(q+.155),pt(q-.135,-.214))
    }
    if(end>3.4){
      const g=.529,z=3.22
      for(const [r,col] of [[1.4,'#005aff26'],[1,'#fff'],[.88,'#076dff']]){
        poly(col,...Array.from({length:44},(_,i)=>pt(z+Math.sin(i*.1428)*g*r,Math.cos(i*.1428)*g*r)))
      }
      if(part.bearing){
        ctx.save();ctx.fillStyle='#fff';ctx.font='bold 42px system-ui'
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(part.bearing,...pt(z));ctx.restore()
      }else if(turn)poly('#fff',pt(z-g*.46,-turn*g*.48),pt(z,turn*g*.69),pt(z+g*.46,-turn*g*.48),pt(z,-turn*g*.22))
      else poly('#fff',pt(z-g*.45,-g*.506),pt(z+g*.69),pt(z-g*.45,g*.506),pt(z-g*.222))
    }
  }
  if(isLift){
    if((part.west||part.namba&&label.includes('階段右'))&&d>.18){
      // The lift is on the right of the stair bank. Counts and geometry
      // are illustrative, and the approach stays on the lift axis.
      for(let j=15;j>=0;j--){
        const z=d+j*.29,y=j*.154
        lengthwise('#77808a',-4.18,y+.154,-1.35,y+.154,z,z+.29)
        face('#25313e',-4.18,y,2.83,.154,z)
        face('#adb5b8',-4.18,y+.137,2.83,.017,z)
      }
      for(const x of [-4.18,-1.36]){
        poly('#aab7bc',project(x,.8,d),project(x,3.26,d+4.64),project(x,3.31,d+4.64),project(x,.85,d))
        for(let j=0;j<16;j+=5)face('#808e96',x,j*.154,.037,.84,d+j*.29)
      }
      for(const x of [.91,-3.12]){
        face('#b6a28b',x,0,.41,ceil,d-.51)
        face('#26303b',x,0,.41,.19,d-.51)
      }
      for(let j=0;j<5;j++)lengthwise('#ebbc37',.59+j*.052,.014,.63+j*.052,.014,.2,d)
    }
    // Osaka-Namba BF-03/04: the lift and escalator are separate facilities.
    if(part.namba&&label.includes('エスカレーター右')&&d>.18){
      for(let j=17;j>=0;j--){
        const q=d+j*.26,y=j*.136
        lengthwise('#626970',-2.92,y+.136,-1.54,y+.136,q,q+.26)
        face('#283138',-2.92,y,1.38,.136,q)
        face('#e8c55e',-2.92,y+.12,1.38,.016,q)
      }
      for(const x of [-2.95,-1.52]){
        poly('#21252b',project(x,.92,d),project(x,3.37,d+4.68),project(x,3.46,d+4.68),project(x,1.01,d))
        for(let k=0;k<18;k+=2)face('#a7b3bd',x,k*.136,.042,.96,d+k*.26)
      }
    }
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
        if(z>.15&&open<1){
          const width=.81*(1-open)
          face(steel(project(x,0,z)[0],width*focal/z),x,0,width,2.25,z)
          face('#ecfaff44',x,2.19,width,.034,z)
          face('#203548aa',x,.025,width,.036,z)
        }
        if(open<1)face('#455969',s*.81*open-.006,0,.012,2.25,z)
      }
      face('#0c2034',.89,1.07,.16,.39,z)
      face(t<.22?'#bdd0d9':'#64ffc9',.93,1.26,.08,.08,z)
      face('#f8fdff',-.36,2.32,.72,.08,z)
      if(t>.58&&t<.76&&z>.15){
        const levels=station.floors||[]
        if(station.stopAtLift&&i===station.steps.length-1)return {kind:"entrance",turn:0,vertical:0}
  const from=levels[i-1],to=levels[i]||levels[i+1]
        const numeric=f=>/^B?\d+F$/.test(f)?parseInt(f.replace('B','-')):NaN
        const delta=numeric(to)-numeric(from)
        const direction=Math.sign(delta)||part.vertical
        const y=1.25+direction*.24*((t-.67)/.18)
        face('#132e44',-.18,1.07,.36,.55,z)
        if(direction){
          poly('#4ef7bd',project(-.1,y,z),project(0,y+.13*direction,z),project(.1,y,z))
          const [cx,cy]=project(0,1.51,z)
          ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 26px system-ui'
          if(Number.isFinite(delta))ctx.fillText(t<.68?from:to,cx,cy)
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
      const left=s>0?x:x-.4
      if(d>.15)face(steel(project(left,0,d)[0],.4*focal/d),left,0,.4,1.03,d)
      lengthwise('#122b3e',x+s*.05,1.035,x+s*.35,1.035,d+.04,d+.48)
      lengthwise('#56c4ff',x+s*.08,1.036,x+s*.32,1.036,d+.12,d+.41)
      face('#21394d',s>0?x:x-.4,.61,.4,.42,d)
      face(t<.59||!part.through?'#ffd84b':'#54ffb8',x+s*.2-.08,.75,.16,.05,d)
      const wing=.55*(part.through?1-ease((t-.58)/.1):1)
      face('#1da3b9',s>0?x-wing:x,.21,wing,.68,d+.33)
    }
    if(part.through)tapCard(ctx,station.country||(station.city==='Hong Kong'?'HK':'JP'),t)
  }
  // A schematic moving staircase only when the operator specifies up/down.
  // Camera and treads share the same vertical profile on the inclined section.
  if(escalator){
    const up=part.vertical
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

export function walk3d(container, station, step=0, lang=0) {
  if(!station.steps?.length||station.country&&!['JP','HK'].includes(station.country))return
  const txt=(...a)=>a[lang]||a[0]
  const warning=txt('C · Synthetic scene and blue path','C등급 · 합성 공간과 파란 선은 예시입니다','C等級 · 空間と青い線はイメージ','C级 · 场景与蓝线均为示意','C級 · 場景與藍線均為示意')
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
  const reference=container.nextElementSibling?.matches('.referencePhoto')?container.nextElementSibling:null
  container.replaceChildren(info,canvas,text,controls)
  if(reference)container.insertBefore(reference,controls)
  let limit=station.steps.length
  const cues=station.steps.map((_,i)=>cue(station,station,i,lang))
  const parts=station.steps.map((_,i)=>segment(station,i))
  const route=trajectory(station,parts)
  const mode=node('select')
  const max=station.steps.length
  let continuous=!!route&&(!route.mapped||step<route.mapped)
  const basic=info.textContent
  function configure(){
    continuous=mode.value!=='detail'
    limit=continuous&&route.mapped?route.mapped:max
    slider.max=max
    canvas.dataset.mode=mode.value
    canvas.dataset.view=continuous?route.mapped?'projected':route.diagram?'diagram':'sequence':'detail'
    info.textContent=!continuous?basic:route.mapped?
      txt('Mapped path · illustrative heights and fixtures · stops at','지도상 경로 · 높이와 시설은 예시 · 여기까지','地図経路・高さは概略・ここまで','地图路径 · 高度为示意 · 终点','地圖路徑 · 高度為示意 · 終點')+' '+sign(station.steps[limit-1],lang)+(station.steps[1]==='東西自由通路'?' · '+txt('before west gate','서쪽 개찰구 전','西改札の手前','西检票口前','西閘口前'):''):
      route.diagram?txt('Blue path · schematic from station guide, not to scale','파란 선은 운영사 자료 기반 약도 · 실측 아님','青線は構内案内に基づく模式図・縮尺は概略','蓝线为车站资料示意，非实测','藍線為車站資料示意，非實測'):
      txt('Sign order only · shape and spacing are illustrative','파란 선은 표지 순서 예시 · 실제 방향과 거리 미확인','目印の順序のみ・方向と距離は模式図','仅示意路标顺序 · 非实际方向及距离','僅示意路標順序 · 非實際方向及距離')
  }
  if(route){
    mode.setAttribute('aria-label',txt('3D view','3D 보기 방식','3D表示','三维视图','立體檢視'))
    mode.add(new Option(txt('Continuous 3D preview','연속 3D 미리보기','連続3Dプレビュー','连续三维预览','連續立體預覽'),'travel'))
    mode.add(new Option(route.mapped?txt('3D path','연속 3D 경로','3D経路','三维路线','立體路線'):txt('3D sequence','연속 3D 순서도','3D順路図','三维顺序图','立體順序圖'),'path'))
    if(!station.stopAtLift)mode.add(new Option(txt('Facility details','시설 상세 보기','設備の詳細','设施详情','設施詳情'),'detail'))
    mode.style.cssText='width:100%;min-height:44px;font:inherit;border-radius:14px;padding:8px'
    mode.value=continuous?(station.stopAtLift?'path':route.mapped||route.diagram?'travel':'path'):'detail'
    container.insertBefore(mode,info)
    configure()
    mode.onchange=()=>{stop();configure();pos=Math.min(pos,limit);previous=-1;render()}
    if(route.mapped){
      const source=node('a')
      source.href='https://www.openstreetmap.org/copyright'
      source.target='_blank';source.rel='noopener'
      source.textContent='© OpenStreetMap contributors'
      const data=node('a');data.href='./anchors.mjs';data.download='anchors.mjs';data.textContent=' · ODbL ↓'
      const credit=node('small');credit.append(source,data);container.append(credit)
    }
  }
  let pos=Math.max(0,Math.min(step,limit-1)), last=0, frame=0, previous=-1
  function render(){
    const i=Math.min(limit-1,Math.floor(pos))
    const phase=pos-i
    if(mode.value==='travel')travel(ctx,route,station,parts,cues,pos,lang)
    else if(continuous)ribbon(ctx,route,station,parts,cues,pos,lang)
    else scene(ctx,station,i,frame||kyotoLink(station) ? phase : .065+phase*.87,cues[i],parts[i])
    if(i!==previous){
      const clue=cues[i]
      if(reference){
        const page=station.photo_pages?.[i]
        reference.hidden=!Number.isInteger(page)
        if(!reference.hidden){
          reference.href=station.source_url+'#page='+page
          reference.textContent=reference.textContent.replace(/PDF p\.\d+/, 'PDF p.'+page)
        }
      }
      canvas.dataset.segment=parts[i].kind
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
    if(!canvas.isConnected||document.hidden){stop();return}
    const length=continuous?route.stops[Math.floor(pos)+1]-route.stops[Math.floor(pos)]:0
    const duration=continuous?Math.min(18000,Math.max(3200,length*530)):kyotoLink(station)?[4000,8500,1600][Math.floor(pos)]:({escalator:12000,lift:9200,gate:6600})[parts[Math.floor(pos)].kind]||4800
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
    if(!continuous&&!kyotoLink(station)&&pos===Math.floor(pos))pos+=.065
    button.textContent='Ⅱ '+pause
    frame=requestAnimationFrame(tick)
  }
  button.onclick=()=>frame?stop():start()
  slider.oninput=()=>{
    stop();pos=slider.valueAsNumber
    if(continuous&&limit<max&&pos>=limit){mode.value='detail';configure();previous=-1}
    render()
  }
  render()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)stop()
  else start()
  return stop
}
