// 성당, 궁전, 돔 건축의 전용 모형. 창살·장미창·기둥·첨탑까지 형상으로 만든다.
// 치수와 배치는 지도 윤곽과 알려진 높이를 따르고, 창 개수와 장식 문양은 단순화했다.
import {K} from './arch.js'
const {sin,cos,PI,hypot,max,min,abs,round,sqrt,floor}=Math,TAU=PI*2
export const sh=(c,f)=>[16,8,0].reduce((s,b)=>s|max(0,min(255,round((c>>b&255)*f)))<<b,0)
export // 비탈에서도 뜨지 않게 땅속으로 내리는 깊이
const DEEP=14
export const GL=0x2c3a48,GL2=0x3b4b5c,GOLD=0xc9993a,LEAD=0x6a7076,COPPER=0x6f9a86,LIME=0xd6c9ac,WHITE=0xe9e4d8,SLATE=0x4d555e,TILE=0xa9583c

// 회전한 국소 좌표. 벽면은 언제나 +v를 바라보게 그린다
export function sub(G,u0,v0,deg,y0=0){
 const a=deg*PI/180,c=cos(a),s=sin(a),m=p=>[u0+p[0]*c+p[2]*s,p[1]+y0,v0-p[0]*s+p[2]*c],r=n=>n&&[n[0]*c+n[2]*s,n[1],-n[0]*s+n[2]*c]
 const S={q:(a,b,d,e,col,k=0,n)=>G.q(m(a),m(b),m(d),m(e),col,k,r(n)),tri:(a,b,d,col,k=0,n)=>G.tri(m(a),m(b),m(d),col,k,r(n)),
  tube:(a,b,...z)=>G.tube(m(a),m(b),...z),lathe:(u,v,l,...z)=>{const p=m([u,0,v]);G.lathe(p[0],p[2],l.map(([y,q])=>[y+y0,q]),...z)},
  statue:(k,u,y,v,s,yaw=0,t)=>{const p=m([u,y,v]);return G.statue(k,p[0],p[1],p[2],s,yaw-deg,t)},m}
 S.box=(u,y,v,w,h,d,col,k=0,top=1)=>{const a=u-w/2,b=u+w/2,e=v-d/2,f=v+d/2,Y=y+h,A=w*(1-top)/2,B=d*(1-top)/2,q=S.q
  q([a,y,f],[b,y,f],[b-A,Y,f-B],[a+A,Y,f-B],col,k,[0,0,1]);q([b,y,f],[b,y,e],[b-A,Y,e+B],[b-A,Y,f-B],col,k,[1,0,0]);q([a,y,e],[a,y,f],[a+A,Y,f-B],[a+A,Y,e+B],col,k,[-1,0,0]);q([b,y,e],[a,y,e],[a+A,Y,e+B],[b-A,Y,e+B],col,k,[0,0,-1])
  if(top>.05)q([a+A,Y,f-B],[b-A,Y,f-B],[b-A,Y,e+B],[a+A,Y,e+B],col,0,[0,1,0])}
 S.panel=(a,b,y,Y,v,col,k=0)=>S.q([a,y,v],[b,y,v],[b,Y,v],[a,Y,v],col,k,[0,0,1])
 return S
}
// 아치 윤곽선: 왼쪽 아래 → 꼭대기 → 오른쪽 아래
export function arc(u,y,w,h,kind='point',n=5){
 const p=[[u-w/2,y]],hw=w/2
 if(kind==='flat')return [[u-hw,y],[u-hw,y+h],[u+hw,y+h],[u+hw,y]]
 if(kind==='round'){const Y=y+h-hw;for(let i=0;i<=n*2;i++){const t=PI-PI*i/(n*2);p.push([u+cos(t)*hw,Y+sin(t)*hw])}}
 else if(kind==='horse'){const Y=y+h-hw*1.05;for(let i=0;i<=n*2;i++){const t=PI*1.16-PI*1.32*i/(n*2);p.push([u+cos(t)*hw*1.02,Y+sin(t)*hw*1.02])}}
 else if(kind==='ogee'){const H=hw*1.7,Y=y+h-H;for(let i=0;i<=n;i++){const t=i/n;p.push([u-hw*(1-t*t*.55-.45*t),Y+H*(t<.6?t*1.15:.69+(t-.6)*.775)])}for(let i=n-1;i>=0;i--){const t=i/n;p.push([u+hw*(1-t*t*.55-.45*t),Y+H*(t<.6?t*1.15:.69+(t-.6)*.775)])}}
 else{const Y=y+h-w*.866;for(let i=0;i<=n;i++){const t=PI-PI/3*i/n;p.push([u+hw+cos(t)*w,Y+sin(t)*w])}for(let i=n-1;i>=0;i--){const t=PI/3*i/n;p.push([u-hw+cos(t)*w,Y+sin(t)*w])}}
 p.push([u+hw,y]);return p
}
const grow=(p,f)=>{const n=p.length,cx=(p[0][0]+p[n-1][0])/2,w=abs(p[n-1][0]-p[0][0])/2,Y=max(...p.map(a=>a[1])),y0=p[0][1];return p.map(([x,y],i)=>i===0?[x-f,y]:i===n-1?[x+f,y]:[cx+(x-cx)*(1+f/w),y+f*max(0,(y-(Y-w*1.75))/(w*1.75))])}
function strip(S,p,q,v,c){for(let i=0;i<p.length-1;i++)S.q([p[i][0],p[i][1],v],[p[i+1][0],p[i+1][1],v],[q[i+1][0],q[i+1][1],v],[q[i][0],q[i][1],v],c,0,[0,0,1])}
function reveal(S,p,a,b,c,sg=1){for(let i=0;i<p.length-1;i++){const dx=p[i+1][0]-p[i][0],dy=p[i+1][1]-p[i][1];S.q([p[i][0],p[i][1],a],[p[i+1][0],p[i+1][1],a],[p[i+1][0],p[i+1][1],b],[p[i][0],p[i][1],b],c,0,[-dy*sg,dx*sg,0])}}
export function fill(S,p,v,c,k=0){const n=p.length,cx=(p[0][0]+p[n-1][0])/2,y=p[0][1];for(let i=0;i<n-1;i++)S.tri([cx,y,v],[p[i][0],p[i][1],v],[p[i+1][0],p[i+1][1],v],c,k,[0,0,1])}
export function ring(S,u,y,r,R,v,c,n=16,a=0,b=TAU){for(let i=0;i<n;i++){const t=a+(b-a)*i/n,T=a+(b-a)*(i+1)/n;S.q([u+cos(t)*r,y+sin(t)*r,v],[u+cos(T)*r,y+sin(T)*r,v],[u+cos(T)*R,y+sin(T)*R,v],[u+cos(t)*R,y+sin(t)*R,v],c,0,[0,0,1])}}
// 뾰족창·둥근창: 유리, 테두리, 창살, 머리 장식
export function light(S,u,y,w,h,{kind='point',c=WHITE,m=1,f=.28,v=0,g=GL,d=.22,n=4,tr=true,bars=0,lite=false}={}){
 if(lite){n=3;tr=false}const p=arc(u,y,w,h,kind,n);fill(S,p,v+.03,g);const q=grow(p,f);strip(S,p,q,v+d,c);if(!lite){reveal(S,q,v,v+d,sh(c,.92),1);reveal(S,p,v+.03,v+d,sh(c,.72),-1)}
 const Y=y+h-(kind==='point'?w*.866:kind==='round'?w/2:0),t=min(.16,w*.07)
 for(let i=1;i<=m;i++){const x=u-w/2+w*i/(m+1);lite?S.panel(x-t/2,x+t/2,y,Y+(kind==='flat'?0:w*.12),v+.08,c):S.box(x,y,v+.07,t,Y-y+(kind==='flat'?0:w*.12),.12,c)}
 for(let i=1;i<=bars;i++)S.panel(u-w/2,u+w/2,y+(Y-y)*i/(bars+1)-.04,y+(Y-y)*i/(bars+1)+.04,v+.09,c)
 if(tr&&kind!=='flat'&&w>1.1){const r=w*.2;ring(S,u,Y+w*(kind==='point'?.34:.16),r*.72,r,v+.12,c,10);for(const s of m>0?[-1,1]:[])ring(S,u+s*w*.25,Y-w*.02,w*.16,w*.25,v+.11,c,5,0,PI)}
}
export function rose(S,u,y,r,{c=WHITE,v=0,n=12}={}){
 const T=[0x2b3a5c,0x4a2f4a,0x5c2f33,0x2f4a4a];for(let i=0;i<n*2;i++){const a=i/n*PI,b=(i+1)/n*PI;S.tri([u,y,v+.04],[u+cos(a)*r,y+sin(a)*r,v+.04],[u+cos(b)*r,y+sin(b)*r,v+.04],T[i%4],0,[0,0,1])}
 ring(S,u,y,r*.98,r*1.16,v+.5,c,28);ring(S,u,y,r*1.16,r*1.26,v+.28,sh(c,.94),28);ring(S,u,y,r*.24,r*.31,v+.2,c,14);ring(S,u,y,r*.6,r*.65,v+.18,c,24)
 for(let i=0;i<n;i++){const a=i/n*TAU,x=cos(a),z=sin(a),t=r*.022;S.q([u+x*r*.3-z*t,y+z*r*.3+x*t,v+.18],[u+x*r*.3+z*t,y+z*r*.3-x*t,v+.18],[u+x*r+z*t,y+z*r-x*t,v+.18],[u+x*r-z*t,y+z*r+x*t,v+.18],c,0,[0,0,1]);const b=a+PI/n;ring(S,u+cos(b)*r*.81,y+sin(b)*r*.81,r*.1,r*.145,v+.16,c,8)}
}
export function pinnacle(G,u,v,y,w,h,c,rich=true){
 G.box(u,y,v,w,h*.42,w,c);G.box(u,y+h*.42,v,w*1.25,h*.035,w*1.25,sh(c,1.05));G.box(u,y+h*.45,v,w*.95,h*.55,w*.95,sh(c,.97),0,.06)
 if(rich){for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])G.box(u+a*w*.42,y+h*.4,v+b*w*.42,w*(b?.7:.2),h*.12,w*(a?.7:.2),c,0,.1);for(let i=1;i<4;i++){const k=w*.48*(1-i*.23);for(const a of [1,-1])for(const b of [1,-1])G.box(u+a*k,y+h*(.47+i*.12),v+b*k,w*.16,w*.18,w*.16,c)}G.box(u,y+h*.97,v,w*.3,w*.12,w*.3,c)}
}
export function spire(G,u,v,y,r,h,c,{n=8,open=false,cross=true,crock=8}={}){
 G.lathe(u,v,[[y,r],[y+h,.12]],c,n);for(let i=0;i<n;i++){const a=i/n*TAU,x=cos(a),z=sin(a);G.tube([u+x*r,y,v+z*r],[u,y+h,v],r*.045,sh(c,1.08),4,.06)
  for(let j=1;j<crock;j++){const t=j/crock,q=r*(1-t)*1.05;G.box(u+x*q,y+h*t,v+z*q,r*.1,r*.11,r*.1,sh(c,1.05))}
  if(open)for(let j=0;j<6;j++){const t=(j+.3)/7,q=r*(1-t)*cos(PI/n)*1.012,b=a+PI/n,w=r*(1-t)*sin(PI/n)*.62,H=h/7*.62,X=cos(b),Z=sin(b);const P=(s,d,k)=>[u+X*q*k-Z*s,y+h*t+d,v+Z*q*k+X*s];G.q(P(-w,0,1),P(w,0,1),P(w*.75,H,1-H/h/(1-t)),P(-w*.75,H,1-H/h/(1-t)),0x4a4a48,0,[X,.2,Z])}}
 G.box(u,y+h-.4,v,r*.22+.2,.5,r*.22+.2,c);if(cross){G.box(u,y+h,v,.16,2.2,.16,GOLD);G.box(u,y+h+1.2,v,1,.16,.16,GOLD)}
}
export function gallery(S,a,b,y,h,n,c,{back=GL,v=0,figs=false}={}){S.panel(a,b,y,y+h,v+.03,sh(c,.5));const w=(b-a)/n;for(let i=0;i<=n;i++)S.box(a+w*i,y,v+.28,w*.16,h*.86,.5,c);for(let i=0;i<n;i++)ring(S,a+w*(i+.5),y+h*.72,w*.32,w*.5,v+.42,c,5,0,PI);S.box((a+b)/2,y+h*.86,v+.3,b-a+.3,h*.16,.7,c);S.box((a+b)/2,y-.12*h,v+.3,b-a+.3,h*.12,.7,c)
 if(figs)for(let i=0;i<n;i++){const u=a+w*(i+.5),q=h*.62;S.lathe(u,v+.32,[[y,w*.2],[y+q*.5,w*.17],[y+q*.82,w*.2],[y+q*.86,w*.07],[y+q*.9,w*.1],[y+q,w*.07],[y+q*1.02,0]],sh(c,1.04),6)}}
export const rail=(S,a,b,y,h,v,c)=>{S.panel(a,b,y,y+h,v,c,K.bars);S.box((a+b)/2,y+h,v,b-a,h*.16,.34,c);S.box((a+b)/2,y-.05,v,b-a,h*.14,.34,c);const n=max(1,round((b-a)/4));for(let i=0;i<=n;i++)S.box(a+(b-a)*i/n,y,v,.34,h*1.2,.36,c)}
// 안으로 좁아지는 현관: 겹아치, 박공, 문짝, 팀파눔
export function portal(S,u,w,h,c,{D=1.6,kind='point',gab=true,v=0,door=0x4a3020,n=4}={}){
 const O=w*1.34,H=h*1.14,o=arc(u,0,O,H,kind,6),W=O*1.16,Y=H+w*.08,z=v+D
 for(let i=1;i<o.length-2;i++)S.q([o[i][0],o[i][1],z],[o[i+1][0],o[i+1][1],z],[o[i+1][0],Y,z],[o[i][0],Y,z],c,0,[0,0,1])
 for(const s of [-1,1]){S.panel(min(u+s*O/2,u+s*W/2),max(u+s*O/2,u+s*W/2),0,Y,z,c,K.stone);S.q([u+s*W/2,0,v],[u+s*W/2,0,z],[u+s*W/2,Y,z],[u+s*W/2,Y,v],c,K.stone,[s,0,0])}
 S.q([u-W/2,Y,v],[u+W/2,Y,v],[u+W/2,Y,z],[u-W/2,Y,z],c,0,[0,1,0])
 let p=o,zz=z;for(let j=1;j<=n;j++){const q=arc(u,0,O-(O-w)*j/n,H-(H-h)*j/n,kind,6),d=z-D*.92*j/n;reveal(S,p,d,zz,sh(c,.8),-1);strip(S,q,p,d,j%2?sh(c,1.05):sh(c,.93));p=q;zz=d}
 fill(S,p,zz-.02,sh(c,.9));const Dh=h*(kind==='point'?.52:.6);S.panel(u-w/2,u+w/2,0,Dh,zz,door,K.timber);S.box(u,Dh,zz+.08,w,.24,.24,c);S.box(u,0,zz+.1,w*.07,Dh,.22,c);for(const s of [-1,1])for(const [a,b] of [[.08,.42],[.52,.92]])S.box(u+s*w*.27,Dh*a,zz+.04,w*.32,Dh*(b-a),.08,sh(door,1.25))
 for(let i=0;i<3;i++)S.box(u,Dh+(h-Dh)*(.12+i*.27),zz+.04,w*(.8-i*.24),.12,.12,sh(c,.78))
 if(gab){const g=w*.62;S.tri([u-W/2,Y,z],[u+W/2,Y,z],[u,Y+g,z],sh(c,.97),0,[0,0,1]);ring(S,u,Y+g*.34,g*.15,g*.23,z+.08,c,10);for(const s of [-1,1]){S.q([u+s*W/2,Y,v],[u+s*W/2,Y,z+.2],[u,Y+g+.2,z+.2],[u,Y+g+.2,v],c,0,[s*.6,.8,0]);S.tube([u+s*W/2,Y,z+.1],[u,Y+g,z+.1],.16,sh(c,1.06),4);for(let i=1;i<6;i++)S.box(u+s*W/2*(1-i/6),Y+g*i/6+.1,z+.1,.24,.3,.24,sh(c,1.05))}S.box(u,Y+g,z,.3,.9,.3,c)}
}
export const slope=(G,w,v0,v1,y,h,c,k=K.pantile,cu=0)=>{for(const s of [1,-1])G.q([cu+s*w/2,y,v0],[cu+s*w/2,y,v1],[cu,y+h,v1],[cu,y+h,v0],c,k,[s*h,w/2,0])}
export function gothic(G,o){
 const {l,w,nave=w*.42,h,ah=h*.46,tw=w*.33,th=0,sp=0,roof=SLATE,c=LIME,k=K.stone,rise=nave*.75,bay=round(l/9.5),tr=0,tv=-l*.12,fl=0,single=false,cap='flat',fly=true,win='point',apse=true,rk=K.pantile,rz=true,lite=l>140,porch=3}=o
 const f=l/2,aw=(w-nave)/2,b0=-f+(apse?nave/2:0),v1=single?f:f-(th?tw:3),lt=sh(c,1.07),H=win==='round'?'round':'point'
 G.box(0,-DEEP,(b0+v1)/2,nave,h+DEEP,v1-b0,c,k);slope(G,nave+.8,b0,v1+(th?0:1),h,rise,roof,rk);if(!apse)G.tri([-nave/2,h,b0],[nave/2,h,b0],[0,h+rise,b0],c,k,[0,0,-1])
 for(const s of [1,-1]){
  const A=b0,B=v1;if(aw>.6){G.box(s*(nave/2+aw/2),-DEEP,(A+B)/2,aw,ah+DEEP,B-A,c,k);G.q([s*w/2+s*.4,ah,A],[s*w/2+s*.4,ah,B],[s*nave/2,ah+aw*.42,B],[s*nave/2,ah+aw*.42,A],roof,rk,[s*.5,1,0])}
  const S=sub(G,s*(aw>.6?w/2:nave/2),0,s*90),C=sub(G,s*nave/2,0,s*90),m=(B-A)/bay
  for(let i=0;i<bay;i++){const v=A+(i+.5)*m,x=-s*v;if(tr&&abs(v-tv)<nave*.55)continue
   if(aw>.6)light(S,x,ah*.2,m*.42,ah*.62,{kind:H,c:lt,m:1});light(C,x,aw>.6?ah+aw*.5:h*.22,m*.46,aw>.6?h*.93-ah-aw*.5:h*.62,{kind:H,c:lt,m:lite?1:2})}
  for(let i=0;i<=bay;i++){const v=A+i*m;if(tr&&abs(v-tv)<nave*.6)continue;const U=s*((aw>.6?w/2:nave/2)+1),bh=aw>.6?ah*1.12:h*.86
   G.box(U,-2,v,2.4,bh*.55+2,1.25,c,k);G.box(U-s*.3,bh*.55,v,1.8,bh*.45,1.15,c,k);if(fly){pinnacle(G,U-s*.2,v,bh,1.15,h*.24,lt,!lite);if(aw>2){const n=6;for(let j=0;j<n;j++){const P=t=>[s*(w/2+.4-(aw+.4)*t),bh-.6+(h*.86-bh)*sin(t*PI/2)],[a,e]=P(j/n),[a2,e2]=P((j+1)/n);for(const z of [-.32,.32])G.q([a,e,v+z],[a2,e2,v+z],[a2,e2+1.1,v+z],[a,e+1.1,v+z],c,0,[0,0,z]);G.q([a,e+1.1,v-.32],[a,e+1.1,v+.32],[a2,e2+1.1,v+.32],[a2,e2+1.1,v-.32],lt,0,[s*.5,1,0])}}}}
  if(fly){const Q=sub(G,s*(nave/2+.2),0,s*90);rail(Q,min(-s*A,-s*B),max(-s*A,-s*B),h,1.1,0,lt)}
 }
 if(apse){const N=7,P=(i,r)=>{const t=PI+PI*i/N;return [cos(t)*r,b0+sin(t)*r]};G.lathe(0,b0,[[-DEEP,nave/2],[h,nave/2]],c,N,k,1,1,PI,TAU);G.lathe(0,b0,[[h,nave/2+.4],[h+rise,.05]],roof,N,rk,1,1,PI,TAU)
  if(aw>.6){G.lathe(0,b0,[[-DEEP,w/2],[ah,w/2],[ah,w/2+.4],[ah+aw*.42,nave/2]],(j)=>j===2?roof:c,N,0,1,1,PI,TAU)}
  for(let i=0;i<N;i++){const [a,z]=P(i,1),[a2,z2]=P(i+1,1);for(const [r,y,H2] of aw>.6?[[w/2,ah*.2,ah*.62],[nave/2,ah+aw*.5,h*.93-ah-aw*.5]]:[[nave/2,h*.25,h*.6]]){const t=PI+PI*(i+.5)/N,q=r*cos(PI/2/N),S=sub(G,cos(t)*q,b0+sin(t)*q,90-t*180/PI);light(S,0,y,2*r*sin(PI/2/N)*.52,H2,{kind:H,c:lt,m:1})}}
  if(fly)for(let i=0;i<=N;i++){const [u,v]=P(i,aw>.6?w/2+1:nave/2+1);G.box(u,-2,v,1.6,ah+3,1.6,c,k);pinnacle(G,u,v,ah+1,1.1,h*.22,lt,!lite)}}
 if(tr){G.box(0,-DEEP,tv,tr,h+DEEP,nave,c,k);for(const s of [1,-1]){G.q([s*tr/2,h,tv-nave/2-.4],[s*tr/2,h+rise,tv],[0,h+rise,tv],[0,h,tv-nave/2-.4],roof,rk,[0,1,-1]);G.q([s*tr/2,h,tv+nave/2+.4],[s*tr/2,h+rise,tv],[0,h+rise,tv],[0,h,tv+nave/2+.4],roof,rk,[0,1,1])
  const S=sub(G,s*tr/2,tv,s*90),g=nave/2;S.tri([-g,h,0],[g,h,0],[0,h+rise,0],c,k,[0,0,1]);S.q([-g,h,0],[0,h+rise,0],[0,h+rise,-1],[-g,h,-1],lt,0,[0,1,0]);rz?rose(S,0,h*.72,nave*.27,{c:lt}):light(S,0,h*.45,nave*.36,h*.45,{kind:H,c:lt,m:2});portal(S,0,nave*.3,h*.24,c,{kind:H,D:1.2});gallery(S,-g*.85,g*.85,h*.42,h*.07,9,lt);for(const e of [-1,1]){S.box(e*(g+.4),-2,0,1.8,h*1.02+2,1.8,c,k);const p=S.m([e*(g+.4),0,0]);pinnacle(G,p[0],p[2],h*1.02,1.4,h*.3,lt)}for(let i=1;i<6;i++)for(const e of [-1,1])S.box(e*g*(1-i/6),h+rise*i/6+.1,0,.4,.5,.4,lt)}}
 if(fl){const y=h+rise*.86;G.lathe(0,tr?tv:0,[[y-3,1.9],[y+5,1.7]],roof===TILE?0x8b8f92:sh(roof,1.05),8);spire(G,0,tr?tv:0,y+5,1.8,fl-y-5,sh(roof,1.12),{crock:9})}
 // 서쪽 정면
 const T=(u,v,W,H3,S3,face=[0,90,180,270])=>{G.box(u,-DEEP,v,W,H3+DEEP,W,c,k)
  for(const d of face){const t=d*PI/180,S=sub(G,u+sin(t)*W/2,v+cos(t)*W/2,d),lo=d===0?h*.5:h*1.02;for(const e of [-1,1]){S.box(e*(W/2-W*.04),-2,.1,W*.13,H3*.98+2,W*.12,c,k);for(let j=0;j<4;j++)S.box(e*(W/2-W*.04),H3*(.2+j*.22),W*.06+.1,W*.1,H3*.05,W*.05,lt,0,.1)}
   const Y=max(h*1.05,H3*.62),bh=H3*.93-Y;for(const e of [-1,1]){light(S,e*W*.2,Y,W*.22,bh,{kind:H,c:lt,m:1,g:0x2a2c2e,bars:lite?4:7});if(Y-lo>6)light(S,e*W*.2,lo,W*.2,(Y-lo)*.82,{kind:H,c:lt,m:1})}
   S.box(0,H3-.7,.25,W+.8,.8,.7,lt);S.box(0,Y-1.3,.2,W+.4,.5,.5,lt);if(cap==='flat')rail(S,-W/2,W/2,H3,1.6,.1,lt)}
  for(const a of [-1,1])for(const b of [-1,1])pinnacle(G,u+a*(W/2-.3),v+b*(W/2-.3),H3,W*.13,S3?S3*.3:H3*.12,lt)
  if(S3)cap==='open'?(G.lathe(u,v,[[H3,W*.44],[H3+S3*.16,W*.42]],c,8),spire(G,u,v,H3+S3*.16,W*.44,S3*.84,lt,{open:true,crock:14})):cap==='dome'?(G.lathe(u,v,[[H3,W*.4],[H3+S3*.3,W*.4]],c,8,k),G.lathe(u,v,[[H3+S3*.3,W*.5],[H3+S3*.45,W*.5],[H3+S3*.62,W*.4],[H3+S3*.75,W*.2],[H3+S3*.8,W*.1],[H3+S3*.9,W*.1],[H3+S3,.03]],o.capc??COPPER,12)):spire(G,u,v,H3,W*.5,S3,o.capc??roof,{crock:o.capc?0:10})}
 const S=sub(G,0,f,0),half=nave/2
 if(single){T(0,f-tw/2,tw,th,sp,[0,90,270]);portal(sub(G,0,f,0),0,tw*.42,h*.34,c,{kind:H,D:1.2});if(rz)rose(sub(G,0,f,0),0,h*.62,tw*.2,{c:lt});for(const s of [1,-1]){const Q=sub(G,s*(tw/2+(w-tw)/4),f-tw*.55,0),W=(w-tw)/2;Q.box(0,-2,-.6,W,ah+2,1.4,c,k);light(Q,0,ah*.3,W*.34,ah*.5,{kind:H,c:lt,m:1,v:.1});pinnacle(G,s*w/2,f-tw*.55,ah,1.2,h*.3,lt)}}
 else if(th){for(const s of [1,-1])T(s*(w/2-tw/2),f-tw/2,tw,th,sp,s>0?[0,90,180]:[0,270,180]);const m=w-2*tw,fh=h*1.12;G.box(0,-2,f-tw/2,m+.2,fh+2,tw-.8,c,k)
  if(rz)rose(S,0,h*.66,min(m*.42,h*.17),{c:lt,v:-.3});else light(S,0,h*.4,m*.6,h*.6,{kind:H,c:lt,m:3,v:-.3});for(const u of porch===3?[-(w/2-tw/2),0,w/2-tw/2]:[0])portal(S,u,(u?tw:m)*.44,h*(u?.25:.3),c,{kind:H,gab:o.gables??true});gallery(S,-w/2+1,w/2-1,h*.4,h*.075,lite?22:28,lt,{v:.1,figs:!lite});for(const s of [-1,1])light(S,s*(w/2-tw/2),h*.54,tw*.5,h*.3,{kind:H,c:lt,m:2});gallery(S,-w/2+1,w/2-1,h*.93,h*.12,lite?16:22,lt,{v:.1});rail(S,-m/2,m/2,fh,1.4,-.4,lt)}
 else if(o.front)o.front(G,S,f)
 return {f,lt,T}
}
// 고전 창: 유리, 틀, 살, 창갓
export function pane(S,u,y,w,h,c,{hood=0,arch=false,v=0,g=GL2,cheap=false}={}){
 if(cheap){S.panel(u-w*.62,u+w*.62,y-w*.1,y+h+w*.12,v+.04,c);S.panel(u-w/2,u+w/2,y,y+h,v+.07,g);return}
 const t=w*.1
 if(arch){const p=arc(u,y,w,h,'round',3),q=grow(p,t*1.3);fill(S,p,v+.05,g);strip(S,p,q,v+.16,c);S.panel(u-w*.03,u+w*.03,y,y+h,v+.08,c);S.panel(u-w/2,u+w/2,y+h-w/2-w*.03,y+h-w/2+w*.03,v+.08,c);S.box(u,y+h-.05,v+.16,w*.16,w*.3,.3,sh(c,1.05))}
 else{S.box(u,y-t,v,w+t*2,h+t*2.2,.14,c);S.panel(u-w/2,u+w/2,y,y+h,v+.15,g);S.panel(u-w*.03,u+w*.03,y,y+h,v+.16,c);S.panel(u-w/2,u+w/2,y+h*.62,y+h*.62+w*.06,v+.16,c)}
 S.box(u,y-w*.12-t,v+.12,w*1.36,w*.12,.36,c);const Y=y+h+w*(arch?.24:.14)
 if(hood===1||hood===2)S.box(u,Y,v+.2,w*1.5,w*.1,.5,c)
 if(hood===1)S.tri([u-w*.75,Y+w*.1,v+.36],[u+w*.75,Y+w*.1,v+.36],[u,Y+w*.44,v+.36],sh(c,.93),0,[0,0,1])
 if(hood===2)ring(S,u,Y-w*.32,w*.78,w*.9,v+.42,c,5,PI*.24,PI*.76)
}
export function column(S,u,y,v,r,h,c,n=r<.75?8:12){S.box(u,y,v,r*2.7,r*.5,r*2.7,c);S.lathe(u,v,[[y+r*.5,r*1.28],[y+r*.8,r*1.28],[y+r,r*1.04],[y+h*.35,r],[y+h-r*2.2,r*.84],[y+h-r*2.1,r*1.02],[y+h-r*.4,r*1.3]],(j,i)=>j===3||j===2?i%2?c:sh(c,.9):c,n);S.box(u,y+h-r*.45,v,r*2.9,r*.45,r*2.9,c)}
// 엔타블러처: 아키트레이브, 프리즈, 이빨 장식, 코니스
export function ent(S,a,b,y,h,c,v=0,den=true){const m=(a+b)/2,w=b-a;S.box(m,y,v+.12,w+.24,h*.34,.4,c);S.box(m,y+h*.34,v+.06,w+.12,h*.3,.28,sh(c,.95));S.box(m,y+h*.78,v+.4,w+.9,h*.22,1,sh(c,1.05));if(den){const n=min(90,max(2,round(w/(h*.34))));for(let i=0;i<n;i++)S.box(a+w*(i+.5)/n,y+h*.64,v+.3,w/n*.55,h*.14,.5,c)}}
export function pediment(S,a,b,y,h,c,v=0,D=1,figs=0){const m=(a+b)/2;S.tri([a+.3,y,v],[b-.3,y,v],[m,y+h-.2,v],sh(c,.92),0,[0,0,1]);for(const [e,s] of [[a,-1],[b,1]]){S.q([e,y,v+.55],[m,y+h,v+.55],[m,y+h+h*.13+.2,v+.55],[e,y+h*.13+.2,v+.55],c,0,[0,0,1]);S.q([e,y+h*.13+.2,v+.55],[m,y+h+h*.13+.2,v+.55],[m,y+h+h*.13+.2,v-D],[e,y+h*.13+.2,v-D],sh(c,.8),0,[s*h,abs(b-a)/2,0]);S.q([e,y,v],[m,y+h,v],[m,y+h,v+.55],[e,y,v+.55],sh(c,.75),0,[0,-1,0])}
 for(let i=0;i<figs;i++){const t=(i+.5)/figs*2-1,H=(h-1)*(1-abs(t))*.8+.4,u=m+t*(b-a)*.42;S.lathe(u,v+.2,[[y+.1,.42],[y+H*.55,.36],[y+H*.78,.4],[y+H*.82,.15],[y+H*.9,.22],[y+H,0]],sh(c,1.05),6)}}
export function portico(S,u,v,w,n,y,h,c,{ph=w*.13,eh=h*.17,d=4,figs=0,rows=1,r}={}){const R=r??h*.052,ch=h-eh;for(let j=0;j<rows;j++)for(let i=0;i<n;i++)column(S,u-w/2+R*1.6+(w-R*3.2)*i/(n-1),y,v+d-R*1.6-j*R*5,R,ch,c);S.box(u,y+ch,v+d/2,w,eh,d,c);ent(S,u-w/2,u+w/2,y+ch,eh,c,v+d);if(ph)pediment(S,u-w/2-.4,u+w/2+.4,y+h,ph,c,v+d,d,figs);S.panel(u-w/2,u+w/2,y,y+ch,v+.02,sh(c,.7))}
export function wall(S,w,h,{fl=3,bay=5,base=h*.26,c=LIME,k=K.stone,order=0,hoods=[1,2],eh=h*.09,arch0=true,arch1=false,wc,ww=.36,rl=true,lt=sh(c,1.08),skip,cheap=false,figs=false,bk=K.stone,bc=c,quo=false}={}){
 const n=max(1,round(w/bay)),b=w/n,H=(h-eh-base)/max(1,fl-1);wc=wc??lt
 if(base&&!cheap){for(let i=0,m=round(base/.85);i<m;i++)S.box(0,base*i/m+.06,.06,w+.12,base/m-.12,.14,bc,bk);S.box(0,base-.2,.2,w+.4,.45,.5,lt)}
 for(let i=0;i<n;i++){const u=-w/2+(i+.5)*b;if(skip?.(u))continue;if(base)pane(S,u,base*.2,b*ww,base*.62,wc,{arch:arch0,v:.12,cheap});for(let f=1;f<fl;f++){const y=base+(f-1)*H,top=f===fl-1&&fl>2,q=H*(top?.5:.6);pane(S,u,y+H*.18,b*ww,q,wc,{hood:top?0:hoods[(i+f)%hoods.length],arch:arch1&&f===1,cheap})}}
 if(cheap){S.box(0,h-eh,.1,w,eh,.3,lt);return}
 if(order)for(let i=0;i<=n;i++){const u=min(w/2-b*.07,max(-w/2+b*.07,-w/2+i*b)),r=b*.075;if(skip?.(u))continue;if(order===2)column(S,u,base+.2,.7,r,h-eh-base-.2,lt,8);else{S.box(u,base+.2,.16,b*.13,h-eh-base-.2,.34,lt);S.box(u,base+.2,.2,b*.18,.5,.46,lt);S.box(u,h-eh-.9,.2,b*.19,.8,.5,lt)}}
 else for(let f=1;f<fl-1;f++)S.box(0,base+f*H-.15,.14,w+.2,.3,.34,lt)
 if(quo)for(const e of [-1,1])for(let y=base+.3;y<h-eh-1;y+=1.4)S.box(e*(w/2-.5),y,.14,((y/1.4|0)%2?1:.7),.9,.3,lt)
 ent(S,-w/2,w/2,h-eh,eh,lt,0,w<130);if(rl){rail(S,-w/2,w/2,h,h*.04+.6,.15,lt);if(figs)for(let i=0;i<=n;i+=figs===true?1:figs){const u=-w/2+i*b;S.lathe(u,.15,[[h+h*.04+.6,.34],[h+h*.04+1.6,.3],[h+h*.04+2.3,.34],[h+h*.04+2.45,.12],[h+h*.04+2.75,.2],[h+h*.04+3,0]],lt,6)}}
}
export function hip(G,u,v,w,d,y,h,c,k=K.pantile,flat=.0){const a=w/2+.5,b=d/2+.5,m=min(a,b)*(1-flat),A=a-m,B=b-m;for(const s of [1,-1]){G.q([u-a,y,v+s*b],[u+a,y,v+s*b],[u+A,y+h,v+s*B],[u-A,y+h,v+s*B],c,k,[0,m,s*h]);G.q([u+s*a,y,v-b],[u+s*a,y,v+b],[u+s*A,y+h,v+B],[u+s*A,y+h,v-B],c,k,[s*h,m,0])}G.q([u-A,y+h,v-B],[u+A,y+h,v-B],[u+A,y+h,v+B],[u-A,y+h,v+B],c,0,[0,1,0])}
export function block(G,u,v,w,d,h,o={}){const {c=LIME,k=K.stone,roof='flat',rc=SLATE,rh=h*.25,faces=[0,90,180,270],dorm=true,inner=[]}=o;G.box(u,-DEEP,v,w,h+DEEP,d,c,k)
 for(const t of faces){const r=t*PI/180,x=round(sin(r)),z=round(cos(r));wall(sub(G,u+x*w/2,v+z*d/2,t),x?d:w,h,{rl:roof==='flat',...o,cheap:inner.includes(t)})}
 if(roof==='flat')G.box(u,h+.05,v,w-1.4,.25,d-1.4,o.fc??0x8d8b86)
 if(roof==='hip')hip(G,u,v,w,d,h,rh,rc,o.rk??K.pantile);if(roof==='mansard'){hip(G,u,v,w,d,h,rh,rc,o.rk??K.siding,.72);if(dorm)for(const t of faces){if(inner.includes(t))continue;const r=t*PI/180,x=round(sin(r)),z=round(cos(r)),W=x?d:w,S=sub(G,u+x*w/2,v+z*d/2,t),n=max(1,round(W/(o.bay??5)));for(let i=0;i<n;i++){const q=-W/2+(i+.5)*W/n;S.box(q,h+rh*.12,-.5,1.7,rh*.56,2,sh(c,1.05));S.panel(q-.55,q+.55,h+rh*.18,h+rh*.56,.53,GL);pediment(S,q-1.1,q+1.1,h+rh*.68,rh*.16,sh(c,1.05),.55,2)}}}}
// 궁전: 정면이 v=0. 가운데·양끝 돌출부, 안뜰, 기둥 현관, 돔을 고른다
export function palace(G,o){
 const {w,d=22,h,c=LIME,mid,end,court=0,t=d,lt=sh(c,1.08)}=o,W={...o};delete W.mid;delete W.end
 const B=(u,v,ww,dd,hh,x)=>block(G,u,v,ww,dd,hh,{...W,...x}),base=o.base??h*.26,eh=o.eh??h*.09
 B(0,-d/2,w,d,h,court?{faces:[0,90,270,180],inner:[180]}:{})
 if(court){const l=court-d-t;for(const s of [1,-1])B(s*(w/2-t/2),-d-l/2,t,l,h,{faces:[90,270],inner:[s>0?270:90]});B(0,-court+t/2,w,t,h,{faces:[0,90,180,270],inner:[0]})}
 if(end){const {w:ew,p=2,h:xh=0,ped=false,dome}=end;for(const s of [1,-1]){const u=s*(w/2-ew/2);B(u,p-(d+p)/2,ew,d+p,h+xh,{faces:[0,s>0?90:270,180],...end,w:undefined});if(ped)pediment(sub(G,u,p,0),-ew/2-.3,ew/2+.3,h+xh,ew*.14,lt,.5,3);if(dome)cupola(G,u,-d/2,h+xh,dome.r,{c,...dome})}}
 if(mid){const {w:mw,p=3,h:mh=0,cols=0,ped=cols>0,dome,figs=0,door=true,steps=0}=mid,H=h+mh,md=d+p;B(0,p-md/2,mw,md,H,{faces:[0,90,270],...mid,w:undefined,h:undefined,rl:(mid.roof??o.roof??'flat')==='flat'&&!ped});const S=sub(G,0,p,0)
  if(cols){const r=mid.r??(H-eh-base)*.05;for(let i=0;i<cols;i++)column(S,-mw/2+r*1.5+(mw-r*3)*i/(cols-1),base+.2,r*1.4+(mid.cp??0),r,H-eh-base-.2,lt);if(mid.cp){S.box(0,H-eh,mid.cp/2+r*1.4,mw,eh,mid.cp+r*2.8,lt);ent(S,-mw/2,mw/2,H-eh,eh,lt,mid.cp+r*2.8);S.box(0,base-.4,mid.cp/2+r*1.4,mw+.6,.6,mid.cp+r*3.2,lt)}}
  if(ped)pediment(S,-mw/2-.4,mw/2+.4,H,mw*(mid.pr??.13),lt,.6+(mid.cp?mid.cp+ (mid.r??1)*2.8:0),md*.4,figs)
  if(door){const dw=min(3.4,mw*.14);S.panel(-dw/2,dw/2,0,base*.86,.2+(mid.cp?0:0),0x3b2a1e,K.timber);S.box(0,base*.86,.3,dw+.8,.4,.5,lt)}
  for(let i=0;i<steps;i++)S.box(0,-.4+i*.3,(mid.cp??0)+3.6+(steps-i)*.4,mw*.8,.5,1,sh(c,.95))
  if(dome)cupola(G,0,-d/2+(dome.v??0),H+(dome.y??0),dome.r,{c,...dome})}
}
// 양파 돔과 반구 돔
export function onion(G,u,v,y,r,c,{n=16,neck=r*.5,tip=GOLD,k=0}={}){G.lathe(u,v,[[y,r*.78],[y+neck,r*.78],[y+neck+r*.25,r*1.02],[y+neck+r*.6,r*1.1],[y+neck+r*1,r*.98],[y+neck+r*1.4,r*.66],[y+neck+r*1.7,r*.32],[y+neck+r*1.95,r*.1],[y+neck+r*2.2,.03]],(j)=>j<1?sh(c,.9):c,n,k);G.lathe(u,v,[[y+neck+r*2.1,.12],[y+neck+r*2.3,.2],[y+neck+r*2.5,.06],[y+neck+r*2.7,.16],[y+neck+r*3.1,.02]],tip,6)}
export function half(G,u,v,y,r,c,a,b,{n=16,drum=0,dc=c,sy=.9}={}){if(drum)G.lathe(u,v,[[y-drum,r*1.02],[y,r*1.02]],dc,n,K.stone,1,1,a,b);G.lathe(u,v,Array.from({length:8},(_,i)=>[y+sin(i/7*PI/2)*r*sy,cos(i/7*PI/2)*r+.02]),c,n,0,1,1,a,b)}
// 돔: 기둥 두른 북, 늑골, 정탑
export function cupola(G,u,v,y,r,{drum=r*.7,h=r*1.15,c=LIME,dc=LEAD,ribs=16,cols=16,lan=r*.55,colon=true,k=0,gold=false,win=true}={}){
 const lt=sh(c,1.08);G.lathe(u,v,[[y-.5,r*1.14],[y+drum*.08,r*1.14],[y+drum*.08,r*.98],[y+drum,r*.98]],c,32,K.stone);const N=cols
 for(let i=0;i<N;i++){const a=i/N*TAU,b=a+PI/N;if(colon)column(G,u+cos(a)*r*1.07,y+drum*.08,v+sin(a)*r*1.07,r*.034,drum*.78,lt,8);if(win){const S=sub(G,u+cos(b)*r*.985,v+sin(b)*r*.985,90-b*180/PI);light(S,0,y+drum*.2,r*TAU/N*.4,drum*.55,{kind:'round',c:lt,m:1,f:r*.02,tr:false,n:3})}}
 G.lathe(u,v,[[y+drum*.86,r*1.12],[y+drum*.95,r*1.14],[y+drum*.96,r*1.2],[y+drum,r*1.2],[y+drum,r*1.02],[y+drum*1.12,r*1.0]],lt,32)
 const Y=y+drum*1.12,p=Array.from({length:13},(_,i)=>{const t=i/12*PI*.47;return [Y+sin(t)/sin(PI*.47)*h,cos(t)*r]});G.lathe(u,v,p,(j,i)=>i%2?dc:sh(dc,.94),32,k)
 for(let i=0;i<ribs;i++){const a=i/ribs*TAU;for(let j=0;j<12;j+=2){const [q,R]=p[j],[Q,S]=p[j+2]||p[12];G.tube([u+cos(a)*R,q,v+sin(a)*R],[u+cos(a)*S,Q,v+sin(a)*S],r*.022,gold?GOLD:sh(dc,1.12),4)}}
 const T=Y+h,R=r*.14;if(lan){G.lathe(u,v,[[T-.3,R*1.6],[T+lan*.08,R*1.6],[T+lan*.08,R*.8],[T+lan*.55,R*.8]],lt,12);for(let i=0;i<8;i++){const a=i/8*TAU;column(G,u+cos(a)*R*1.2,T+lan*.08,v+sin(a)*R*1.2,R*.12,lan*.47,lt,6)}G.lathe(u,v,[[T+lan*.55,R*1.5],[T+lan*.6,R*1.5],[T+lan*.62,R*1.1],[T+lan*.76,R*.75],[T+lan*.84,R*.15],[T+lan*.86,R*.3],[T+lan*.9,R*.32],[T+lan*.94,.02]],(j)=>j<2?lt:j>4?GOLD:dc,12);G.box(u,T+lan*.9,v,R*.12+.08,lan*.3,R*.12+.08,GOLD);G.box(u,T+lan*1.08,v,R*.8,.14,.14,GOLD)}
 return T+lan
}
export function minaret(G,u,v,h,r,c=WHITE,bal=3,cc=LEAD){G.box(u,-2,v,r*2.8,h*.17+2,r*2.8,c,K.stone);G.box(u,h*.17,v,r*2.8,h*.05,r*2.8,c,0,.72);G.lathe(u,v,[[h*.21,r],[h*.8,r*.8]],(j,i)=>i%2?c:sh(c,.93),16)
 for(let i=0;i<bal;i++){const y=h*(.42+.38*i/max(1,bal-1)*(bal>1?1:0)+(bal===1?.3:0)),R=r*(1-.2*(y/h));G.lathe(u,v,[[y-r*1.1,R],[y-r*.7,R*1.2],[y-r*.35,R*1.25],[y,R*1.62],[y+.15,R*1.62]],sh(c,1.05),16);G.lathe(u,v,[[y+.15,R*1.56],[y+1.15,R*1.56]],c,16,K.bars);G.lathe(u,v,[[y+1.15,R*1.6],[y+1.32,R*1.6]],c,16)}
 G.lathe(u,v,[[h*.8,r*.95],[h*.81,r*.95],[h,.06]],cc,16);G.lathe(u,v,[[h,.16],[h+.4,.3],[h+.8,.1],[h+1.2,.22],[h+2.4,.02]],GOLD,8)}
