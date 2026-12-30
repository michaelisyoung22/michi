import {K} from './arch.js'
import {I} from './icons.js'
import {L} from './grandlist.js'
import {cast} from './figures.js'
// 이름난 구조물의 코드 모형. 전체 높이와 폭은 공개된 치수를 따랐고 세부 형상은 단순화한 추정이다.
const {sin,cos,atan2,PI,hypot,max,min,abs,round,sqrt,pow}=Math,TAU=PI*2
const WHITE=0xeee9dd,LIME=0xdccdae,SAND=0xd3b98c,STEEL=0xb7bcbf,DARK=0x2b2f33,GOLD=0xc9a044
export function kit(out,ground,X,Z,bearing=0,Y){
 const t=bearing*PI/180,fx=sin(t),fz=-cos(t),ux=cos(t),uz=sin(t),base=Y??ground(X,Z)
 const P=(u,y,v)=>[X+u*ux+v*fx,base+y,Z+u*uz+v*fz],N=(u,y,v)=>[u*ux+v*fx,y,u*uz+v*fz]
 const q=(a,b,c,d,col,k=0,n)=>out.quad(P(...a),P(...b),P(...c),P(...d),col,k,.4,null,null,null,null,null,n&&N(...n))
 const tri=(a,b,c,col,k=0,n)=>out.tri(P(...a),P(...b),P(...c),col,k,.4,null,null,null,null,n&&N(...n))
 function box(u,y,v,w,h,d,c,k=0,top=1){
  const a=u-w/2,b=u+w/2,e=v-d/2,f=v+d/2,Y=y+h,A=(b-a)*(1-top)/2,D=(f-e)*(1-top)/2
  q([a,y,f],[b,y,f],[b-A,Y,f-D],[a+A,Y,f-D],c,k,[0,0,1]);q([b,y,e],[a,y,e],[a+A,Y,e+D],[b-A,Y,e+D],c,k,[0,0,-1])
  q([b,y,f],[b,y,e],[b-A,Y,e+D],[b-A,Y,f-D],c,k,[1,0,0]);q([a,y,e],[a,y,f],[a+A,Y,f-D],[a+A,Y,e+D],c,k,[-1,0,0])
  q([a+A,Y,f-D],[b-A,Y,f-D],[b-A,Y,e+D],[a+A,Y,e+D],c,0,[0,1,0]);if(y>1)q([a,y,f],[b,y,f],[b,y,e],[a,y,e],c,0,[0,-1,0])
 }
 // 회전체: [[y,r]…]
 function lathe(u,v,list,c,n=20,k=0,sx=1,sz=1,from=0,to=TAU){
  for(let j=0;j<list.length-1;j++){const [y,r]=list[j],[Y,R]=list[j+1];if(r<1e-3&&R<1e-3)continue
   for(let i=0;i<n;i++){const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n,m=(a+b)/2,p=(t,r,y)=>[u+cos(t)*r*sx,y,v+sin(t)*r*sz],w=[cos(m)*(Y-y)||0,r-R,sin(m)*(Y-y)||0],C=typeof c==='function'?c(j,i):c
    if(abs(Y-y)<1e-6)w[1]=r>R?1:-1
    r<1e-3?tri([u,y,v],p(a,R,Y),p(b,R,Y),C,k,w):R<1e-3?tri(p(a,r,y),p(b,r,y),[u,Y,v],C,k,w):q(p(a,r,y),p(b,r,y),p(b,R,Y),p(a,R,Y),C,k,w)}}
 }
 function tube(a,b,r,c,n=4,R=r){
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1;d.forEach((x,i)=>d[i]=x/l)
  let s=abs(d[1])>.9?[1,0,0]:[-d[2],0,d[0]];const e=s[0]*d[0]+s[1]*d[1]+s[2]*d[2];s=s.map((x,i)=>x-e*d[i]);const m=hypot(...s);s=s.map(x=>x/m)
  const t=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]],o=(i,f)=>s.map((x,j)=>x*cos((i+.5)/n*TAU)*f+t[j]*sin((i+.5)/n*TAU)*f),add=(p,w)=>p.map((x,j)=>x+w[j])
  for(let i=0;i<n;i++){const A=o(i,1),B=o(i+1,1),w=A.map((x,j)=>x+B[j]),S=(v,f)=>v.map(x=>x*f);q(add(a,S(A,r)),add(a,S(B,r)),add(b,S(B,R)),add(b,S(A,R)),c,0,w)}
 }
 const chain=(pts,r,c,n)=>{for(let i=0;i<pts.length-1;i++)tube(pts[i],pts[i+1],r,c,n)}
 const ball=(u,y,v,r,c,n=16,sy=1,sx=1,sz=1,k=0)=>lathe(u,v,Array.from({length:n/2+1},(_,i)=>[y-cos(i/(n/2)*PI)*r*sy,sin(i/(n/2)*PI)*r]),c,n,k,sx,sz)
 // 아치가 뚫린 벽. map은 (벽을 따라 s, 높이 y, 두께 방향 d) → 좌표
 function arcade(len,n,y,h,depth,{open=.6,spring=.55,top=.82,c=LIME,k=K.stone,map=(s,y,d)=>[s-len/2,y,d],flat=false,steps=6,back=true}={}){
  const w=len/n,nm=(s,sg)=>{const a=map(s,y,0),b=map(s,y,1);return [(b[0]-a[0])*sg,0,(b[2]-a[2])*sg]}
  const face=(a,ya,b,yb,Y)=>{q(map(a,ya,depth),map(b,yb,depth),map(b,Y,depth),map(a,Y,depth),c,k,nm((a+b)/2,1));if(back)q(map(a,ya,0),map(b,yb,0),map(b,Y,0),map(a,Y,0),c,k,nm((a+b)/2,-1))}
  for(let i=0;i<n;i++){
   const a=i*w+w*(1-open)/2,b=(i+1)*w-w*(1-open)/2,S=y+h*spring,T=y+h*top
   face(i*w,y,a,y,y+h);face(b,y,(i+1)*w,y,y+h)
   for(const [e,g] of [[a,1],[b,-1]]){const p=map(e,y,0),o=map(e+.01*g,y,0);q(map(e,y,0),map(e,y,depth),map(e,S,depth),map(e,S,0),c,k,[(o[0]-p[0])*100,0,(o[2]-p[2])*100])}
   for(let j=0;j<steps;j++){const g=t=>flat?T:S+(T-S)*sqrt(max(0,1-pow(t*2-1,2))),s=a+(b-a)*j/steps,e=a+(b-a)*(j+1)/steps,A=g(j/steps),B=g((j+1)/steps);face(s,A,e,B,y+h);q(map(s,A,0),map(e,B,0),map(e,B,depth),map(s,A,depth),c,0,[0,-1,0])}
  }
  for(let i=0;i<n*2;i++)q(map(i*w/2,y+h,0),map((i+1)*w/2,y+h,0),map((i+1)*w/2,y+h,depth),map(i*w/2,y+h,depth),c,0,[0,1,0])
 }
 const column=(u,v,y,h,r,c=WHITE)=>{lathe(u,v,[[y,r*1.35],[y+h*.03,r*1.35],[y+h*.035,r],[y+h*.93,r*.83],[y+h*.95,r*1.25]],c,12);box(u,y+h*.95,v,r*2.7,h*.05,r*2.7,c)}
 const gable=(u,y,v,w,h,d,c,rc=c)=>{const a=u-w/2,b=u+w/2,e=v-d/2,f=v+d/2;tri([a,y,f],[b,y,f],[u,y+h,f],c,0,[0,0,1]);tri([a,y,e],[b,y,e],[u,y+h,e],c,0,[0,0,-1]);q([a,y,f],[a,y,e],[u,y+h,e],[u,y+h,f],rc,0,[-1,1,0]);q([b,y,f],[b,y,e],[u,y+h,e],[u,y+h,f],rc,0,[1,1,0])}
 // 열주가 둘러선 신전. nu 정면 기둥 수, nv 옆면 기둥 수
 function temple(w,d,h,nu,nv,{c=WHITE,step=3,cella=true,roof=true,ped=.2,r=h*.075,attic=0,broken=false}={}){
  for(let i=0;i<step;i++)box(0,i*.55,0,w+(step-i)*1.2,.55,d+(step-i)*1.2,c)
  const y=step*.55
  for(let i=0;i<nu;i++)for(const s of [1,-1])column((i/(nu-1)-.5)*(w-2*r),s*(d/2-r),y,h,r,c)
  for(let i=1;i<nv-1;i++)for(const s of [1,-1])if(!(broken&&i>nv*.35&&i<nv*.62&&s>0))column(s*(w/2-r),(i/(nv-1)-.5)*(d-2*r),y,h,r,c)
  const E=h*.22;box(0,y+h,(d/2-r),w+.3,E,r*2.4,c,K.stone);box(0,y+h,-(d/2-r),w+.3,E,r*2.4,c,K.stone);for(const s of [1,-1])if(broken&&s>0){box(s*(w/2-r),y+h,-d*.33,r*2.4,E,d*.32,c,K.stone);box(s*(w/2-r),y+h,d*.31,r*2.4,E,d*.36,c,K.stone)}else box(s*(w/2-r),y+h,0,r*2.4,E,d,c,K.stone)
  if(cella)box(0,y,0,w-r*7,h*(broken?.7:1),d-r*(broken?16:9),broken?c:0xd9d2c2,K.stone)
  if(attic){box(0,y+h+E,0,w-2,attic,d-2,c,K.stone);box(0,y+h+E+attic,0,w-1,.6,d-1,c)}
  else if(roof)gable(0,y+h+E,0,w+1,w*ped,d+1,c,shade(c,.86))
  else for(const s of [1,-1]){tri([-w/2,y+h+E,s*(d/2)],[w/2,y+h+E,s*(d/2)],[0,y+h+E+w*ped,s*(d/2)],c,0,[0,0,s]);tri([-w/2,y+h+E,s*(d/2-1.4)],[w/2,y+h+E,s*(d/2-1.4)],[0,y+h+E+w*ped,s*(d/2-1.4)],c,0,[0,0,-s])}
  return y+h+E
 }
 // 거리장으로 새긴 조각상. 자료가 없으면 false를 돌려 단순 모형을 그리게 한다
 const statue=(k,u,y,v,s=1,yaw=0,tint)=>{if(!cast(k))return false;(out.casts??=[]).push({k,p:P(u,y,v),s,yaw:PI/2-atan2(fz,fx)+yaw*PI/180,tint});return true}
 // 격자 기둥: 네 모서리와 X자 가새
 function lattice(levels,c,r=.5,off=[0,0]){
  for(let i=0;i<levels.length-1;i++){const [y,w,ox=0,oz=0]=levels[i],[Y,W,Ox=0,Oz=0]=levels[i+1],p=(j,f)=>{const s=w+(W-w)*f,a=[[-1,-1],[1,-1],[1,1],[-1,1]][j%4];return [off[0]+ox+(Ox-ox)*f+a[0]*s,y+(Y-y)*f,off[1]+oz+(Oz-oz)*f+a[1]*s]},n=max(1,round((Y-y)/(w+W)*.9))
   for(let j=0;j<4;j++){tube(p(j,0),p(j,1),r,c);for(let k=0;k<n;k++){tube(p(j,k/n),p(j+1,(k+1)/n),r*.5,c);tube(p(j+1,k/n),p(j,(k+1)/n),r*.5,c);tube(p(j,k/n),p(j+1,k/n),r*.55,c)}}}
 }
 // 대관람차
 function wheel(y,R,n,{c=WHITE,cabin=0xd8d2c2,leg=1,rim=.5,lift=0}={}){
  for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=(t,r,v)=>[cos(t)*r,y+sin(t)*r,v];for(const v of [-1.6,1.6]){tube(p(a,R,v),p(b,R,v),rim,c);tube(p(a,R*.93,v),p(b,R*.93,v),rim*.7,c)};tube(p(a,R,-1.6),p(a,R*.93,1.6),rim*.5,c);tube(p(a,R*.93,0),[0,y,i%2?2:-2],.12,0xd5d8da,3);const m=p(a,R+2.2,0);ball(m[0],m[1],m[2],1.9,typeof cabin==='number'?cabin:cabin[i%cabin.length],8,.8)}
  lathe(0,0,[[y-1.6,0],[y-1.6,1.6],[y+1.6,1.6],[y+1.6,0]],c,10)
  if(leg)for(const v of [-1,1])for(const u of [-.42,.42])tube([u*R,lift,v*(leg===2?R*.55:9)],[0,y,v*3],1.3,c,6,.9)
 }
 // 도리이
 function torii(w,h,c=0xb84a30,cap=0x33302c,r=h*.05){
  for(const s of [1,-1]){lathe(s*w/2,0,[[0,r*1.25],[h*.06,r*1.2],[h*.86,r*.92]],c,12);box(s*w/2,0,0,r*3.1,h*.05,r*3.1,0x4a4744)}
  box(0,h*.62,0,w*1.28,h*.075,r*1.1,c);box(0,h*.7,0,r*1.5,h*.17,r*1.2,c)
  const n=12,Yy=x=>h*.86+pow(abs(x),2.4)*h*.055;for(let i=0;i<n;i++){const a=i/n*2-1,b=(i+1)/n*2-1,W=w*.72;for(const [y,t,d,col] of [[0,.065,1.35,c],[.065,.05,1.9,cap]]){const A=Yy(a)+y*h,B=Yy(b)+y*h,D=r*d;for(const s of [1,-1])q([a*W,A,s*D],[b*W,B,s*D],[b*W,B+t*h,s*D],[a*W,A+t*h,s*D],col,0,[0,0,s]);q([a*W,A+t*h,-D],[b*W,B+t*h,-D],[b*W,B+t*h,D],[a*W,A+t*h,D],col,0,[0,1,0]);q([a*W,A,-D],[b*W,B,-D],[b*W,B,D],[a*W,A,D],col,0,[0,-1,0]);if(!i||i===n-1){const e=i?1:-1,y0=Yy(1)+y*h;q([e*W,y0,-D],[e*W,y0,D],[e*W,y0+t*h,D],[e*W,y0+t*h,-D],col,0,[e,0,0])}}}
 }
 // 일본 성 천수: 돌 받침, 흰 벽, 겹지붕
 function keep(w,d,h,n,{wall=0xeeeae0,roof=0x5a6a68,gold=false,stone=.26}={}){
  const s=h*stone;box(0,-4,0,w*1.22,s+4,d*1.22,0x8f8a80,K.stone,.86);let y=s,W=w,D=d;const f=(h-s)/n
  for(let i=0;i<n;i++){
   const last=i===n-1,wh=f*(last?.5:.62),rh=last?f*.62:f*.5,NW=W*.84,ND=D*.82;box(0,y,0,W,wh,D,wall,K.plaster)
   for(const [L,o,side] of [[W,D/2,0],[D,W/2,1]])for(const z of [1,-1]){const m=max(3,round(L/2.6));for(let j=0;j<m;j++){const a=(j+.5)/m*L-L/2,c=.42;const g=e=>side?[z*(o+.04),0,e]:[e,0,z*(o+.04)],A=g(a-c),B=g(a+c);A[1]=B[1]=y+wh*.3;q(A,B,[B[0],y+wh*.72,B[2]],[A[0],y+wh*.72,A[2]],0x2b2c2c,K.bars,side?[z,0,0]:[0,0,z])}}
   const e=1.7,Y=y+wh,E=(u,v)=>[u*(W/2+e),Y-.5+(abs(u)*abs(v)>=1?.5:0),v*(D/2+e)],T=(u,v)=>last?[u*W*.36,Y+rh,v*.01]:[u*NW/2,Y+rh,v*ND/2]
   for(const z of [1,-1]){for(const [a,b] of [[-1,0],[0,1]]){q(E(a,z),E(b,z),T(b,z),T(a,z),roof,K.pantile,[0,1,z]);q(E(z,a),E(z,b),T(z,b),T(z,a),roof,K.pantile,[z,1,0]);q([a*W/2,Y-.35,z*D/2],[b*W/2,Y-.35,z*D/2],E(b,z),E(a,z),0xe2ddd0,0,[0,-1,0]);q([z*W/2,Y-.35,a*D/2],[z*W/2,Y-.35,b*D/2],E(z,b),E(z,a),0xe2ddd0,0,[0,-1,0])}
    if(!last&&i%2===0){const g=W*.3;tri([-g/2,Y-.1,z*(D/2+e*.7)],[g/2,Y-.1,z*(D/2+e*.7)],[0,Y+rh*1.15,z*(D/2+e*.7)],wall,K.plaster,[0,0,z]);for(const o of [1,-1])q([o*g/2*1.12,Y-.3,z*(D/2+e)],[0,Y+rh*1.3,z*(D/2+e)],[0,Y+rh*1.3,z*D*.3],[o*g/2*1.12,Y-.3,z*D*.3],roof,K.pantile,[o,1,0])}}
   if(last){box(0,Y+rh-.3,0,W*.74,.8,.8,roof);for(const o of [1,-1])box(o*W*.36,Y+rh+.3,0,.5,1.8,.4,gold?GOLD:roof,0,.4)}
   y=Y+rh*(last?1:.72);W=NW;D=ND}
  return y
 }
 return {statue,out,P,q,tri,box,lathe,tube,chain,ball,arcade,column,gable,temple,lattice,wheel,torii,keep,base}
}
export const shade=(c,f)=>[16,8,0].reduce((s,b)=>s|max(0,min(255,round((c>>b&255)*f)))<<b,0)

// 현수교: 두 주탑과 케이블, 상판
function suspension(G,span,side,H,deck,{c,tower,w=27,cable=.46,cross=4,stone=false,hang=15,deckColor=0x6a6d6f}){
 const T=span/2,n=round(span/hang)
 for(const s of [1,-1])tower(s*T)
 for(const v of [-w/2,w/2]){
  const main=[],back=[[],[]];for(let i=0;i<=40;i++){const x=i/40*2-1;main.push([x*T,deck+3+(H-deck-3)*x*x,v])}G.chain(main,cable,c,6)
  for(const s of [1,-1])G.chain(Array.from({length:9},(_,i)=>{const t=i/8;return [s*(T+side*t),H+(deck-H)*(1.35*t-.35*t*t),v]}),cable,c,6)
  for(let i=1;i<n;i++){const x=i/n*2-1;G.tube([x*T,deck,v],[x*T,deck+3+(H-deck-3)*x*x,v],.09,c,3)}
  const m=round(side/hang);for(const s of [1,-1])for(let i=1;i<m;i++){const t=i/m;G.tube([s*(T+side*t),deck,v],[s*(T+side*t),H+(deck-H)*(1.35*t-.35*t*t),v],.09,c,3)}
 }
 const L=span+side*2;G.box(0,deck-1,0,L,1,w,deckColor);for(const v of [-w/2,w/2]){G.box(0,deck,v,L,1.1,.3,c);G.box(0,deck-(stone?3:7),v,L,.8,.6,c);if(!stone){const k=round(L/8);for(let i=0;i<k;i++){const a=-L/2+i*8;G.tube([a,deck-1,v],[a+4,deck-6.6,v],.28,c,3);G.tube([a+4,deck-6.6,v],[a+8,deck-1,v],.28,c,3)}}}
}
const spire=(G,list,c)=>G.lathe(0,0,list,c,28)
function robe(G,h,c,arm){ // 서 있는 옷주름 인물
 const n=22;for(let j=0;j<14;j++){const y=j/14,Y=(j+1)/14,r=t=>h*(.155-.06*t+.018*sin(t*7)),f=(i,t)=>1+.09*sin(i*TAU/n*7+t*5)*(1-t*.6)
  for(let i=0;i<n;i++){const p=(i,t)=>{const a=i/n*TAU,q=r(t)*f(i,t);return [cos(a)*q,t*h*.8,sin(a)*q*.78]};G.q(p(i,y),p(i+1,y),p(i+1,Y),p(i,Y),c,0,[cos((i+.5)/n*TAU),0,sin((i+.5)/n*TAU)])}}
 G.ball(0,h*.9,0,h*.058,c,12,1.3);G.lathe(0,0,[[h*.78,h*.095],[h*.84,h*.035],[h*.87,h*.035]],c,12)
}
const M={}
// 이름 → [위도, 경도 | null(명소 중심), 방위, 지울 반경, 그리는 함수, 높이]
M['에펠탑']=[48.85837,2.29448,45,72,G=>{
 const c=0x705840,leg=(y,o,w)=>[y,w,o,o]
 for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
  const S=[[4,50,12.5],[20,42.5,11],[38,35.5,9.6],[57,28.5,8.6],[75,23,7],[95,18,5.6],[115,14.2,4.8]].map(([y,o,w])=>[y,w,o*a,o*b]);G.lattice(S,c,.95);G.box(a*50,-1,b*50,27,5,27,0xb9ab91,K.stone)}
 G.lattice([[115,17],[140,12.6],[170,9.4],[205,7],[240,5.4],[276,4.2]],c,.8)
 for(const [y,w,h] of [[55,37,4.6],[59.6,35,3],[113,20.5,3.4],[116.4,19,2.6],[274,8.6,3],[277,6.5,4],[281,4.4,4]]){for(const s of [1,-1]){G.box(0,y,s*w,w*2+1.6,h,1.6,c,K.bars);G.box(s*w,y,0,1.6,h,w*2+1.6,c,K.bars)}G.box(0,y+h-.4,0,w*2,.4,w*2,shade(c,.8))}
 for(const s of [1,-1])for(const side of [0,1]){const o=[];for(let i=0;i<=18;i++){const t=i/18*PI,u=cos(t)*37,y=8+sin(t)*42,k=38+(50-y)*.36;o.push(side?[s*k,y,u]:[u,y,s*k])}G.chain(o,.9,c,4);const i2=o.map(p=>[p[0]*(side?1:.92),p[1]*.94,p[2]*(side?.92:1)]);G.chain(i2,.5,c,4);o.forEach((p,i)=>i<18&&G.tube(p,i2[i+1],.3,c,3))}
 G.lathe(0,0,[[285,3],[292,2.2],[300,1],[324,.35],[330,0]],c,8)},330]
M['자유의 여신상']=[40.68925,-74.0445,148,16,G=>{const c=0x6fa694,g=0xcdbb9a;const real=G.statue('liberty',0,47,0)
 G.box(0,0,0,38,9,38,g,K.stone,.92);G.box(0,9,0,24,30,24,g,K.stone,.78);for(const s of [1,-1]){for(let i=-1;i<2;i++){G.box(i*4,18,s*9.6,1.4,12,1,g)}}G.box(0,39,0,21,3,21,g,K.stone);G.box(0,42,0,16,5,16,g,K.stone,.9)
 if(real)return
 const S={...G,q:(a,b,c2,d,...r)=>G.q(...[a,b,c2,d].map(p=>[p[0],p[1]+47,p[2]]),...r),tri:(a,b,c2,...r)=>G.tri(...[a,b,c2].map(p=>[p[0],p[1]+47,p[2]]),...r)}
 robe(S,40,c);G.ball(0,83,0,2.3,c,12,1.3);G.lathe(0,0,[[76,3.9],[80.5,1.4],[82,1.4]],c,12)
 for(let i=0;i<7;i++){const a=PI*(i/6)*.9+.16;G.tube([cos(a)*2,85,sin(a)*.6],[cos(a)*5,86.5+sin(a)*3.4,sin(a)*1],.28,c,4,.05)}G.lathe(0,0,[[84.4,2.5],[85.6,2.6]],c,14)
 G.tube([-3,76,0],[-5.5,83,1],1.5,c,8,1.2);G.tube([-5.5,83,1],[-6,90,1],1.2,c,8,.9);G.lathe(-6,1,[[89.6,.6],[91,1.7],[91.6,1.7],[91.6,.8]],c,10);G.lathe(-6,1,[[91.6,.7],[92.4,.9],[93.6,0]],GOLD,8)
 G.tube([3,75,0],[4.6,69,2.4],1.4,c,8);G.box(4.4,65.5,3.6,3.4,6,1,c)},93]
M['구세주 그리스도상']=[-22.95194,-43.21056,95,42,G=>{const c=0xd9d6cb
 G.box(0,0,0,9,8,9,0x6d665d,K.stone,.9);if(G.statue('christ',0,8,0))return;const S={...G,q:(a,b,c2,d,...r)=>G.q(...[a,b,c2,d].map(p=>[p[0],p[1]+8,p[2]]),...r)};robe({...S,ball(){},lathe(){}},32,c)
 G.lathe(0,0,[[33.5,2.9],[35,1.2],[35.6,1.1]],c,12);G.ball(0,37,0,1.55,c,12,1.25);for(const s of [1,-1]){G.tube([0,31.6,0],[s*8,32.4,.2],2.1,c,8,1.5);G.tube([s*8,32.4,.2],[s*12.4,32.4,.3],1.5,c,8,1);G.box(s*13.4,31.7,.4,2,1.3,.6,c)}},38]
M['금문교']=[37.8198,-122.47855,264,0,(G)=>{},0]
M['금문교'].draw=(d,out,ground,at)=>{const [x,z]=at(37.8198,-122.47855),c=0xb5452f,G=kit(out,ground,x,z,264.5,(d.lev??1)-1);const tower=u=>{for(const v of [-14,14]){for(const [y,w,dd] of [[0,11,16],[67,9.5,10],[110,8,8.6],[150,7,7.6],[190,6,6.6]])G.box(u,y,v,dd,y===0?67:y===67?43:40,w*.62,c);for(const s of [1,-1])G.box(u,67,v+s*2.2,5,160,.6,shade(c,.9))}for(const y of [104,144,184,221])G.box(u,y,0,6,6,30,c);G.box(u,8,0,24,9,46,0xa9a398)}
 // 다리 축은 u 방향
 suspension(G,1280,343,227,67,{c,tower,w:27,hang:15.2})}
M['브루클린 브리지']=[40.70612,-73.99682,0,0,G=>{},0]
M['브루클린 브리지'].draw=(d,out,ground,at)=>{const a=at(40.70775,-73.99886),b=at(40.70447,-73.99476),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,B=Math.atan2(b[1]-a[1],b[0]-a[0])*180/PI,G=kit(out,ground,x,z,B,(d.lev??1)-1),c=0xb09a7c,L=hypot(b[0]-a[0],b[1]-a[1])
 const tower=u=>{G.box(u,-3,0,16,39,41,c,K.stone,.93);const W=kit(out,ground,...((p)=>[p[0],p[2]])(G.P(u,0,0)),B+90,(d.lev??1)-1);for(const o of [-5.5]){W.arcade(38,2,36,43,11,{open:.52,spring:.62,top:.95,c,k:K.stone,map:(s,y,q)=>[s-19,y,q+o]})}G.box(u,79,0,13,3,41,c);G.box(u,82,0,11,2.3,39,shade(c,1.08))}
 suspension(G,L,284,82,41,{c:0x8d8a80,tower,w:26,stone:true,hang:7,cable:.3,deckColor:0x8a7a62});for(const v of [-12,-5,5,12])for(const s of [1,-1])for(const e of [1,-1])for(let i=1;i<14;i++)G.tube([s*L/2,80,v],[s*L/2+e*i*8.5,41,v],.07,0x8d8a80,3)}
M['세체니 다리']=[47.49893,19.04363,0,0,G=>{},0]
M['세체니 다리'].draw=(d,out,ground,at)=>{const [x,z]=at(47.49893,19.04363),B=-12,G=kit(out,ground,x,z,B,(d.lev??1)-1),c=0xcbbfa6,tower=u=>{const W=kit(out,ground,...((p)=>[p[0],p[2]])(G.P(u,0,0)),B+90,(d.lev??1)-1);G.box(u,-3,0,10,14,24,c,K.stone);W.arcade(18,1,11,34,7,{open:.42,spring:.5,top:.66,c,map:(s,y,q)=>[s-9,y,q-3.5]});G.box(u,45,0,9,1.6,20,c);G.box(u,46.6,0,7,2,17,c)};suspension(G,203,86,43,13,{c:0x4c5a55,tower,w:13,stone:true,hang:5,cable:.42})
 for(const s of [1,-1])for(const v of [-10,10]){G.box(s*190,12,v,7,5,4,c,K.stone);G.ball(s*190,18.4,v,1.6,c,10,.8,1.8);G.ball(s*187.4,20,v,1.1,c,10)}}
M['타워 브리지']=[51.5055,-.07536,0,48,G=>{},0]
M['타워 브리지'].draw=(d,out,ground,at)=>{const [x,z]=at(51.5055,-.07536),B=78,G=kit(out,ground,x,z,B,(d.lev??1)-1),c=0xc9bda2,b=0x5f93ad
 for(const s of [1,-1]){const u=s*39;G.box(u,-4,0,22,13,34,0x9a917f,K.stone,.94);G.box(u,9,0,13,34,17,c,K.stone);for(const v of [8.6,-8.6])for(let j=0;j<4;j++)for(const o of [-3,0,3])G.box(u+o,13+j*7.6,v,1.5,4.4,.15,0x3a4650);G.box(u,43,0,12,8,16,c,K.stone)
  for(const a of [-1,1])for(const e of [-1,1]){G.lathe(u+a*6.6,e*8.6,[[9,2],[55,1.9],[55.5,2.3],[57,2.3],[64,0]],c,8,K.stone)}G.lathe(u,0,[[51,8.6],[60,3.2],[65,.7],[66,0]],0x59666c,4,K.pantile);
  const w=s*112;for(const v of [-8,8]){G.box(w,0,v,6,27,4,c,K.stone);G.lathe(w,v,[[27,2.6],[31,.4],[32,0]],0x59666c,4)}G.box(w,20,0,6,5,14,c,K.stone)
  for(const v of [-7.6,7.6]){const p=t=>[u+s*(6.5+66*t),42-41*t*1.35+32*t*t*.72,v],o=t=>[u+s*(6.5+66*t),p(t)[1]-4.5*sin(t*PI)-.6,v];for(let i=0;i<14;i++){const t=i/14,e=(i+1)/14;G.tube(p(t),p(e),.45,b);G.tube(o(t),o(e),.35,b);G.tube(p(t),o(e),.2,WHITE,3);G.tube(p(e),[p(e)[0],9,v],.12,WHITE,3)}}
  G.box(s*80,8,0,64,1,16,0x55585a);for(const v of [-8,8])G.box(s*80,9,v,64,1.3,.3,b)}
 G.box(0,8,0,62,1,15,0x55585a);for(const v of [-7.5,7.5]){G.box(0,6.6,v,62,2.6,.5,b);G.box(0,42,v*.75,66,3.6,3,b,K.bars);G.box(0,45.6,v*.75,66,.4,3.4,WHITE)}}
M['시드니 하버 브리지']=[-33.8523,151.2108,0,0,G=>{},0]
M['시드니 하버 브리지'].draw=(d,out,ground,at)=>{const a=at(-33.85445,151.20945),b=at(-33.85025,151.21205),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,B=Math.atan2(b[1]-a[1],b[0]-a[0])*180/PI,G=kit(out,ground,x,z,B,(d.lev??1)-1),c=0x5d656a,L=251
 for(const v of [-15,15]){const n=28,lo=t=>9+107*(1-pow(t,2)),hi=t=>66+68*(1-pow(abs(t),2.1));for(let i=0;i<n;i++){const t=i/n*2-1,e=(i+1)/n*2-1,m=t+1/n;G.tube([t*L,lo(t),v],[e*L,lo(e),v],1.1,c);G.tube([t*L,hi(t),v],[e*L,hi(e),v],1,c);G.tube([t*L,lo(t),v],[t*L,hi(t),v],.6,c);G.tube(i<n/2?[t*L,hi(t),v]:[t*L,lo(t),v],i<n/2?[e*L,lo(e),v]:[e*L,hi(e),v],.6,c);if(lo(t)>54)G.tube([t*L,52,v],[t*L,lo(t),v],.3,c,3);if(v>0)G.tube([t*L,hi(t),-15],[t*L,hi(t),15],.5,c)}}
 G.box(0,50,0,L*2+420,3,49,c);for(const v of [-24,24])G.box(0,53,v,L*2+420,1.6,.4,c);for(const s of [1,-1])for(const v of [-21,21]){G.box(s*262,-3,v,20,56,13,0xc4b59b,K.stone,.95);G.box(s*262,53,v,15,34,11,0xc4b59b,K.stone,.92);G.box(s*262,87,v,12,3,9,0xb5a68d)}for(const s of [1,-1])for(let i=1;i<5;i++)for(const v of [-14,14])G.box(s*(270+i*48),0,v,7,50,6,0xc4b59b,K.stone)}
M['시드니 오페라하우스']=[-33.8568,151.2153,13,95,G=>{const c=0xf0ece1,p=0xb79a86
 G.box(0,-3,-5,112,9,176,p,K.stone);G.box(0,6,8,98,5,140,p,K.stone);for(let i=0;i<14;i++)G.box(0,6-i*.42,-93-i*.9,82,.42,.9,0xc9ad98)
 for(const [u,k] of [[-25,1],[27,.84]]){for(const [v,h,w,l] of [[44,56,44,34],[16,46,42,30],[-10,36,38,26]])ridge(G,u,v,w*k,h*k,l*k,1);ridge(G,u,-38,34*k,27*k,24*k,-1)}ridge(G,-48,-66,20,15,14,1);ridge(G,-48,-78,18,12,11,-1)},67]
// 돛 모양 지붕: 두 장의 곡면이 등마루에서 만난다
function ridge(G,u,v,w,h,l,dir){const n=10,m=12,c=0xf0ece1
 const g=(s,k,t)=>{ // k 0 등마루 → 1 바닥 가장자리, t 0 뒤 → 1 앞 꼭대기
  const y=h*sin(t*PI/2),back=v-dir*l+dir*l*2*pow(t,1.25);return [u+s*w/2*sin(k*PI/2)*(.35+.65*t)*(1-.0*t),10.5+y*cos(k*PI/2),back-dir*l*.55*k*t]}
 for(const s of [1,-1])for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,t=j/m,e=(j+1)/m,q=[g(s,a,t),g(s,b,t),g(s,b,e),g(s,a,e)];G.q(...q,(i+j)%4?c:0xe6dfcf,0,[s*(.2+a),1-a*.6,-dir*.3]);G.q(...q,0xcfc3ad,0,[-s*(.2+a),a*.6-1,dir*.3])}
 for(let i=0;i<n;i++)for(const s of [1,-1]){const a=g(s,i/n,1),b=g(s,(i+1)/n,1);G.q([a[0],10.5,a[2]-dir*2],[b[0],10.5,b[2]-dir*2],[b[0],b[1],b[2]-dir*1.4],[a[0],a[1],a[2]-dir*1.4],0x6d5a3e,K.curtain,[0,0,dir])}}
M['콜로세움']=[41.8902,12.4923,20,150,G=>{const c=0xcdb48b,A=94,B=78,per=530,map=(o)=>(s,y,d)=>{const t=s/per*TAU,k=o+d;return [cos(t)*(A-7+k),y,sin(t)*(B-7+k)]}
 for(let l=0;l<3;l++)for(let i=0;i<80;i++){const outer=i<46||l<2,o=outer&&(i<46)?7:0;const M2=map(o-7),w=per/80;G.arcade(w,1,l*11.2,11.2,5.5,{open:.62,spring:.52,top:.8,c:i%7===3?shade(c,.94):c,steps:4,map:(s,y,d)=>M2(i*w+s,y,d)})}
 for(let i=0;i<46;i++){const w=per/80,a=map(0)(i*w,33.6,5.5),b=map(0)((i+1)*w,33.6,5.5),a0=map(0)(i*w,33.6,3),b0=map(0)((i+1)*w,33.6,3);const y=48.5,n=[a[0]+b[0],0,a[2]+b[2]];G.q(a,b,[b[0],y,b[2]],[a[0],y,a[2]],c,K.stone,n);G.q(a0,b0,[b0[0],y,b0[2]],[a0[0],y,a0[2]],shade(c,.92),K.stone,n.map(x=>-x));G.q([a[0],y,a[2]],[b[0],y,b[2]],[b0[0],y,b0[2]],[a0[0],y,a0[2]],c,0,[0,1,0]);if(i%2)G.q(...[[.38,38],[.62,38],[.62,42],[.38,42]].map(([f,Y])=>[(a[0]+(b[0]-a[0])*f)*1.002,Y,(a[2]+(b[2]-a[2])*f)*1.002]),0x3a3127,0,n)}
 for(const y of [11,22.2,33.4])for(let i=0;i<80;i++){const M2=map(i<46?0:-7),w=per/80,a=M2(i*w,y,6.2),b=M2((i+1)*w,y,6.2);if(y>30&&i>=46)continue;G.tube(a,b,.55,shade(c,1.08),4)}
 G.lathe(0,0,[[1,.46],[4,.5],[4.2,.56],[13,.68],[13.2,.72],[22,.86]].map(([y,r])=>[y,r*(A-12)]),j=>shade(c,j%2?.95:.86),64,K.stone,1,B/A);for(let i=0;i<9;i++)G.box((i-4)*7,-3,0,1.2,4,52-abs(i-4)*8,shade(c,.8),K.stone)},48]
M['개선문']=[48.87379,2.29503,119,30,G=>{const c=0xdccbaa;const F={c,k:K.stone,open:.33,spring:.56,top:.71};G.box(-16.2,0,0,12.4,20,22,c,K.stone);G.box(16.2,0,0,12.4,20,22,c,K.stone);
 G.arcade(44.8,1,0,41,5,{...F,map:(s,y,d)=>[s-22.4,y,d+6]});G.arcade(44.8,1,0,41,5,{...F,map:(s,y,d)=>[s-22.4,y,-d-6]});for(const s of [1,-1]){G.box(s*15,20,0,14.8,21,13,c,K.stone);for(const v of [1,-1]){G.box(s*15,5,v*11.3,6.5,11,1.6,shade(c,1.05));G.ball(s*15,12,v*12,2.6,shade(c,1.06),10,1.6,.9,.5);G.box(s*15,24,v*11.15,9,4.6,.5,shade(c,1.07))}G.arcade(22,1,0,41,1.2,{c,open:.38,spring:.36,top:.46,map:(a,y,d)=>[s*(22.2+d),y,a-11]})}
 G.box(0,31,0,14.8,10,13,c);G.box(0,41,0,47,2,24.4,shade(c,1.06));G.box(0,43,0,44,5.4,21,c,K.stone);G.box(0,48.4,0,45.6,1.6,22.6,shade(c,1.06));for(let i=0;i<15;i++)for(const v of [1,-1])G.box((i-7)*3,44,v*10.6,1.7,3,.5,shade(c,1.08))},50]
M['브란덴부르크 문']=[52.51628,13.37771,90,42,G=>{const c=0xd8c6a0;for(let i=0;i<6;i++){const u=(i-2.5)*9.4+(i<3?-.9:.9);G.box(u,0,0,1.6,15,9,c,K.stone);for(const v of [5.4,-5.4])G.column(u,v,0,15,.9,c)}G.box(0,15,0,62,3,14,c,K.stone);G.box(0,18,0,64,.7,15.5,shade(c,1.06));G.box(0,18.7,0,28,2.3,11,c,K.stone);G.box(0,21,0,24,1,9,shade(c,1.06));for(let i=0;i<4;i++){G.ball((i-1.5)*1.7,23.6,3,.75,0x5f8f7c,8,.8,.7,1.9);G.tube([(i-1.5)*1.7,24,4],[(i-1.5)*1.7,25.4,5],.3,0x5f8f7c)}G.box(0,22,-.6,3,2,2.6,0x5f8f7c);G.lathe(0,-.6,[[24,.8],[26.6,.4],[27.4,.45],[28,0]],0x5f8f7c,8);for(const s of [1,-1]){for(let i=0;i<4;i++)for(const v of [3,-3])G.column(s*(35+i*4),v*1.4,0,8.5,.5,c);G.box(s*41,8.5,0,15,1.8,10.5,c,K.stone);G.gable(s*41,10.3,0,15,2.4,10.5,c)}},28]
M['파르테논 신전']=[37.97153,23.72667,81,48,G=>{G.temple(30.9,69.5,10.4,8,17,{c:0xdfcfab,ped:.13,roof:false,broken:true,r:.95})},18]
M['미국 국회의사당']=null
M['워싱턴 기념탑']=[38.88948,-77.03524,0,20,G=>{G.box(0,0,0,16.8,46,16.8,0xe6dfd0,K.stone,.93);G.box(0,46,0,15.62,106,15.62,0xddd3c0,K.stone,.67);G.lathe(0,0,[[152,7.4],[169,0]],0xe6dfd0,4)},169]
M['천단공원 기년전']=[39.8822,116.4066,180,46,G=>{const m=0xe6e0d2,b=0x2f5583,r=0x9c2e22;for(let i=0;i<3;i++){const R=45-i*8,y=i*2;G.lathe(0,0,[[y-1,R],[y+2,R],[y+2,R-8]],m,60);for(let j=0;j<60;j++){const a=j/60*TAU;if(abs(sin(a))>.985||abs(cos(a))>.985)continue;G.box(cos(a)*(R-.4),y+2,sin(a)*(R-.4),.35,1.3,.35,m)}G.lathe(0,0,[[y+2.6,R-.3],[y+3.1,R-.3],[y+3.1,R-.6]],m,60)}for(let i=0;i<12;i++)for(const v of [1,-1])G.box(0,6-i*.5,v*(29+i*1.6),9,.5,1.6,m)
 G.lathe(0,0,[[6,12.4],[13.4,12.4]],r,36,K.lattice);for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;G.lathe(cos(a)*13.4,sin(a)*13.4,[[6,.55],[13.6,.5]],r,8)}G.lathe(0,0,[[12.6,13.6],[14.2,13.8]],0x2f6b58,48,K.dancheong)
 for(const [y,R,h,ri] of [[14,17.4,4.6,11.4],[20.4,14.2,4.4,8.4],[26.6,11,8.4,1.3]]){G.lathe(0,0,[[y-.5,R],[y,R+.1],[y+h*.3,R*.74+ri*.26],[y+h*.65,R*.36+ri*.64],[y+h,ri]],b,48,K.pantile);G.lathe(0,0,[[y-.4,ri],[y-.5,R]].reverse(),0x2f6b58,48);G.lathe(0,0,[[y-.75,R+.05],[y-.2,R+.15]],GOLD,48);if(ri>2)G.lathe(0,0,[[y+h-.4,ri-.4],[y+h+2.2,ri-.4]],0x2f6b58,48,K.dancheong)}G.lathe(0,0,[[34.6,1.6],[35.6,1.5],[36.4,.8],[37.4,1.2],[38,0]],GOLD,14)},38]
M['성 바울 성당 유적']=[22.19751,113.54093,155,14,G=>{const c=0xc9b896,rows=[[0,9,23.6,3,.9],[9,7.4,23,3,.55],[16.4,6,14.4,3,.4]];for(let i=0;i<18;i++)G.box(0,-i*.28-4,3+i*.75,26,4,.75,0xb9b0a0);for(const [y,h,w,n,o] of rows){G.arcade(w,n,y,h,2.7,{open:.3*(y?1:1.15),spring:y?.42:.55,top:y?.7:.72,c,map:(s,Y,d)=>[s-w/2,Y,d-1.3]});for(let i=0;i<=n*2+1;i++){const u=(i/(n*2+1)-.5)*(w-1.6);if(abs(((u+w/2)/(w/n))%1-.5)<.17)continue;G.column(u,1.9,y+.6,h-1.4,.36,shade(c,1.07))}G.box(0,y+h-.7,.1,w+1,.8,3.7,shade(c,1.08));G.box(0,y,.1,w+.6,.5,3.4,shade(c,1.02))}for(const s of [1,-1]){for(let i=0;i<6;i++)G.box(s*(7.6+i*.7),16.4,0,.7,5.4-i*.95,2.2,c);G.lathe(s*10.8,0,[[16.4,.7],[18.6,.4],[20.4,0]],c,4)}G.box(0,22.4,0,9,1.2,2.6,c);G.gable(0,23.6,0,10,3.4,2.6,c);G.box(0,26.6,0,.3,2,.3,c);G.box(0,27.6,0,1.2,.3,.3,c)},29]
M['이쓰쿠시마 신사']=[34.29733,132.31823,150,16,G=>{},0]
M['이쓰쿠시마 신사'].draw=(d,out,ground,at)=>{const [x,z]=at(34.29733,132.31823),G=kit(out,ground,x,z,148,(d.lev??1)-1.2);G.torii(11,16.6,0xb84a30,0x4a3f36,.85);for(const s of [1,-1])for(const v of [-4.6,4.6]){G.lathe(s*5.5,v,[[-1,.5],[8.2,.42]],0xb84a30,8);G.box(s*5.5,6.6,0,.4,.6,11,0xb84a30);G.box(s*5.5,3,0,.4,.5,11,0xb84a30)}}
M['금각사']=[35.03937,135.72922,180,14,G=>G.keep(11.6,8.6,12.6,3,{stone:.045,wall:0xd9a92c,roof:0x6b5844,gold:true}),13]
M['나고야성']=[35.18559,136.89908,180,50,G=>G.keep(33,37,55,5,{gold:true,roof:0x5f8f7c}),55]
M['히로시마성']=[34.40271,132.45918,180,22,G=>G.keep(23,18,39,5,{wall:0x6a5a48,roof:0x4f5558}),39]
M['가마쿠라 대불']=[35.31677,139.53572,200,46,G=>{const c=0x5d8576;for(const [y,w,d,h] of [[-1,14.6,12.6,1.6],[.6,13.6,11.6,1.35],[1.85,14,12,.25]])G.box(0,y,0,w,h,d,0x9a948a,K.stone);if(G.statue('kamakura',0,2.1,-.4))return;G.lathe(0,0,[[1.9,5],[3,5.4],[4.2,4.7],[5,3]],c,24,0,1.05,.8);for(const s of [1,-1]){G.tube([s*3.8,3.5,.4],[-s*.8,3.1,3.4],1.25,c,10,.8);G.tube([s*2.6,8.6,0],[s*3.3,5.6,.9],1,c,10,.85);G.tube([s*3.3,5.6,.9],[s*.5,4.6,3],.85,c,10,.6)}G.lathe(0,0,[[4,3.2],[6,2.7],[7.6,2.9],[8.8,2.6],[9.5,1.2],[10,.95],[10.4,.95]],c,24,0,1,.72);G.ball(0,11.6,.25,1.3,c,18,1.2);G.ball(0,12.7,-.05,1.12,shade(c,.8),14,.72);G.ball(0,13.3,-.1,.6,shade(c,.8),10);for(const s of [1,-1])G.box(s*1.32,10.7,.1,.25,1.7,.5,c)},13.4]
M['첨성대']=[35.83467,129.21903,200,6,G=>{const c=0xc3b493;G.box(0,-.5,0,5.7,.9,5.7,c,K.stone);for(let i=0;i<27;i++){const y=.4+i*.3,r=t=>2.6-1.15*pow(t,.8)+.18*sin(t*PI)+.0,a=r(i/27),n=26;G.lathe(0,0,[[y,a],[y+.27,r((i+.9)/27)],[y+.27,r((i+.9)/27)-.06],[y+.3,r((i+1)/27)-.06]],(j,k)=>shade(c,.9+.16*abs(sin(i*7.1+k*3.7))),n)}G.box(0,4.3,1.75,.95,.95,.5,0x2a2622);for(const [y,a] of [[8.5,0],[8.85,1]])for(const s of [1,-1])a?G.box(0,y,s*1.25,3,.35,.35,c):G.box(s*1.25,y,0,.35,.35,3,c)},9.2]
M['머라이언 파크']=[1.28680,103.85450,80,5,G=>{const c=0xe6e2d8;if(G.statue('merlion',0,-.2,0)){for(const [r,o] of [[.2,0],[.13,.12],[.13,-.12]]){const w=[];for(let i=0;i<=16;i++){const t=i/16;w.push([o*(1+t*2),6.55+1.6*t-9.8*t*t,2.2+t*9.5])}G.chain(w,r,0xe9f3f8,6)}return}G.lathe(0,0,[[-1.5,3.4],[.4,3.2],[1.2,2.6]],0x9fb0b8,16);for(let i=0;i<12;i++){const t=i/12,e=(i+1)/12,p=t=>[0,1+t*4.6,-1.1*sin(t*PI)*.9],r=t=>1.5-.55*t;G.tube(p(t),p(e),r(t),c,14,r(e))}G.tube([0,1.2,-1],[0,2.6,-2.6],.8,c,8,.3);for(const s of [1,-1])G.tri([0,2.4,-2.4],[s*1.7,4,-3],[0,3.2,-2.7],c);G.lathe(0,0,[[4.6,1],[5.6,1.7],[6.8,1.9],[8,1.5],[8.5,0]],i=>shade(c,i%2?.9:1),14);G.ball(0,6.9,1,1.15,c,12);G.ball(0,6.5,1.9,.55,c,10);for(const s of [1,-1])G.ball(s*1,8,.5,.35,c,8);const w=[];for(let i=0;i<=12;i++){const t=i/12;w.push([0,6.3+1.6*t-9.6*t*t,2.3+t*9])}G.chain(w,.22,0xe9f3f8,6)},8.6]
M['가든스 바이 더 베이']=[0,0,0,0,G=>{},0]
M['가든스 바이 더 베이'].draw=(d,out,ground,at)=>{const [cx,cz]=at(1.28197,103.86393);[[0,0,50],[24,10,42],[-22,14,42],[12,-24,37],[-14,-22,37],[36,-14,30],[-36,-8,30],[4,32,30],[30,34,25],[-30,36,25],[-46,18,25],[48,20,25]].forEach(([x,z,h],i)=>{const G=kit(out,ground,cx+x,cz+z,i*30),R=h*.38,c=0x7a4a78;G.lathe(0,0,[[0,h*.075],[h*.1,h*.055],[h*.7,h*.045]],(j,k)=>(k+j)%3?0x4f7d3a:0x7a9a48,16);const n=26;for(let j=0;j<n;j++){const a=j/n*TAU,p=t=>{const r=h*.05+(R-h*.05)*pow(t,1.7);return [cos(a)*r,h*(.12+.86*pow(t,.62)),sin(a)*r]};for(let k=0;k<7;k++)G.tube(p(k/7),p((k+1)/7),.2,c,3);if(j%2){const b=(j+1)/n*TAU,e=p(1);G.tube(p(.8),[cos(b)*e[0]/cos(a||.001)*1,e[1],0].map((v,q)=>q===0?cos(b)*R:q===2?sin(b)*R:v),.14,c,3)}}for(const [f,y] of [[1,.98],[.72,.9],[.46,.8]])for(let j=0;j<n;j++){const a=j/n*TAU,b=(j+1)/n*TAU;G.tube([cos(a)*R*f,h*y,sin(a)*R*f],[cos(b)*R*f,h*y,sin(b)*R*f],.18,c,3)}G.lathe(0,0,[[h*.955,0],[h*.955,R*.42],[h*.97,R*.42],[h*.97,0]],0xb9c2bf,18)});const G=kit(out,ground,cx,cz,20);const o=[];for(let i=0;i<=16;i++){const a=i/16*PI*1.1;o.push([cos(a)*26,22,sin(a)*24-4])}for(let i=0;i<16;i++){const a=o[i],b=o[i+1];G.tube(a,b,1.1,0xd8b13a,4)}}
M['클라우드 게이트']=[41.88266,-87.62330,90,14,G=>{const n=36,m=14;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const f=(i,j)=>{const a=i/n*TAU,t=j/m*PI,r=sin(t),u=cos(a)*r*10,v=sin(a)*r*6.4;let y=5.2-cos(t)*4.8;const o=max(0,1-hypot(u/6.4,v/9));if(y<5.4)y+=o*4.4*(1-y/5.4);return [u,max(.05,y),v]},q=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)],a=(i+.5)/n*TAU,t=(j+.5)/m*PI;G.q(...q,0xc3d0da,K.metal===undefined?0:K.glass,[cos(a)*sin(t),-cos(t),sin(a)*sin(t)*1.5])}},10]
M['루체른 카펠교']=null
M['스핑크스']=[29.97527,31.13765,90,34,G=>{if(G.statue('sphinx',0,-.5,0))return;const c=0xd2b07a,s=(n)=>shade(c,n);G.box(0,-1,-14,17,9,44,s(.95),K.stone,.86);G.ball(0,8,-12,8,c,16,.62,1,2.5);G.ball(0,6,-33,8,c,14,.8,1,.8);for(const x of [1,-1]){G.box(x*6,-1,20,4.4,4.6,34,s(1.04),K.stone,.94);G.tube([x*8,3,-33],[x*9,1,-18],3,c,8)}G.box(0,3,3,11,8,9,c,K.stone,.72);for(let i=0;i<6;i++)G.lathe(0,3.4,[[11+i*1.35,4.6-abs(i-2.4)*.35],[12.2+i*1.35,4.5-abs(i-1.8)*.35]],s(i%2?.86:1),18,0,1,.8);G.ball(0,19,3.4,3.7,s(.97),14,.5);G.ball(0,14.8,5.2,3,c,14,1.25,.95,.9);G.box(0,14,7.9,.9,1.6,.7,s(.85));for(const x of [1,-1])G.box(x*1.15,15.8,7.7,.9,.45,.4,s(.45));G.box(0,12.9,7.7,1.7,.35,.4,s(.5))},20]
M['기자 대피라미드']=[29.97917,31.13427,0,120,G=>{const c=0xd8b67e;for(let i=0;i<70;i++){const y=i*1.98,w=230.3*(1-i/70);G.box(0,y-(i?0:40),0,w,1.98+(i?0:40),w,shade(c,.93+.12*abs(sin(i*2.3))),K.stone)}G.box(0,16,109,6,7,8,0x6d573a)},139]
M['치첸이트사']=[20.68299,-88.56865,16,32,G=>{const c=0xcfc3a4;for(let i=0;i<9;i++)G.box(0,i*2.67,0,55.3-i*4.1,2.67,55.3-i*4.1,shade(c,i%2?.95:1.02),K.stone,.965);for(let k=0;k<4;k++)for(let i=0;i<45;i++){const y=i*.533,v=28.4+3.4-i*.44,w=9;const r=[[0,1],[0,-1],[1,0],[-1,0]][k];r[1]?G.box(0,y,r[1]*v,w,.533,.9,shade(c,1.06)):G.box(r[0]*v,y,0,.9,.533,w,shade(c,1.06))}G.box(0,24,0,13.4,5.4,16,c,K.stone);G.box(0,29.4,0,14.2,.7,16.8,shade(c,1.05));for(const x of [-2.2,2.2])G.column(x,8.2,24,5.2,.5,c);G.box(0,24,8.05,5.8,4.4,.2,0x3a3226)},30]
M['타지마할']=[27.17501,78.04216,180,75,G=>{const c=0xf0ebe0,s=(f)=>shade(c,f);G.box(0,-2,0,95,8.7,95,c,K.stone);for(const a of [1,-1])for(const b of [1,-1]){G.lathe(a*45,b*45,[[6.7,3],[18,2.6],[18.2,3.5],[19,3.5],[19,2.5],[29,2.2],[29.2,3.1],[30,3.1],[30,2.1],[40,1.9],[40.2,2.8],[41,2.8]],c,16);for(let i=0;i<8;i++){const t=i/8*TAU;G.box(a*45+cos(t)*1.7,41,b*45+sin(t)*1.7,.35,2.4,.35,c)}G.lathe(a*45,b*45,[[43.4,2.4],[44.6,2.3],[46,1.4],[47.4,0]],c,14)}
 const W=57,y=6.7,oct=[];for(let k=0;k<4;k++){const r=(u,Y,v)=>k===0?[u,Y,v]:k===1?[v,Y,-u]:k===2?[-u,Y,-v]:[-v,Y,u];const map=(o,y0=0)=>(s,Y,d)=>r(s+o,Y,W/2-3+d)
  G.arcade(19,1,y,25.6,5,{open:.66,spring:.62,top:.86,c,k:K.plaster,map:(s,Y,d)=>r(s-9.5,Y,W/2-3.4+d)});G.q(r(-6.4,y,W/2-3),r(6.4,y,W/2-3),r(6.4,y+22,W/2-3),r(-6.4,y+22,W/2-3),s(.86),K.lattice,r(0,0,1));for(const o of [-15.2,15.2])for(const l of [0,1])G.arcade(11.4,1,y+l*11,11,3,{open:.56,spring:.55,top:.84,c,k:K.plaster,map:(a,Y,d)=>r(a+o-5.7,Y,W/2-3+d)});for(const o of [-15.2,15.2])G.q(r(o-4,y,W/2-2.6),r(o+4,y,W/2-2.6),r(o+4,y+21,W/2-2.6),r(o-4,y+21,W/2-2.6),s(.84),K.lattice,r(0,0,1));
  const a=r(20.9,0,W/2),b=r(W/2,0,20.9);G.q([a[0],y,a[2]],[b[0],y,b[2]],[b[0],y+22,b[2]],[a[0],y+22,a[2]],c,K.plaster,r(1,0,1));for(const o of [-9.5,9.5]){const p=r(o,0,W/2+1.7);G.lathe(p[0],p[2],[[y,.5],[y+28,.45],[y+28.4,.9],[y+30,0]],c,8)}const t=r(13.5,0,13.5);for(let i=0;i<8;i++){const e=i/8*TAU;G.box(t[0]+cos(e)*3.3,y+22,t[2]+sin(e)*3.3,.7,5,.7,c)}G.lathe(t[0],t[2],[[y+27,4.7],[y+27.6,4.5],[y+28,4],[y+30,4.1],[y+32.4,2.6],[y+34.4,.5],[y+36,0]],c,18)}
 G.box(0,y,0,50,22,50,c,K.plaster);G.lathe(0,0,[[y+22,9.6],[y+32,9.4],[y+32.4,9.9],[y+34,10.6],[y+38,11.4],[y+43,10.8],[y+48,8],[y+52.6,3.8],[y+55.6,1],[y+57,.9],[y+58,.3]],c,36);G.lathe(0,0,[[y+58,.35],[y+60,.7],[y+61.4,.3],[y+66,0]],GOLD,10)},73]
M['런던 아이']=[51.50332,-.11953,68,16,G=>G.wheel(70,60,32,{cabin:0xdfe6ea,leg:0,rim:.55}),135]
M['런던 아이'].extra=G=>{for(const u of [-26,26])G.tube([u,0,-26],[0,70,-3],1.6,WHITE,8,1.2);for(const u of [-10,10])G.tube([u,0,-60],[0,70,-3],.18,0x9aa0a4,4)}
M['코스모월드']=[35.45545,139.63675,40,12,G=>{G.wheel(62,50,60,{cabin:[0xc8392c,0x2f7fb8,0xe9b52f,0x4f9b5a,0xe07a35,0x7a4a8f],leg:2,rim:.45});G.box(0,57,4,16,8,.6,DARK)},112]
M['우메다 헵파이브']=[34.70406,135.50031,200,0,G=>{},0]
M['우메다 헵파이브'].draw=(d,out,ground,at,top)=>{const [x,z]=at(34.70406,135.50031),G=kit(out,ground,x,z,200,ground(x,z)-1);G.wheel(68,34,40,{c:0xb8322a,cabin:0xc8392c,leg:2,rim:.4,lift:34})}
M['동방명주']=[31.23969,121.49976,0,45,G=>{const p=0xb9506a,c=0xc9ccd0;for(let i=0;i<3;i++){const a=i/3*TAU+.5;G.lathe(cos(a)*7,sin(a)*7,[[0,4.5],[285,4]],c,14);G.tube([cos(a)*38,0,sin(a)*38],[cos(a)*8,88,sin(a)*8],3.4,c,10)}G.ball(0,93,0,25,p,28,1,1,1,K.curtain);for(let i=0;i<5;i++)G.ball(0,140+i*24,0,6,p,12);G.ball(0,272,0,22.5,p,28,1,1,1,K.curtain);G.lathe(0,0,[[290,5],[334,4]],c,14);G.ball(0,342,0,8,p,16);G.lathe(0,0,[[350,3],[400,1.6],[440,.8],[468,0]],c,8);for(const [y,r] of [[93,25.6],[272,23]])G.lathe(0,0,[[y-1.4,r],[y+1.4,r]],0xe4e2de,36)},468]
M['CN 타워']=[43.64257,-79.38706,0,40,G=>{const c=0xc3beb3;for(let i=0;i<3;i++){const a=i/3*TAU,h=335,n=10;for(let j=0;j<n;j++){const r=t=>6+27*pow(1-t,2.2),t=j/n,e=(j+1)/n;G.tube([cos(a)*r(t)*.6,t*h,sin(a)*r(t)*.6],[cos(a)*r(e)*.6,e*h,sin(a)*r(e)*.6],r(t)*.36+2.4,c,6,r(e)*.36+2.4)}}G.lathe(0,0,[[0,9],[338,7]],c,12);G.lathe(0,0,[[330,7],[337,17],[342,22],[346,22.6],[351,21],[352,18],[358,17],[364,12],[366,6]],(j)=>[c,c,0x3d4a54,0xe0dcd2,0x3d4a54,c,0x3d4a54,c][j],40);G.lathe(0,0,[[366,6],[446,4.4],[447,8],[452,8],[455,4],[457,3.4],[500,2],[530,1],[553,0]],c,16)},553]
M['KL 타워']=[3.15283,101.70380,0,34,G=>{const c=0xd8d3c6;G.lathe(0,0,[[0,16],[10,12],[30,8],[270,6.4],[276,9],[284,16],[290,20],[296,22],[300,22],[306,21],[312,18],[316,18],[322,14],[330,9],[335,5]],(j)=>j>4&&j%2?0x46545e:c,32);G.lathe(0,0,[[335,3],[380,1.6],[421,0]],0xb8402c,8)},421]
M['마카오 타워']=[22.17975,113.53667,0,30,G=>{const c=0xd9d5ca;G.lathe(0,0,[[0,11],[12,8.6],[206,6],[212,12],[219,18],[223,18.6],[227,18],[232,17],[238,13],[242,6]],(j)=>j===4||j===6?0x3d4a54:c,32);G.lathe(0,0,[[242,3.4],[290,1.8],[338,0]],c,8)},338]
M['알렉산더 광장 TV타워']=[52.52081,13.40942,0,24,G=>{const c=0xd2cfc6;G.lathe(0,0,[[0,16],[10,11],[30,8],[190,5]],c,24);G.ball(0,214,0,16,0xb9c2c7,28,1,1,1,K.curtain);G.lathe(0,0,[[229,4.4],[250,3.6]],c,12);for(let i=0;i<8;i++)G.lathe(0,0,[[250+i*14.6,2.6-i*.28],[264.6+i*14.6,2.4-i*.28]],i%2?WHITE:0xb8402c,8)},368]
M['부르즈 알 아랍']=[25.14122,55.18525,130,70,G=>{const n=22,H=280,c=0xe9e9e4,b=0x4f7f9a;const w=t=>45*sqrt(max(0,1-pow(t,1.5)))*.98+1,bulge=t=>42*pow(max(0,1-t),.62)*(1-.25*t)+3;
 for(let i=0;i<n;i++){const t=i/n,e=(i+1)/n,y=12+t*H,Y=12+e*H;for(let j=0;j<10;j++){const f=(k,t)=>{const a=(k/10*2-1);return [a*w(t),0,-18+bulge(t)*(1-pow(abs(a),2.2)*.72)]},A=f(j,t),B=f(j+1,t),C=f(j+1,e),D=f(j,e);A[1]=B[1]=y;C[1]=D[1]=Y;G.q(A,B,C,D,j===0||j===9||i%6===5?0xd5d6d0:c,0,[(j-4.5)*.1,.1,1])}
  for(const s of [1,-1]){const a=[s*w(t),y,-18+bulge(t)*.28],d=[s*w(e),Y,-18+bulge(e)*.28];G.q(a,[0,y,-46*(1-t*.55)],[0,Y,-46*(1-e*.55)],d,b,K.curtain,[s,0,-.6]);G.tube(a,d,1.5,c,6)}}
 G.tube([0,0,-47],[0,300,-20],3,c,8,1.2);G.lathe(0,-20,[[296,1.2],[321,0]],c,8);for(const s of [1,-1]){G.tube([s*48,8,-14],[0,150,-38],1.5,c,6);G.tube([s*44,110,-14],[0,232,-28],1.3,c,6)}G.box(0,0,-14,118,12,66,0xd9d2c2,K.stone);G.box(0,198,6,54,5,20,c);G.lathe(0,24,[[211,3],[212,12],[213,12],[213,0]],0x4d7a63,28);G.tube([0,196,10],[0,211,24],2.4,c,8)},321]
M['잔세스칸스']=[0,0,0,0,G=>{},0]
M['잔세스칸스'].draw=(d,out,ground,at)=>{[[52.47455,4.81625],[52.4756,4.8156],[52.4766,4.8150],[52.4735,4.8171],[52.4746,4.8187]].forEach(([a,b],i)=>{const [x,z]=at(a,b),G=kit(out,ground,x,z,225+i*4);const c=[0x3f5a48,0x5a4632,0x4a5a50,0x6a4a36,0x3f5a48][i];G.box(0,-1,0,13,6,13,c,K.siding);G.lathe(0,0,[[5,7],[14,4.6]],c,8,K.siding);G.lathe(0,0,[[7.5,8.6],[7.9,8.6]],0xb9b0a0,16);G.lathe(0,0,[[14,3.6],[17.4,3.4],[20,0]],0x5b4a36,8);G.tube([0,16,0],[0,16.4,5],.4,0x3a3026,6);for(let k=0;k<4;k++){const t=k*PI/2+.5+i*.2,e=[cos(t),sin(t)],n=[-sin(t),cos(t)],p=(r,o)=>[e[0]*r+n[0]*o,16.4+e[1]*r+n[1]*o,5];G.tube(p(0,0),p(12,0),.2,0x4a3a2a);G.q(p(2,0),p(11.6,0),p(11.6,1.9),p(2,1.7),0xe6ddc8,K.bars,[0,0,1]);G.q(p(2,0),p(11.6,0),p(11.6,1.9),p(2,1.7),0xd0c6b0,K.bars,[0,0,-1])}for(const [u,v] of [[4,6.55],[-4,6.55]]){G.box(u,1.4,v,1,1.3,.1,0xe9e4d6)}})}
M['용다리']=[16.06108,108.2272,0,0,G=>{},0]
M['용다리'].draw=(d,out,ground,at)=>{const [x,z]=at(16.06108,108.2272),G=kit(out,ground,x,z,2,(d.lev??1)-1),c=0xd9a43a,y=u=>16+17*abs(cos((u+20)/62*PI/1.24))+(u<-215?(-215-u)*.45:0),o=[];for(let i=0;i<=90;i++){const u=250-i*5.4;o.push([u,y(u),0])}for(const v of [-1.3,0,1.3])G.chain(o.map(p=>[p[0],p[1]+(v?0:1.3),v]),1.05,c,7);o.forEach((p,i)=>{if(i%2&&i<84)G.tri([p[0]-1.2,p[1]+2,0],[p[0]+1.8,p[1]+2,0],[p[0]+2,p[1]+4.6,0],shade(c,.85));if(i%3===0&&p[1]>18)for(const v of [-3,3])G.tube([p[0],15,v],[p[0],p[1],0],.18,WHITE,3)});const h=o.at(-1);G.ball(h[0]-3,h[1]+1,0,4.2,c,14,.8,1.5);G.box(h[0]-10,h[1]-1.6,0,9,2,4.6,c,0,.7);G.box(h[0]-9,h[1]+1,0,8,2,4.4,c,0,.8);for(const v of [-2,2]){G.ball(h[0]-5,h[1]+3.6,v,1,0xe9e4d6,8);G.tube([h[0]-1,h[1]+4,v],[h[0]+6,h[1]+8,v*1.8],.5,shade(c,.8),5,.1)}}
M['중정기념당']=[25.03464,121.52182,299,66,G=>{const c=0xf0ece2,b=0x2f5d92;for(const [y,w,h] of [[-3,112,6.5],[3.5,86,4],[7.5,62,4.5]]){G.box(0,y,0,w,h,w,shade(c,.96),K.stone,.985);for(const s of [1,-1]){G.box(0,y+h,s*(w/2-1),w-2,1.1,.6,c);G.box(s*(w/2-1),y+h,0,.6,1.1,w-2,c)}}
 for(let i=0;i<22;i++)G.box(0,-1,56+22-i*2.4,20,1+i*.6,2.4,shade(c,i%2?.9:.98));for(const s of [1,-1])G.box(s*10.6,-1,52,1.2,9,52,c,K.stone)
 G.box(0,12,0,40,25,40,c,K.stone);G.box(0,35,0,42,2.4,42,shade(c,.93));for(const s of [1,-1])for(const u of [-17,17]){G.box(u,12,s*20,4,24,1.6,shade(c,.97));G.box(s*20,12,u,1.6,24,4,shade(c,.97))}
 G.arcade(15,1,12,22,1.6,{open:.8,spring:.72,top:.94,c:shade(c,.9),k:K.stone,map:(s,Y,d)=>[s-7.5,Y,20.1+d]});G.q([-5.8,12,20.3],[5.8,12,20.3],[5.8,30,20.3],[-5.8,30,20.3],0x4a3a2c,0,[0,0,1])
 for(const s of [1,-1])for(const r of [-10,10]){G.q([s*20.2,18,r+2],[s*20.2,18,r-2],[s*20.2,30,r-2],[s*20.2,30,r+2],0x5f6d72,K.lattice,[s,0,0])}
 G.lathe(0,0,[[37.2,29],[36.6,29.4],[37.6,29],[42,22.5],[45,19]],b,8,K.pantile,1,1,PI/8,TAU+PI/8);G.lathe(0,0,[[45,18],[48.6,18]],c,8,0,1,1,PI/8,TAU+PI/8);G.lathe(0,0,[[48,24.5],[49.4,23.6],[53,17],[59,9],[65,2.4],[66,1.6]],b,8,K.pantile,1,1,PI/8,TAU+PI/8);G.ball(0,68,0,1.9,GOLD,12,1.3)
 for(let i=0;i<8;i++){const t=i/8*TAU+PI/8;G.chain([[cos(t)*24.5,48.8,sin(t)*24.5],[cos(t)*17,53.3,sin(t)*17],[cos(t)*9,59.3,sin(t)*9],[cos(t)*2.4,65.2,sin(t)*2.4]],.45,shade(b,.8),4)}},70]
M['바이욘 사원']=[13.44122,103.85891,90,66,G=>{const c=0x9c9482,t=(k)=>shade(c,k),face=(p,y,r,a)=>{const m=(u,Y,v)=>[p[0]+cos(a)*v-sin(a)*u,Y,p[1]+sin(a)*v+cos(a)*u],n=[cos(a),0,sin(a)],Q=(u,Y,w,h,d,col)=>{const z=r+d,q=[m(u-w/2,Y,z),m(u+w/2,Y,z),m(u+w/2*.8,Y+h,z-d*.2),m(u-w/2*.8,Y+h,z-d*.2)],b=[m(u-w/2,Y,0),m(u+w/2,Y,0),m(u+w/2*.8,Y+h,0),m(u-w/2*.8,Y+h,0)];G.q(...q,col,0,n);G.q(b[0],q[0],q[3],b[3],shade(col,.85),0,[-n[2],0,n[0]].map(x=>-x));G.q(q[1],b[1],b[2],q[2],shade(col,.85),0,[-n[2],0,n[0]]);G.q(q[3],q[2],b[2],b[3],shade(col,1.05),0,[0,1,0]);G.q(q[0],q[1],b[1],b[0],shade(col,.6),0,[0,-1,0])}
   const s=r*1.5;Q(0,y,s*.95,s*1.25,.15*r,t(1.02));Q(0,y+s*.12,s*.62,s*.09,.33*r,t(.86));Q(0,y+s*.22,s*.56,s*.07,.31*r,t(.96));Q(0,y+s*.38,s*.24,s*.34,.42*r,t(1.08));for(const e of [1,-1]){Q(e*s*.25,y+s*.66,s*.27,s*.09,.27*r,t(.8));Q(e*s*.25,y+s*.8,s*.34,s*.06,.32*r,t(1.05));Q(e*s*.54,y+s*.35,s*.12,s*.6,.02*r,t(.9))}Q(0,y+s*1.0,s*1.02,s*.12,.24*r,t(.92))}
  const tower=(u,v,y,r,k)=>{G.lathe(u,v,[[0,r*1.25],[y*.7,r*1.2],[y,r]],t(.93),12,K.stone);G.lathe(u,v,[[y,r*.98],[y+r*1.9,r*.92],[y+r*2,r*1.12],[y+r*2.3,r*1.05],[y+r*2.35,r*.86],[y+r*2.7,r*.8],[y+r*2.75,r*.6],[y+r*3.1,r*.5],[y+r*3.4,.1]],t(k),12,K.stone);for(let i=0;i<4;i++)face([u,v],y+.1,r*.9,i*PI/2)}
  G.box(0,-2,0,112,3,120,t(.9),K.stone,.99);for(const [w,d,y,h] of [[112,120,1,5.5],[66,74,1,10]]){for(const s of [1,-1]){G.box(0,y,s*(d/2-2),w,h,3.6,t(.95),K.stone,.97);G.box(s*(w/2-2),y,0,3.6,h,d-6,t(.95),K.stone,.97);const n=round(w/5);for(let i=0;i<n;i++)if(abs(i-n/2+.5)>1.6)G.column((i+.5)/n*w-w/2,s*(d/2+1.4),y-1,h*.8,.34,t(1.02));const e=round(d/5);for(let i=0;i<e;i++)if(abs(i-e/2+.5)>1.6)G.column(s*(w/2+1.4),(i+.5)/e*d-d/2,y-1,h*.8,.34,t(1.02))}}
  G.box(0,1,0,50,11,56,t(.92),K.stone,.93)
  for(const [u,v,y,r] of [[0,0,24,6.4],[-13,-13,16,3.3],[13,-13,16.5,3.3],[-13,13,16,3.4],[13,13,16.5,3.3],[0,20,16,3.6],[0,-20,16,3.6],[20,0,16,3.5],[-20,0,16,3.5],[-31,35,9,3],[31,35,9,3],[-31,-35,9,3],[31,-35,9,3],[0,35,10,3.4],[0,-35,10,3.4],[31,0,10,3.2],[-31,0,10,3.2],[-22,24,12,2.8],[22,24,12,2.8],[-22,-24,12,2.8],[22,-24,12,2.8],[9,27,13,2.7],[-9,27,13,2.7],[-54,58,4.5,2.4],[54,58,4.5,2.4],[0,58,5.5,3]])tower(u,v,y,r,.94+((u*7+v*3)%5)*.015)
 },45]
M['성산일출봉']=null
M['라스베이거스']=null
Object.assign(M,I,L)
export const names=Object.keys(M).filter(k=>M[k])
export function landmark(d,ground,out){
 const e=M[d.name];if(!e)return null
 const mx=111320*cos(d.lat*PI/180),at=(la,lo)=>[(lo-d.lng)*mx,-(la-d.lat)*111320]
 const probe=[];if(e.draw){e.draw(d,out,ground,at);const hero=d.hero;return {soft:true,skip:e[3]?(x,z)=>{const [a,b]=at(e[0],e[1]);return hypot(x-a,z-b)<e[3]}:d.name==='가든스 바이 더 베이'?(x,z,h,b)=>h>20&&b&&b.area<1300&&hypot(x-at(1.28197,103.86393)[0],z-at(1.28197,103.86393)[1])<110:null}}
 const [X,Z]=e.xz||at(e[0],e[1]),G=kit(out,ground,X,Z,e[2]);e[4](G);e.extra?.(G)
 for(const [x,z,b,f] of e.parts||[])f(kit(out,ground,x,z,b))
 // 직사각형으로 비우는 구역: 모형과 같은 방향의 [폭, 길이]
 if(Array.isArray(e[3])){const t=e[2]*PI/180,W=e[3][0]/2,D=e[3][1]/2;return {soft:!e[5],X,Z,height:e[5],top:ground(X,Z)+e[5],skip:(x,z)=>abs((x-X)*cos(t)+(z-Z)*sin(t)-(e[3][2]||0))<W&&abs((x-X)*sin(t)-(z-Z)*cos(t)-(e[3][3]||0))<D}}
 return {soft:!e[5]||e[6],X,Z,height:e[5],top:ground(X,Z)+e[5],skip:e[3]?(x,z,h)=>hypot(x-X,z-Z)<e[3]:null}
}
