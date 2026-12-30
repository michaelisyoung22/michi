import * as T from 'three'

// 거리에서 반복되는 부재(차, 사람, 전봇대, 화분 …)를 코드로 만든다. 단위 m, +X가 앞, +Y가 위.
// 각 부재는 인스턴스 색을 받는 paint와 고정 색 fixed로 나뉜다.
export function builder(){
 const pos=[],nor=[],col=[]
 const tint=new T.Color()
 function tri(a,b,c,color,n){
  tint.set(color)
  if(!n){
   const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
   const m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...m)
   // 넓이 0인 면은 법선이 없어 검게 찍힌다. 넣기 전에 버린다.
   if(l<1e-9)return
   n=[0,0,0].map(()=>m.map(x=>x/l))
  }
  for(const [p,q] of [[a,n[0]],[b,n[1]],[c,n[2]]]){pos.push(...p);nor.push(...q);col.push(tint.r,tint.g,tint.b)}
 }
 const quad=(a,b,c,d,color)=>{tri(a,b,c,color);tri(a,c,d,color)}
 function box(x,y,z,w,h,d,color){
  const [l,r,b,t,k,f]=[x-w/2,x+w/2,y,y+h,z-d/2,z+d/2]
  quad([l,b,f],[r,b,f],[r,t,f],[l,t,f],color);quad([r,b,k],[l,b,k],[l,t,k],[r,t,k],color)
  quad([r,b,f],[r,b,k],[r,t,k],[r,t,f],color);quad([l,b,k],[l,b,f],[l,t,f],[l,t,k],color)
  quad([l,t,f],[r,t,f],[r,t,k],[l,t,k],color);quad([l,b,k],[r,b,k],[r,b,f],[l,b,f],color)
 }
 // 옆모습 다각형(반시계)을 폭 방향으로 밀어 낸다. half(y)로 위로 갈수록 좁힌다.
 function loft(profile,half,color){
  const area=T.ShapeUtils.area(profile.map(p=>new T.Vector2(...p)))
  const P=area<0?[...profile].reverse():profile
  const v=P.map(([x,y])=>[[x,y,half(y)],[x,y,-half(y)]])
  for(let i=0;i<P.length;i++){const j=(i+1)%P.length;quad(v[i][0],v[i][1],v[j][1],v[j][0],color)}
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(P.map(p=>new T.Vector2(...p)),[])){
   tri(v[a][0],v[b][0],v[c][0],color);tri(v[c][1],v[b][1],v[a][1],color)
  }
 }
 // 중심선 [x,y,z,rx,rz]을 따라 도는 매끈한 관. 팔다리, 몸통, 기둥에 쓴다.
 function tube(rings,color,N=8,cap=true){
  const at=(r,i)=>{const a=i/N*Math.PI*2;return [r[0]+Math.cos(a)*r[3],r[1],r[2]+Math.sin(a)*r[4]]}
  const no=i=>{const a=i/N*Math.PI*2;return [Math.cos(a),.12,Math.sin(a)]}
  for(let k=1;k<rings.length;k++)for(let i=0;i<N;i++){
   const a=at(rings[k-1],i),b=at(rings[k-1],i+1),c=at(rings[k],i+1),d=at(rings[k],i)
   tri(a,c,b,color,[no(i),no(i+1),no(i+1)]);tri(a,d,c,color,[no(i),no(i),no(i+1)])
  }
  if(cap)for(const [r,s] of [[rings[0],-1],[rings.at(-1),1]])for(let i=0;i<N;i++){
   const m=[r[0],r[1],r[2]],n=[0,s,0]
   s>0?tri(m,at(r,i+1),at(r,i),color,[n,n,n]):tri(m,at(r,i),at(r,i+1),color,[n,n,n])
  }
 }
 function wheel(x,y,z,r,w,side){
  const N=16,p=(i,R,d)=>[x+Math.cos(i/N*2*Math.PI)*R,y+Math.sin(i/N*2*Math.PI)*R,z+d]
  for(let i=0;i<N;i++){
   quad(p(i,r,-w/2),p(i+1,r,-w/2),p(i+1,r,w/2),p(i,r,w/2),0x131313)
   const d=side*w/2,f=side>0?(a,b,c,e,k)=>quad(a,b,c,e,k):(a,b,c,e,k)=>quad(e,c,b,a,k)
   f(p(i,r*.62,d),p(i,r,d),p(i+1,r,d),p(i+1,r*.62,d),0x181818)
   f([x,y,z+d*.8],p(i,r*.62,d*.93),p(i+1,r*.62,d*.93),[x,y,z+d*.8],i%3?0x9a9da1:0x3a3b3d)
  }
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  return g
 }
 return {tri,quad,box,loft,tube,wheel,geometry,get size(){return pos.length/9}}
}
const pair=()=>{const paint=builder(),fixed=builder();return {paint,fixed}}

// [길이, 폭, 높이] 와 옆모습을 비율로 받아 승용차·승합차·택시를 만든다.
function car({L=4.6,W=1.82,H=1.45,belt=.62,nose=.3,rear=.1,rakeF=.17,rakeR=.12,lamp=null}={}){
 const {paint,fixed}=pair(),x=t=>L*(.5-t),w=W/2,B=H*belt,sill=.24
 const body=y=>w*(y<.45?.95+.05*(y-sill)/.21:y<B-.12?1:.965)
 paint.loft([[x(0),.42],[x(.012),.62],[x(.035),B-.15],[x(nose*.55),B-.05],[x(nose),B],[x(1-rear*.6),B],[x(.985),B-.1],[x(1),.6],[x(.99),.36],[x(.93),sill],[x(.07),sill]],body,0xffffff)
 // 지붕과 기둥. 유리는 기둥 사이에서 살짝 들어간 면으로 둔다.
 const cab=y=>T.MathUtils.lerp(w*.95,w*.74,(y-B)/(H-B))
 const roof=[[x(nose),B-.01],[x(nose+rakeF),H-.035],[x(nose+rakeF+.07),H],[x(1-rear-rakeR-.05),H],[x(1-rear-rakeR),H-.04],[x(1-rear*.55),B-.01]]
 fixed.loft(roof,y=>cab(y)-.012,0x10161b)
 const top=H-.075
 paint.loft([[x(nose+rakeF-.012),top],[x(nose+rakeF+.005),H-.03],[x(nose+rakeF+.07),H+.006],[x(1-rear-rakeR-.05),H+.006],[x(1-rear-rakeR+.004),H-.03],[x(1-rear-rakeR+.02),top]],y=>cab(y)+.004,0xffffff)
 const mid=nose+rakeF+.19
 for(const s of [-1,1]){
  for(const [a,b,c] of [[mid,mid,.045],[nose+.006,nose+rakeF,.04],[1-rear*.55-.03,1-rear-rakeR-.01,.06]]){
   const z0=s*(cab(B)+.006),z1=s*(cab(top)+.006)
   const q=[[x(a)+c,B,z0],[x(a)-c,B,z0],[x(b)-c,top,z1],[x(b)+c,top,z1]]
   s>0?paint.quad(q[1],q[0],q[3],q[2],0xffffff):paint.quad(q[0],q[1],q[2],q[3],0xffffff)
  }
  // 문 이음새, 손잡이, 사이드 미러
  for(const t of [nose+.03,mid,1-rear-.17])fixed.box(x(t),.36,s*w*.995,.012,B-.42,.02,0x2a2a2b)
  for(const t of [mid-.03,1-rear-.2])fixed.box(x(t),B-.17,s*w*.985,.17,.03,.05,0x7d7f80)
  paint.box(x(nose+.035),B+.03,s*(w+.07),.1,.13,.17,0xe8e8e8)
  fixed.box(x(.5),sill-.02,s*w*.93,L*.56,.1,.06,0x1c1c1d)
  for(const t of [.185,.8]){
   const r=.325
   fixed.loft(Array.from({length:12},(_,i)=>[x(t)+Math.cos(i*Math.PI/11)*(r+.055),Math.max(sill-.01,.33+Math.sin(i*Math.PI/11)*(r+.055))]),()=>w*.994,0x0e0e0f)
   fixed.wheel(x(t),r,s*(w-.085),r,.2,s)
  }
  fixed.box(x(.018),.62,s*w*.7,.08,.13,W*.2,0xf6f3e4);fixed.box(x(.99),.68,s*w*.74,.07,.15,W*.18,0xa3110e)
 }
 fixed.box(x(.004),.42,0,.05,.19,W*.62,0x17181a);fixed.box(x(-.003),.45,0,.03,.11,.36,0xe4e4de);fixed.box(x(1.002),.5,0,.03,.12,.36,0xe4e4de)
 if(lamp!=null)fixed.box(x(nose+rakeF+.14),H,0,.2,.14,.5,lamp)
 return {paint,fixed,length:L,width:W}
}
function truck(){
 const {paint,fixed}=pair(),w=.87
 paint.loft([[2.45,.45],[2.5,1],[2.22,1.92],[1.1,1.97],[1.05,.45]],()=>w,0xffffff)
 fixed.loft([[2.512,1.08],[2.262,1.8],[2.2,1.8],[2.44,1.08]],()=>w*.92,0x121a20)
 for(const s of [-1,1]){
  fixed.quad(...(s>0?[[1.3,1.1,w+.008],[2.26,1.1,w+.008],[2.1,1.78,w+.008],[1.3,1.78,w+.008]]:[[2.26,1.1,-w-.008],[1.3,1.1,-w-.008],[1.3,1.78,-w-.008],[2.1,1.78,-w-.008]]),0x131a20)
  for(const x of [1.72,-1.35])fixed.wheel(x,.33,s*(w-.1),.33,.2,s)
  fixed.box(2.49,.66,s*.62,.06,.16,.3,0xf3f0e2);paint.box(-.75,.8,s*w,3.5,.38,.05,0xd8dade);fixed.box(-2.48,.62,s*.68,.06,.14,.28,0x9c1410)
 }
 fixed.box(-.75,.58,0,3.5,.2,1.6,0x2d3033);paint.box(-2.5,.8,0,.05,.38,w*2,0xd8dade);fixed.box(1,.8,0,.06,1.1,w*2,0x9b9ea1)
 for(const [x,z,h,c] of [[.4,.3,.7,0xa98254],[.35,-.4,.5,0xb38d5e],[-.5,.1,.62,0x9d7849],[-1.4,-.25,.45,0xb48f60]])fixed.box(x,.78,z,.75,h,.68,c)
 return {paint,fixed,length:5,width:1.75}
}
function bus({L=10.6,H=3.1,decks=1}={}){
 const {paint,fixed}=pair(),w=1.22,F=L/2
 paint.loft([[F-.05,.36],[F,1],[F-.1,H-.1],[F-.35,H],[-F+.15,H],[-F,H-.2],[-F,.36]],()=>w,0xffffff)
 for(let d=0;d<decks;d++){
  const y=decks>1?1.25+d*1.65:1.3,h=decks>1?.95:1.15
  fixed.box(0,y,0,L*.93,h,w*2+.014,0x141c22)
  for(let i=0;i<=7;i++)for(const s of [-1,1])paint.box(-L*.465+i*L*.133,y,s*(w+.006),.07,h,.02,0xdedede)
  fixed.box(F-.02,y-.05,0,.09,h+.1,w*1.84,0x141c22)
 }
 fixed.box(F-.05,H-.36,0,.12,.26,1.5,0xffa62a)
 for(const s of [-1,1]){
  for(const x of [F-2.5,-F+2.7])fixed.wheel(x,.48,s*(w-.13),.48,.28,s)
  fixed.box(F,.72,s*.88,.05,.18,.34,0xf5f2e6);fixed.box(-F,.95,s*1,.04,.3,.16,0xa3120e);fixed.box(F+.12,2.1,s*(w+.13),.1,.42,.18,0x1c1d1f)
 }
 return {paint,fixed,length:L,width:2.45}
}
function scooter(){
 const {paint,fixed}=pair()
 for(const x of [.62,-.6])fixed.wheel(x,.24,0,.24,.1,1),fixed.wheel(x,.24,0,.24,.1,-1)
 paint.loft([[.6,.36],[.52,.92],[.42,.95],[.3,.38],[-.1,.34],[-.2,.66],[-.86,.7],[-.8,.42],[-.45,.26],[.35,.26]],y=>.14,0xffffff)
 fixed.box(-.42,.7,0,.72,.09,.28,0x18181a);fixed.box(-.82,.76,0,.42,.4,.44,0x23262a);fixed.box(.45,.96,0,.05,.06,.62,0x1b1b1c);fixed.box(.63,.72,0,.05,.12,.16,0xf5f3e8)
 return {paint,fixed,length:1.85,width:.7}
}
function bicycle(){
 const {paint,fixed}=pair(),rod=(a,b,r,c,m=fixed)=>{
  const d=Math.hypot(a[0]-b[0],a[1]-b[1]),n=[-(b[1]-a[1])/d*r,(b[0]-a[0])/d*r]
  m.loft([[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]],()=>r,c)
 }
 for(const x of [.52,-.52])for(let i=0;i<14;i++){const p=j=>[x+Math.cos(j/7*Math.PI)*.32,.33+Math.sin(j/7*Math.PI)*.32];rod(p(i),p(i+1),.018,0x1a1a1a);if(i%2)rod([x,.33],p(i),.004,0x9a9a9a)}
 for(const [a,b] of [[[-.52,.33],[-.12,.3]],[[-.12,.3],[.38,.78]],[[-.12,.3],[-.24,.85]],[[-.24,.76],[.38,.8]],[[-.52,.33],[-.22,.74]],[[.52,.33],[.36,.95]]])rod(a,b,.017,0xffffff,paint)
 fixed.box(-.25,.87,0,.24,.05,.14,0x1a1a1a);fixed.box(.35,.97,0,.05,.04,.5,0x232323);fixed.box(.55,.74,0,.3,.2,.32,0x55585a)
 return {paint,fixed,length:1.7,width:.5}
}
// 걷거나 서 있는 사람. paint = 겉옷, 나머지는 고정 색.
function person({stride=0,skirt=false,hair=0x1b1512,pants=0x23262d,bag=null,long=false,phone=false,h=1.7}={}){
 const {paint,fixed}=pair(),k=h/1.7,skin=0xc99a7c
 const S=(r)=>r.map(([x,y,z,a,b])=>[x*k,y*k,z*k,a*k,b*k])
 for(const s of [-1,1]){
  const f=s*stride,back=f<0?-f*.32:0
  fixed.tube(S([[f*.5,.05+back*.4,s*.085,.052,.05],[f*.36-back*.2,.27+back*.3,s*.086,.062,.058],[f*.22+.02,.5,s*.088,.072,.068],[0,.86,s*.082,.095,.088]]),skirt?0x2b2422:pants)
  fixed.box((f*.5+.045)*k,back*.4*k,s*.085*k,.26*k,.085*k,.095*k,s>0&&skirt?0x33261f:0x1e1c1b)
  const a=-f*.62
  paint.tube(S([[0,1.4,s*.175,.058,.055],[a*.35,1.15,s*.225,.05,.048],[phone&&s>0?.16:a*.75+.02,.95+(phone&&s>0?.12:0),s*.215,.041,.04]]),0xe4e4e4,7)
  fixed.tube(S([[phone&&s>0?.17:a*.76+.02,.96+(phone&&s>0?.12:0),s*.215,.034,.022],[phone&&s>0?.23:a*.9+.035,.86+(phone&&s>0?.24:0),s*.212,.03,.018]]),skin,6)
 }
 const coat=long||skirt?.52:.8
 paint.tube(S([[0,coat,0,long||skirt?.17:.125,long||skirt?.215:.16],[0,.98,0,.118,.158],[.008,1.16,0,.122,.168],[.004,1.34,0,.115,.19],[0,1.43,0,.085,.15],[0,1.475,0,.05,.06]]),0xffffff,12)
 fixed.tube(S([[.012,1.44,0,.044,.045],[.02,1.53,0,.045,.046]]),skin,8)
 fixed.tube(S([[.03,1.5,0,.045,.045],[.032,1.54,0,.075,.062],[.028,1.6,0,.088,.07],[.022,1.66,0,.084,.069],[.01,1.7,0,.05,.045]]),skin,10)
 fixed.tube(S([[-.045,long||skirt?1.38:1.53,0,.05,.075],[-.035,1.58,0,.076,.083],[-.012,1.655,0,.092,.084],[.002,1.705,0,.075,.066],[0,1.728,0,.03,.03]]),hair,10)
 if(bag)fixed.box(-.15*k,1.05*k,(skirt?.2:0)*k,.13*k,.36*k,(skirt?.1:.27)*k,bag)
 return {paint,fixed,length:.6,width:.6}
}
function pole(){
 const {paint,fixed}=pair()
 fixed.tube([[0,-.4,0,.17,.17],[0,9.4,0,.105,.105]],0x9d9a93,10)
 for(let i=0;i<4;i++)fixed.tube([[0,.75+i*.28,0,.176-.0016*i,.176-.0016*i],[0,1.03+i*.28,0,.174-.0016*i,.174-.0016*i]],i%2?0x1c1c1c:0xd6a414,10,false)
 for(const [y,w] of [[9,1.9],[8.3,1.5]]){
  fixed.box(0,y,0,.09,.09,w,0x8b8d8d)
  for(const z of [-.46,0,.46])fixed.tube([[0,y+.09,z*w,.035,.035],[0,y+.18,z*w,.055,.055],[0,y+.27,z*w,.03,.03]],0xc9c4b6,6)
 }
 fixed.tube([[.32,6.7,0,.23,.23],[.32,7.55,0,.23,.23],[.32,7.62,0,.1,.1]],0x9ea3a4,10);fixed.box(.16,7,0,.3,.08,.1,0x777a7b)
 fixed.box(-.17,5.5,0,.16,.5,.34,0x5a5d5e);fixed.box(.17,1.9,0,.12,.55,.34,0x7f8486);fixed.box(0,5.95,0,.36,.12,.36,0x6c6e6e)
 return {paint,fixed}
}
function lamp(){
 const {paint,fixed}=pair()
 fixed.tube([[0,0,0,.15,.15],[0,.5,0,.13,.13],[0,.55,0,.085,.085],[0,7.8,0,.055,.055]],0x4d5355,10)
 fixed.box(.85,7.72,0,1.8,.07,.07,0x4d5355);fixed.box(1.6,7.63,0,.72,.1,.24,0x54595b);paint.box(1.6,7.6,0,.6,.03,.18,0xffffff)
 return {paint,fixed}
}
function planter(){
 const {paint,fixed}=pair()
 fixed.loft([[-.27,0],[.27,0],[.33,.46],[-.33,.46]],()=>.29,0x77706a);fixed.box(0,.44,0,.56,.02,.5,0x30251c)
 for(let i=0;i<62;i++){
  const a=i*2.399,r=.09+.27*Math.sqrt((i*.618)%1),y=.5+.62*((i*.37)%1)*(1.2-r),c=[Math.cos(a)*r,y,Math.sin(a)*r],s=.1+.06*((i*.71)%1)
  const u=[Math.cos(a+1.1)*s,.05,Math.sin(a+1.1)*s],v=[Math.cos(a)*s*.8,s*.9,Math.sin(a)*s*.8]
  paint.tri([c[0]-u[0]*.5,c[1],c[2]-u[2]*.5],[c[0]+u[0]*.5,c[1],c[2]+u[2]*.5],[c[0]+v[0],c[1]+v[1],c[2]+v[2]],[0xffffff,0xd8dcc8,0xb5c2a0][i%3])
 }
 return {paint,fixed}
}
function vending(){
 const {paint,fixed}=pair()
 paint.box(0,.05,0,.72,1.8,1.02,0xffffff);fixed.box(.365,.88,.0,.02,.84,.9,0xe9edf0);fixed.box(.37,.3,-.1,.02,.2,.6,0x1c1e20);fixed.box(.37,.55,.38,.03,.3,.14,0x3a3d40)
 const c=[0xb3261e,0x1f5fa8,0x2d7d46,0xd8a21b,0x4b3a30,0xd9d9d6]
 for(let r=0;r<3;r++)for(let i=0;i<9;i++)fixed.box(.385,.93+r*.27,-.38+i*.095,.03,.19,.062,c[(i*5+r*2)%6])
 return {paint,fixed}
}
function board(){
 const {paint,fixed}=pair()
 for(const s of [-1,1]){const x=s*.2;fixed.loft([[x,0],[x+.03*s,0],[s*.03,.95],[0,.95]],()=>.27,0x4d3524);paint.quad(...(s>0?[[.226,.12,.23],[.226,.12,-.23],[.058,.86,-.23],[.058,.86,.23]]:[[-.226,.12,-.23],[-.226,.12,.23],[-.058,.86,.23],[-.058,.86,-.23]]),0x26302b)}
 return {paint,fixed}
}
function condenser(){
 const {paint,fixed}=pair()
 paint.box(.19,0,0,.32,.62,.84,0xffffff)
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2,b=(i+1)/14*Math.PI*2,p=(t,r)=>[.356,.31+Math.sin(t)*r,-.1+Math.cos(t)*r];fixed.tri(p(a,.25),p(a,0),p(b,.25),i%2?0x25282a:0x303436)}
 fixed.box(.1,-.09,.3,.36,.06,.05,0x6d6d6b);fixed.box(.1,-.09,-.3,.36,.06,.05,0x6d6d6b);fixed.box(.05,-1.5,.38,.05,1.6,.05,0xc9c4b8)
 return {paint,fixed}
}
// 노점: 차양, 진열대, 상자, 매달린 전구
function stall(){
 const {paint,fixed}=pair(),c=[0xb3361f,0xd49a2a,0x5c7f3a,0xd8d0bd,0x7a4a2c,0x2f5f86,0xc9b28a]
 for(const [x,z] of [[-.75,-1.1],[-.75,1.1],[.75,-1.1],[.75,1.1]])fixed.box(x,0,z,.05,2.3+(x<0?.35:0),.05,0x8d9194)
 for(let i=0;i<8;i++){const a=-1.25+i*.3125,b=a+.3125;paint.quad([.98,2.22,a],[.98,2.22,b],[-.9,2.72,b],[-.9,2.72,a],i%2?0xffffff:0xe4e0d6);paint.quad([-.9,2.7,a],[-.9,2.7,b],[.98,2.2,b],[.98,2.2,a],0xb9b5aa);paint.quad([.99,2.02,a],[.99,2.02,b],[.98,2.22,b],[.98,2.22,a],i%2?0xffffff:0xe4e0d6)}
 fixed.box(0,.72,0,1.3,.06,2.2,0xb08d61);fixed.box(.62,.1,0,.03,.62,2.2,0x5a6f7c);fixed.box(-.62,.1,0,.03,.62,2.2,0x5a6f7c)
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){const x=-.42+j*.42,z=-.88+i*.44,k=c[(i*3+j*2)%7];fixed.box(x,.78+j*-.0,z,.37,.12,.38,0xc7a878);for(let q=0;q<4;q++)fixed.box(x-.08+(q%2)*.17,.9,z-.09+(q>>1)*.18,.14,.09+.03*q,.15,k)}
 for(const z of [-.7,0,.7])fixed.box(.5,2.05,z,.09,.12,.09,0xfff0c4)
 fixed.box(-.72,1.1,0,.04,1.2,2.1,0x6f5a45);for(let i=0;i<6;i++)fixed.box(-.66,1.3+(i%2)*.4,-.85+i*.34,.05,.34,.24,c[(i*2+1)%7])
 return {paint,fixed}
}
// 파라솔과 접이의자
function parasol(){
 const {paint,fixed}=pair(),N=10
 fixed.box(0,0,0,.05,2.25,.05,0xe8e4da)
 for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,p=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r],o=i%2?paint:fixed,c=i%2?0xffffff:0xf3efe4
  o.tri(p(b,1.35,1.92),p(a,1.35,1.92),[0,2.36,0],c);o.tri(p(a,1.33,1.9),p(b,1.33,1.9),[0,2.33,0],0xb8b2a4);o.quad(p(a,1.35,1.76),p(b,1.35,1.76),p(b,1.35,1.92),p(a,1.35,1.92),c)}
 for(const z of [-.75,.75]){fixed.box(.15,.28,z,1.15,.05,.56,0xf1ede2);fixed.quad([-.42,.3,z-.28],[-.42,.3,z+.28],[-.85,.86,z+.28],[-.85,.86,z-.28],0xf1ede2);fixed.quad([-.85,.86,z-.28],[-.85,.86,z+.28],[-.42,.3,z+.28],[-.42,.3,z-.28],0xd8d2c2);for(const x of [-.35,.65])fixed.box(x,0,z,.05,.28,.5,0x9c8a6c)}
 return {paint,fixed}
}
function bollard(){const {paint,fixed}=pair();fixed.tube([[0,0,0,.06,.06],[0,.82,0,.06,.06],[0,.86,0,.035,.035]],0x54585a,9);fixed.tube([[0,.62,0,.064,.064],[0,.72,0,.064,.064]],0xd8cf9a,9,false);return {paint,fixed}}

// 나무 널 벤치
function bench(){
 const {paint,fixed}=pair()
 for(let i=0;i<4;i++)fixed.box(-.17+i*.125,.43,0,.105,.035,1.8,0x9c6a3f)
 for(let i=0;i<3;i++)fixed.box(-.27-i*.025,.56+i*.13,0,.03,.105,1.8,0x9c6a3f)
 for(const z of [-.74,.74]){fixed.box(.18,0,z,.05,.43,.05,0x2b2f31);fixed.box(-.2,0,z,.05,.43,.05,0x2b2f31);fixed.box(0,.39,z,.42,.04,.05,0x2b2f31);fixed.box(-.31,.4,z,.035,.5,.05,0x2b2f31);fixed.box(0,.64,z,.44,.035,.05,0x2b2f31)}
 return {paint,fixed}
}
// 돌을 두른 화단
const leafy=(b,x,y,z,r,c,d)=>{const N=6,p=(j,i)=>{const t=j/3*Math.PI/2,a=(i+j*.5)/N*6.2832,q=r*(1+.13*Math.sin(i*5.1+j*3.7+x*9));return [x+Math.cos(a)*Math.cos(t)*q,y+Math.sin(t)*q*1.05,z+Math.sin(a)*Math.cos(t)*q]};for(let j=0;j<3;j++)for(let i=0;i<N;i++){const k=(i+j)%2?c:d;b.tri(p(j,i+1),p(j,i),p(j+1,i),k);if(j<2)b.tri(p(j,i+1),p(j+1,i),p(j+1,i+1),k)}}
function bed(){
 const {paint,fixed}=pair()
 for(const z of [-.75,.75])fixed.box(0,0,z,4,.42,.16,0xb7b0a2);for(const x of [-1.92,1.92])fixed.box(x,0,0,.16,.42,1.4,0xaaa395);fixed.box(0,0,0,3.7,.34,1.36,0x4d4032)
 for(let i=0;i<7;i++)for(let j=0;j<2;j++)leafy(fixed,-1.55+i*.52,.34,-.36+j*.7,.33+.07*((i*3+j)%3),(i+j)%3?0x5d8a3a:0x6f9a45,0x47752f)
 for(let i=0;i<34;i++){const x=-1.7+(i*.618%1)*3.4,z=-.58+(i*.381%1)*1.16;paint.box(x,.62+(i%4)*.05,z,.1,.09,.1,i%3?0xffffff:0xf4e6c8)}
 return {paint,fixed}
}
function bush(){
 const {paint,fixed}=pair();for(const [x,z,r] of [[0,0,.72],[.75,.3,.52],[-.7,.35,.56],[.2,-.7,.5],[-.45,-.55,.44]])leafy(fixed,x,-.06,z,r,0x618c3c,0x4a7630)
 for(let i=0;i<16;i++){const a=i*2.4,r=.2+(i*.37%1)*.6;paint.box(Math.cos(a)*r,.72-r*.35,Math.sin(a)*r,.09,.08,.09,0xffffff)}
 return {paint,fixed}
}

export const recipes={
 sedan:()=>car(),taxi:()=>car({L:4.75,H:1.47,lamp:0xffe9a8}),
 hatch:()=>car({L:4.1,W:1.76,H:1.52,nose:.24,rear:.03,rakeR:.07}),
 suv:()=>car({L:4.65,W:1.9,H:1.72,nose:.26,rear:.03,rakeR:.06,belt:.61}),
 kei:()=>car({L:3.4,W:1.48,H:1.78,nose:.15,rear:.02,rakeF:.1,rakeR:.03,belt:.55}),
 jpntaxi:()=>car({L:4.4,W:1.7,H:1.75,nose:.21,rear:.03,rakeF:.13,rakeR:.05,belt:.57,lamp:0xfff0bd}),
 van:()=>car({L:5.1,W:1.95,H:1.98,nose:.12,rear:.02,rakeF:.12,rakeR:.02,belt:.55}),
 truck,bus:()=>bus(),minibus:()=>bus({L:7,H:2.7}),decker:()=>bus({L:11.2,H:4.35,decks:2}),scooter,bicycle,
 walkA:()=>person({stride:.52}),walkB:()=>person({stride:-.46,skirt:true,h:1.62,bag:0x5b4030,hair:0x2a1b14}),walkC:()=>person({stride:.4,long:true,h:1.66,pants:0x3a3b42,hair:0x15110f}),
 walkD:()=>person({stride:-.5,bag:0x24282d,h:1.76,pants:0x3d4a5e}),standA:()=>person({h:1.72,phone:true,pants:0x2e3036}),standB:()=>person({skirt:true,h:1.6,bag:0xb9a68a,hair:0x3a261b}),standC:()=>person({long:true,h:1.65,pants:0x4b4640}),
 pole,lamp,planter,vending,board,condenser,bollard,stall,parasol,bench,bed,bush
}
const cache={}
export function model(name){
 if(!cache[name]){const m=recipes[name]();cache[name]={...m,paint:m.paint.size?m.paint.geometry():null,fixed:m.fixed.size?m.fixed.geometry():null,triangles:m.paint.size+m.fixed.size}}
 return cache[name]
}
