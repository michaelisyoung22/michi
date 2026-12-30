import * as T from 'three'
import {get,bytes} from './store.js'
import {sheet,archMaterial,building,stylist,clean,area2,obb,K,FLOOR,inPoly} from './arch.js'
import {hall,gallery} from './temple.js'
import {flora} from './trees.js'
import {tileMap,nearMask,groundMaterial,terrain,rim,water,curbs,markings,viaducts,segDist,junctions} from './ground.js'
import {surroundings} from './surroundings.js'
import {palaceHall} from './palace.js'
import {dome} from './dome.js'
import {monument} from './monuments.js'

export const slots=[[-4,-2],[0,-2],[-3,4/3],[4,-2],[3,4/3]]
export const REACH={fine:34,mid:92}
const lerp=T.MathUtils.lerp
export function makeGround(d){
 const dem=d.dem,cell=dem.length===121*81?5:10,cols=600/cell+1,rows=400/cell+1
 const raw=(x,z)=>{
  const u=T.MathUtils.clamp((x+300)/cell,0,cols-1.00001),v=T.MathUtils.clamp((z+200)/cell,0,rows-1.00001),i=Math.floor(v)*cols+Math.floor(u),a=u%1,b=v%1
  return 1+.2*(a+b<1?dem[i]*(1-a-b)+a*dem[i+1]+b*dem[i+cols]:dem[i+cols+1]*(a+b-1)+(1-a)*dem[i+cols]+(1-b)*dem[i+1])
 }
 if(d.n===0)return (x,z)=>lerp(7.35,raw(x,z),T.MathUtils.smoothstep(Math.max(Math.abs(x-9)-70,Math.abs(z-26)-81),0,27))
 return raw
}
// 장소의 성격에 맞춘 외피. 색과 재질은 그 거리의 일반적인 모습을 따른 추정이다.
const LOOK=[
 [/북촌|오죽헌|한옥|익선동|민속마을|교촌|황리단|서촌|오목대|인사동/,'hanok'],
 [/산넨자카|니넨자카|하나미코지|폰토초|기온|히가시 차야|나라마치|나가마치|쓰보야|야사카의 탑|가와고에|기요미즈|야나카|오모테산도;미야|사카이마치/,'machiya'],
 [/호이안/,{wall:[K.plaster],colors:[0xe0a93b,0xd99a2c,0xe6b750],roof:'gabled',tile:0x7a4634}],[/산토리니/,{wall:[K.plaster],colors:[0xf3f0e8,0xf6f3ec,0xece7da],frame:0x2f5f9a,flat:1}],
 [/부라노/,{wall:[K.plaster],colors:[0xd8412f,0x2f7fb8,0xe9b52f,0x4f9b5a,0xb04a8a,0xe07a35,0x6cb0c4],frame:0xf3efe4}],[/카미니토/,{wall:[K.siding],colors:[0xd8412f,0x2f7fb8,0xe9b52f,0x4f9b5a,0xe07a35],frame:0xf3e04c}],
 [/담 광장|안네|블루멘|암스테르담 중앙/,{wall:[K.brick],colors:[0x7a3a2a,0x5d3327,0x8f4a34,0x3f3532],roof:'gabled',frame:0xf2eee3}],[/피카딜리|노팅힐/,{wall:[K.plaster],colors:[0xf0ece1,0xd9e2e4,0xe9c9c2,0xf2dca6,0xb9d0c0],frame:0xf5f3ec}],
 [/감천|아바이|흰여울/,{wall:[K.plaster],colors:[0x7fb6cf,0xe9b7a0,0xf0d98c,0x9fcdb1,0xe8e3d6,0xd99aa8],frame:0xf2efe6}],[/셀라론/,{wall:[K.plaster],colors:[0xc8392c,0xe9b52f,0xe7d9b8]}],
 [/난뤄|스차하이|왕푸징|자금성|톈안먼/,{wall:[K.brick],colors:[0x8b8985,0x7c7a76,0x99968f],roof:'gabled',tile:0x5b5d5e,frame:0x8a2f22}],[/페인티드|롬바드/,{wall:[K.siding],colors:[0xd9c7a4,0xa9b9a0,0xc9a39a,0xb6c4cf,0xe6dcc4],roof:'gabled',tile:0x55575a,frame:0xf5f2ea}],
 [/퍼블릭|덤보|첼시|타임스|브루클린/,{wall:[K.brick,K.brick,K.stone],colors:[0x8a3f2e,0x9b4f39,0x74392c,0xa56347]}],[/바투|차이나타운 드래곤/,{wall:[K.plaster],colors:[0xe6c26a,0xd9775a,0xe9dcc2]}]
]
const EAST=/kr|jp|cn|tw|hk|sea/
export function lookOf(name){return LOOK.find(([r])=>r.test(name))?.[1]}
const LH=/슈리성|가스가|후시미|이쓰쿠시마|헤이안|스미요시|미야지마|나미노우에|하치만구|간다묘진|야사카|센소지|이나리|시모가모|구시다|아쓰타/
function hallLook(d){return d.cult==='jp'?(LH.test(d.name)&&!/탑$/.test(d.name)?'vermilion':'jp'):d.cult==='kr'?'kr':d.cult==='tw'||d.cult==='hk'||/^마카오/.test(d.name)?'tw':/^왓/.test(d.name)?'thai':/우붓/.test(d.name)?'bali':'cn'}
function parse(d,ground){
 if(d.list)return d.list
 return d.list=d.b.map(([h,low,roof,rh,color,rc,flag,...rings],i)=>{
  const R=rings.map(r=>{const p=[];for(let j=0;j<r.length;j+=2)p.push([r[j]/10,r[j+1]/10]);return p}),x=R[0].reduce((s,p)=>s+p[0],0)/R[0].length,z=R[0].reduce((s,p)=>s+p[1],0)/R[0].length
  let min=1e9;for(const p of R[0])min=Math.min(min,ground(p[0],p[1]))
  return {i,rings:R,x,z,base:ground(x,z),y0:min-1,height:h/10,low:low/10,roof:roof||null,roofHeight:rh/10,color:color<0?null:color,roofColor:rc<0?null:rc,flag,shed:!!(flag&4),solid:!!(flag&2),area:Math.abs(area2(R[0])),r:Math.max(...R[0].map(p=>Math.hypot(p[0]-x,p[1]-z)))}
 })
}
const hash=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)}
function erect(out,d,list,ground,{level=null,quiet=false,skip}={}){
 const off=b=>level?Math.hypot(b.x-level.at[0],b.z-level.at[1])-b.r:1e9,foot=d.r.filter(r=>r[1]<8),lane={shop:/익선동|황리단|인사동|서촌|한옥마을$|전주/.test(d.name)&&!/은평|북촌/.test(d.name)?.6:.06,at:(x,z)=>foot.some(r=>segDist(r,x,z)<r[0]/20+2.4)}
 const look=lookOf(d.name),grid=d.grid??=indexed(d.list),wide=d.r.filter(r=>r[1]<3&&r[0]>=30)
 const blocked=(x,z,b)=>{for(const o of grid(x,z))if(o!==b&&o.low<3&&!(o.flag&8)&&o.base+o.height>=b.base+b.height*.8&&inPoly(o.rings[0],x,z))return true;return false}
 const street=(x,z)=>wide.some(r=>segDist(r,x,z)<r[0]/20+7)
 for(const b of list){
  if(skip?.(b.x,b.z,b.height,b))continue
  const seed=hash(b.x,b.z),env={blocked,street,level}
  if((b.flag&16)&&EAST.test(d.cult)&&b.area>9&&!b.low){if(b.area/((o=>o?o.A:1e9)(obb(b.rings[0])))<.66||b.rings.length>1){gallery(out,b.rings.map(r=>clean(r)||r),b.base,Math.min(b.height,/성$/.test(d.name)?9:7.4),hallLook(d),{drop:Math.max(2,b.base-b.y0+.5),seed,near:!!level,tile:b.roofColor??-1});continue}
   const lv=/pagoda/.test(b.roof||'')||b.roof==='pyramidal'&&b.height>14&&b.area<650||b.height>14&&b.area<190||/탑$/.test(d.name)&&b.height>17?5:b.height>15&&b.area>250&&!(d.cult==='jp'&&b.area>1500&&b.height<40)?2:1;hall(out,clean(b.rings[0])||b.rings[0],b.base,b.height,hallLook(d),{levels:lv,drop:Math.max(2,b.base-b.y0+.5),seed,near:!!level&&Math.hypot(b.x-level.at[0],b.z-level.at[1])<75+b.r,fine:!!level&&off(b)<62,tile:b.roofColor??-1});continue}
  if(look==='hanok'&&b.area<330&&b.height<9&&!b.low&&b.area>14&&b.rings[0].length<14){hall(out,clean(b.rings[0])||b.rings[0],b.base,Math.min(5.4,Math.max(4.4,b.height)),'hanok',{seed,near:!!level&&off(b)<50,fine:!!level&&off(b)<34,lane,drop:Math.max(2,b.base-b.y0+.5)});continue}
  const S=stylist(d.cult,seed,{h:b.height,area:b.area,color:b.color,mono:b.flag&128?2:b.flag&1})
  {const c=new T.Color(S.color),g=(c.r+c.g+c.b)/3;if(!S.glass&&c.r>c.g*2.4&&c.r>c.b*1.6)S.color=c.lerp(new T.Color(g,g*.92,g*.86),.24).getHex();if(!S.glass&&c.b>c.r*1.05)S.color=c.lerp(new T.Color(g*1.25,g*1.22,g*1.12),.62).getHex()}
  if(b.flag&64&&!(b.flag&1)&&!b.solid){S.glass=true}
  if(b.flag&32&&b.solid)S.glass=false
  if(look==='machiya'&&b.height<12&&b.area<420){Object.assign(S,{wall:seed<.6?K.siding:K.plaster,color:seed<.6?[0x4a382c,0x5c4636,0x3b2f28][seed*18%3|0]:0xe4dccb,glass:false,frame:0x3a2b21,tile:0x565b60,win:.7,balcony:false});b.roof??='gabled'}
  else if(look&&typeof look==='object'&&!(b.flag&1)&&!S.tall){const t=look.wall[Math.floor(seed*97)%look.wall.length];Object.assign(S,{wall:t,glass:false,color:look.colors[Math.floor(seed*1013)%look.colors.length]});if(look.frame)S.frame=look.frame;if(look.tile)S.tile=look.tile;if(look.roof&&!b.low&&b.height<16)b.roof??=look.roof;if(look.flat)b.roof??='flat'}
  if(b.roof==='flat')b.roof=null
  b.quiet=quiet&&b.r<9||!!b.low&&b.area<200||b.solid
  building(out,b,S,level?1:0,env)
 }
}
function indexed(list){
 const m=new Map();for(const b of list)for(let i=Math.floor((b.x-b.r)/24);i<=Math.floor((b.x+b.r)/24);i++)for(let j=Math.floor((b.z-b.r)/24);j<=Math.floor((b.z+b.r)/24);j++){const k=i*1000+j;(m.get(k)??m.set(k,[]).get(k)).push(b)}
 return (x,z)=>m.get(Math.floor(x/24)*1000+Math.floor(z/24))||[]
}
// 실측 삼각형. 벽에는 층과 창을 그려 넣고 색은 항공 자료의 평균색을 쓴다.
function survey(out,d,ground){
 if(!d.m||!d.m[0])return 0
 const n=d.m[0],b=bytes(d.m[1]),P=new Int16Array(b.buffer.slice(b.byteOffset,b.byteOffset+n*18)),C=b.subarray(n*18),c=new T.Color()
 for(let i=0;i<n;i++){
  const v=j=>[P[i*9+j*3]/32,P[i*9+j*3+1]/32,P[i*9+j*3+2]/32],a=v(0),q=v(1),e=v(2)
  c.setRGB(C[i*3]/255,C[i*3+1]/255,C[i*3+2]/255,T.SRGBColorSpace);{const g=(c.r+c.g+c.b)/3;if(c.b>c.r)c.lerp(new T.Color(g*1.12,g*1.04,g*.88),.8);const k=Math.max(1,.2/Math.max(g,.02));if(k>1)c.multiplyScalar(Math.min(k,2.2))}
  const station=d.n===48;if(station)c.setHex(0xa3523c);let hex=c.getHex()
  const ux=q[0]-a[0],uy=q[1]-a[1],uz=q[2]-a[2],vx=e[0]-a[0],vy=e[1]-a[1],vz=e[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz);if(l<1e-6)continue
  if(Math.abs(ny/l)<.35){const h=Math.hypot(nx,nz),g=ground(a[0],a[2]),u=p=>[(p[0]*-nz+p[2]*nx)/h,p[1]-g],plane=Math.round((a[0]*nx+a[2]*nz)/h*2),s=hash(plane,Math.round(Math.atan2(nx,nz)*8))
   const area=l/2;out.tri(a,q,e,hex,area>7?K.grid+(station?K.brick:K.stone):K.plain,s,u(a),u(q),u(e),[2.7,.5,.24,.8])}
  else out.tri(a,q,e,station?0x565e66:hex,station?K.pantile:Math.abs(ny/l)>.96?K.sheet:K.plain,.4)
 }
 return n
}
// 지점 좌표계는 선택한 지점에서 동쪽 x, 남쪽 z, 단위 m
export function place(id,index,spot,night,clock,slot=index,redraw=()=>{}){
 const n=spot.n,d=get(n);if(!d)throw Error('자료를 먼저 불러와야 합니다: '+n)
 const group=new T.Group(),scale=slots[slot][1]>0?.01:1/150;group.scale.setScalar(scale)
 const ground=makeGround(d),browser=typeof document!=='undefined',mask={value:null},R=d.route,[ax,az,fx,fz,back]=R
 const mat=browser?groundMaterial(d,[ax,az],mask,tileMap(d)):new T.MeshLambertMaterial()
 group.add(terrain(d,ground,mat),rim(ground))
 const lake=water(d,ground,night,clock);if(lake)group.add(lake)
 const list=parse(d,ground),arch=archMaterial(night),plain=sheet()
 const base={tri:(a,b,c,col)=>plain.tri(a,b,c,col.getHex?col.getHex():col)}
 const focus=n===47&&d.dome?dome(group,ground,d.dome):n===0?palaceHall(group,ground,redraw,d.q):monument(d,ground,plain,group),solo=focus&&!focus.soft
 const cut={573:[51,2]}[n],own=focus?.skip,skip=cut?(x,z,h,b)=>Math.hypot(x-cut[0],z-cut[1])<6||own?.(x,z,h,b):own
 const near=[],far=[];for(const b of list)(Math.hypot(b.x-ax,b.z-az)-b.r<REACH.mid?near:far).push(b)
 const outer=sheet(),inner=sheet();erect(outer,d,far,ground,{quiet:true,skip});erect(inner,d,near,ground,{skip})
 const solid=survey(outer,d,ground);viaducts(outer,d,ground,(x,z)=>d.a.some(([k,r])=>k===2&&insideFlat(r,x,z)))
 const A=outer.mesh(arch),B=inner.mesh(arch),C=plain.mesh(arch);if(A)A.name='city';if(B)B.name='near';if(C)C.name='monument';for(const m of [A,B,C])if(m)group.add(m)
 // 명소를 정면으로 보는 자리에서는 시선을 가리는 나무를 뺀다
 const reach=d.mode==='hero'&&d.hero?Math.hypot(d.hero[0]-ax,d.hero[1]-az)*.92:0
 const clear=(x,z,r)=>{const f=(x-ax)*fx+(z-az)*fz,e=Math.abs((x-ax)*fz-(z-az)*fx);if(f>0&&f<reach&&e-r*.6<2+Math.min(26,f*.3))return false;const t=T.MathUtils.clamp((x-ax)*fx+(z-az)*fz,-back-2,7);return Math.hypot(x-ax-fx*t,z-az-fz*t)>r*.75+1.1&&!skip?.(x,z,99)}
 const palm=/오키나와|와이키키|슈리성|국제거리|만좌모|츄라우미|아메리칸 빌리지|호놀|이올라니|알로하|로열 하와/.test(spot.name)?.75:/산타모니카|베니스 비치|로데오|할리우드|벨라지오|파리스|베네시안|룩소르|뉴욕뉴욕|프리몬트|제주|협재|함덕|성산|천지연|서귀포/.test(spot.name)?.6:undefined
 const fir=/설악|비자림|닛코|사려니|할슈|체르마트|그린델|인터라켄|노이슈반|금문교|루체른/.test(spot.name)?.6:EAST.test(d.cult)&&/신궁|신사|사원|불국사|도다이지|범어사|대사/.test(spot.name)?.3:undefined

 // 앞마당이 트인 곳은 지도에 나무가 없어도 양옆에 가로수를 이어 심는다
 const grove=[...d.t]
 if(/hero|open/.test(d.mode)){
  const pools=d.a.filter(a=>a[0]===2).map(a=>a.slice(1)),hit=(r,x,z)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){const a=r[i]/10,b=r[i+1]/10,e=r[j]/10,f=r[j+1]/10;if(b>z!==f>z&&x<(e-a)*(z-b)/(f-b)+a)c=!c}return c},wet=(x,z)=>pools.some(([r,...h])=>hit(r,x,z)&&!h.some(q=>hit(q,x,z)))
  const away=(x,z)=>d.r.every(r=>{if(r[1]>=8)return true;for(let i=4;i<r.length;i+=2){const a=r[i-2]/10,b=r[i-1]/10,e=r[i]/10-a,f=r[i+1]/10-b,t=Math.max(0,Math.min(1,((x-a)*e+(z-b)*f)/(e*e+f*f||1)));if(Math.hypot(a+e*t-x,b+f*t-z)<r[0]/20+1)return false}return true})
  for(const s of [1,-1])for(let i=0;i<9;i++)for(let k=0;k<2;k++){
   const u=10+i*8.5+k*3,v=s*(10+u*.3+k*9),x=ax+fx*u-fz*v,z=az+fz*u+fx*v
   if(Math.abs(x)>290||Math.abs(z)>190||!away(x,z)||wet(x,z))continue
   let q=false;for(let j=0;j<grove.length&&!q;j+=3)q=Math.hypot(grove[j]/10-x,grove[j+1]/10-z)<6
   if(!q)grove.push(x*10,z*10,(i*7+k*3)%5*2+27)
  }
 }
 flora(group,grove,ground,d.cult,n,[ax,az],clear,palm,fir)
 let top=focus?.top??ground(0,0),hero=focus?.height??0
 const obstacles=[]
 for(const b of list){const y=b.base+b.height;obstacles.push([b.x,b.z,Math.max(2,b.r*.6),y]);if(!solo&&Math.hypot(b.x,b.z)-b.r*.7<13){hero=Math.max(hero,b.height);top=Math.max(top,y)}}
 if(d.hero&&!solo&&n>=220){hero=Math.max(hero,d.hero[4]);top=Math.max(top,ground(d.hero[0],d.hero[1])+d.hero[4])}
 const aim=ground(0,0)+(top-ground(0,0))*(hero>100?.54:.56)+(hero<6?5:0),range=Math.min(320,Math.max(n===0?51:60,hero*.84))
 let angle=0,eye=0,best=Infinity
 for(let j=-16;j<=16;j++){
  const a=j*Math.PI/20,s=Math.sin(a),c=Math.cos(a);let y=Math.max(aim+range*.29,top+3)
  for(let r=18;r<=range;r+=8)y=Math.max(y,aim+(ground(s*r,c*r)+9-aim)*range/r)
  for(const [x,z,r,roof] of obstacles){const e=x*s+z*c;if(e<16||e>range+r||Math.abs(x*c-z*s)>r+e*.14)continue;y=Math.max(y,aim+(roof+6-aim)*range/Math.max(18,e-r*.65))}
  const score=y+Math.abs(a-(n===0?.23:-.42))*(n===0?100:10);if(score<best){best=score;angle=a;eye=y}
 }
 const farm=surroundings(d,ground,night);group.add(farm)
 let detail=null
 // 거리로 내려가기 직전에 도착 지점 주변만 실제 창·문·경계석 형상으로 바꾼다.
 function refine(){
  if(detail)return detail
  mask.value=nearMask(d,[ax,az])
  const out=sheet(),level=(x,z,nx,nz,L)=>{
   const dx=ax-x,dz=az-z,e=Math.hypot(dx,dz)-L*.35;if(e>REACH.mid)return 0
   // 도착 지점과 내려오는 길 어디에서도 보이지 않는 뒷면은 가볍게 둔다
   const q=(X,Z)=>(X-x)*nx+(Z-z)*nz>-1;if(!q(ax,az)&&!q(ax-fx*back,az-fz*back))return 0
   if(-(dx*fx+dz*fz)<-back-14)return 0
   return e<REACH.fine?2:1
  };level.at=[ax,az]
  erect(out,d,near,ground,{level,skip});curbs(out,d,ground,[ax,az],70);markings(out,d,ground,[ax,az],80)
  detail=out.mesh(arch);if(detail){detail.name='detail';detail.frustumCulled=false;group.add(detail)}
  if(B)B.visible=false
  return detail
 }
 function coarse(){if(!detail)return;group.remove(detail);detail.geometry.dispose();detail=null;if(B)B.visible=true;mask.value?.dispose();mask.value=null}
 group.userData={name:spot.name,cult:d.cult,route:R,tilt:d.tilt,ground,mask,refine,coarse,solidCount:solid,credit:d.m?.[3]||'',far:farm,aim,eye,range,angle,offset:focus?.X??0,at:focus?.Z??0,pin:top,scale,n,
  walls:()=>[A,B,C].filter(Boolean).concat(group.children.filter(o=>/^(KHS|Tokyo Dome)/.test(o.name))),lift:(x,z)=>{for(const r of d.r)if(!r[1]&&r[0]>=54&&Math.hypot(x-ax,z-az)<70){const e=segDist(r,x,z);if(e<r[0]/20)return 0;if(e<r[0]/20+2.8)return .13}return 0},data:d}
 return group
}
const insideFlat=(r,x,z)=>{let c=false;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if((r[i+1]/10>z)!==(r[j+1]/10>z)&&x<(r[j]/10-r[i]/10)*(z-r[i+1]/10)/(r[j+1]/10-r[i+1]/10)+r[i]/10)c=!c;return c}
export function dispose(group){
 group.removeFromParent();group.userData.coarse?.()
 group.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(!/tree|trunk/.test(o.name))o.geometry?.dispose();if(o.name==='ground')o.material.map?.dispose();else o.material?.map?.dispose?.();o.material?.dispose?.()})
}
