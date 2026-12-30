import {K,obb,clean,inset,cover} from './arch.js'
const shade_=(c,m)=>{const f=k=>Math.min(255,(c>>k&255)*m|0);return f(16)<<16|f(8)<<8|f(0)}
// 동아시아 목조 건물: 기단, 기둥, 창살, 단청 띠, 공포, 휘어진 기와지붕. 평면 크기는 지도, 부재 모양은 양식에 따른 추정이다.
const LOOK={
 kr:{wood:0x7c3322,rail:0x9a4a30,tile:0x43474b,plaster:0xe6ddc8,lattice:0x3f6b54,band:K.dancheong,stone:0xb9b1a2},
 jp:{wood:0x4a3526,rail:0x5b4331,tile:0x5a5f63,plaster:0xe9e4d8,lattice:0x3f2f24,band:0,stone:0xa8a296},
 vermilion:{wood:0xa8432e,rail:0xa8432e,tile:0x4f6b5c,plaster:0xefe9dc,lattice:0x3d6b52,band:0,stone:0xb3ada0},
 cn:{wood:0x9c2e22,rail:0x9c2e22,tile:0xc08a35,plaster:0xb0402e,lattice:0x7a2a1e,band:K.dancheong,stone:0xd3cfc4},
 tw:{wood:0x9c2e22,rail:0x9c2e22,tile:0xb5642f,plaster:0xb0402e,lattice:0x7a2a1e,band:K.dancheong,stone:0xb9b1a2},
 thai:{wood:0xc39a3f,rail:0xc39a3f,tile:0xb85a2c,plaster:0xf0ebdf,lattice:0x7a2a1e,band:0,stone:0xe4dfd2},
 bali:{wood:0x6b4030,rail:0x6b4030,tile:0x5d4838,plaster:0xb0654a,lattice:0xc39a3f,band:0,stone:0x9a9184},
 hanok:{wood:0x6b4a33,rail:0x6b4a33,tile:0x494d51,plaster:0xece6d8,lattice:0x6b4a33,band:0,stone:0xa39b8e}
}
export function hall(out,ring,y,h,look='kr',{levels=1,drop=2,near=true,fine=false,seed=.4,tile,wood,lane}={}){
 const o=obb(ring);if(!o)return
 const L={...LOOK[look]},hanok=look==='hanok';if(tile!=null&&tile>=0)L.tile=tile;if(wood!=null&&wood>=0)L.wood=wood
 const cu=(o.u0+o.u1)/2,cv=(o.v0+o.v1)/2,W0=o.u1-o.u0,D0=o.v1-o.v0
 const at=(u,Y,v)=>[o.ux*(cu+u)-o.uz*(cv+v),Y,o.uz*(cu+u)+o.ux*(cv+v)]
 const dir=(a,b,c)=>[o.ux*a-o.uz*c,b,o.uz*a+o.ux*c]
 function box(u,Y,v,w,H,d,c,k=0,bottom=false){
  const a=u-w/2,b=u+w/2,e=v-d/2,f=v+d/2,t=Y+H
  for(const [A,B,n,l] of [[[a,f],[b,f],[0,0,1],w],[[b,e],[a,e],[0,0,-1],w],[[b,f],[b,e],[1,0,0],d],[[a,e],[a,f],[-1,0,0],d]])out.quad(at(A[0],Y,A[1]),at(B[0],Y,B[1]),at(B[0],t,B[1]),at(A[0],t,A[1]),c,k,seed,[0,0],[l,0],[l,H],[0,H],null,dir(...n))
  out.quad(at(a,t,e),at(b,t,e),at(b,t,f),at(a,t,f),c,0,seed,null,null,null,null,null,[0,1,0])
  if(bottom)out.quad(at(a,Y,e),at(b,Y,e),at(b,Y,f),at(a,Y,f),c,0,seed,null,null,null,null,null,[0,-1,0])
 }
 // 살림집 한옥: 골목 쪽은 담처럼 막고 마당 쪽은 창호로 연다. 구성은 집마다 난수로 정한 추정이다.
 function home(){
  let q0=Math.floor(seed*2147483000)+7;const rnd=()=>{q0=q0*48271%2147483647;return q0/2147483647},pick=a=>a[Math.floor(rnd()*a.length)];rnd();rnd()
  L.wood=pick([0x54402f,0x6b5038,0x8a6c4c,0x9f8159,0x6b5e51,0x44372e,0x7b6249]);L.plaster=pick([0xf0ebde,0xe9e1cd,0xdccdb0,0xf3f0e8,0xe4dccb]);L.tile=pick([0x45494c,0x4e5254,0x3c4043,0x585a58,0x505049]);L.stone=pick([0xb3aca0,0xa09a8f,0xc2b8a6,0xaaa59c])
  const dark=shade_(L.wood,.72),lite=shade_(L.wood,1.18),brick=pick([0x6a6d6e,0x7a7b78,0x9c5f45,0x5b5e60]),pl=.22+rnd()*.42,wall=2.45+rnd()*.5,w=W0-.2,d=D0-.2,Y=y+pl,over=.8+rnd()*.35,rise=Math.max(1.1,Math.min(2.3,Math.min(w,d)*(.25+rnd()*.07))),gable=w>d*1.12&&rnd()<.82,shop=!!lane&&rnd()<lane.shop
  box(0,y-drop,0,W0+.3,drop+pl,D0+.3,L.stone,K.stone);box(0,Y+.01,0,w-.3,wall,d-.3,L.plaster)
  const doorK=[K.ttisal,K.lattice,K.wanja]
  for(let f=0;f<4;f++){
   const side=f>1,s=f%2?-1:1,len=side?d:w,oth=(side?w:d)/2,p=(a,h,o)=>side?at(s*(oth+o),Y+h,-s*a):at(a*s,Y+h,s*(oth+o)),nn=side?dir(s,0,0):dir(0,0,s),tt=side?dir(0,0,-s):dir(s,0,0),neg=v=>v.map(x=>-x)
   const face=(a,b,h,H,o,c,k=0,v0=h)=>out.quad(p(a,h,o),p(b,h,o),p(b,H,o),p(a,H,o),c,k,seed,[a,v0],[b,v0],[b,v0+H-h],[a,v0+H-h],null,nn)
   const bar=(a,b,h,H,o,O,c,k=0)=>{face(a,b,h,H,O,c,k);if(!near)return;out.quad(p(a,H,o),p(b,H,o),p(b,H,O),p(a,H,O),c,0,seed,null,null,null,null,null,[0,1,0]);out.quad(p(a,h,o),p(b,h,o),p(b,h,O),p(a,h,O),shade_(c,.8),0,seed,null,null,null,null,null,[0,-1,0]);out.quad(p(b,h,O),p(b,h,o),p(b,H,o),p(b,H,O),c,k,seed,null,null,null,null,null,tt);out.quad(p(a,h,o),p(a,h,O),p(a,H,O),p(a,H,o),c,k,seed,null,null,null,null,null,neg(tt))}
   const bar_=bar,face_=face,mid=p(0,0,0),pub=!!lane&&lane.at(mid[0]+nn[0]*2.2,mid[2]+nn[2]*2.2),n=Math.max(1,Math.round(len/(2.2+rnd()*.5))),bw=len/n
   const gateAt=pub&&len>5?Math.floor(rnd()*n):-1,H=wall-.24;let last=''
   // 도리와 창방, 기둥
   bar(-len/2,len/2,H+.02,wall,-.05,.07,L.wood);if(near)bar(-len/2,len/2,H-.2,H-.06,-.05,.03,dark)
   for(let i=0;i<=n;i++){const a=-len/2+i*bw;bar(a-.09,a+.09,-.02,wall,-.1,.09,i%3?L.wood:shade_(L.wood,.93),K.timber);if(near)bar(a-.15,a+.15,-pl*.5,.0,-.1,.17,shade_(L.stone,1.08),K.stone)}
   for(let i=0;i<n;i++){
    const a=-len/2+i*bw+.1,b=a+bw-.2,m=(a+b)/2,W=b-a
    let k=i===gateAt?'gate':pub?shop?pick(['glass','glass','high','door']):pick(['high','brick','high','plain','slit','grid']):pick(['door','door','glass','window','panel','window']);if(k===last&&k!=='door'&&k!=='glass')k=pub?k==='brick'?'high':'brick':'door';last=k
    const leaf=(a,b,h,H,kk,panel=.0,z=0)=>{ // 창호 한 짝
     const bar=(a,b,h,H,o,O,c,k)=>bar_(a,b,h,H,o+z,O+z,c,k),face=(a,b,h,H,o,c,k,v)=>face_(a,b,h,H,o+z,c,k,v)
     if(!near){face(a,b,h,H,-.06,L.wood);face(a+.055,b-.055,h+.055+panel,H-.055,-.045,kk===K.glass?0xffffff:dark,kk,.055+panel);if(panel)face(a+.055,b-.055,h+.055,h+.055+panel,-.045,lite,K.timber);return}
     const fr=.055;bar(a,a+fr,h,H,-.06,.0,L.wood);bar(b-fr,b,h,H,-.06,.0,L.wood);bar(a+fr,b-fr,H-fr,H,-.06,.0,L.wood);bar(a+fr,b-fr,h,h+fr,-.06,.0,L.wood);let y0=h+fr;if(panel){face(a+fr,b-fr,y0,y0+panel,-.045,lite,K.timber);bar(a+fr,b-fr,y0+panel,y0+panel+.05,-.06,-.005,L.wood);y0+=panel+.05}
     face(a+fr,b-fr,y0,H-fr,-.05,kk===K.glass?0xffffff:dark,kk,y0-h);if(kk===K.glass)for(let q=1;q<3;q++)bar(a+fr,b-fr,y0+(H-y0)*q/3-.012,y0+(H-y0)*q/3+.012,-.05,-.02,L.wood)}
    const win=(a,b,h,H,c,kk)=>{const t=.07;bar(a-t,b+t,h-t*1.3,h,-.02,.09,L.wood);bar(a-t,b+t,H,H+t,-.02,.06,L.wood);bar(a-t,a,h,H,-.02,.06,L.wood);bar(b,b+t,h,H,-.02,.06,L.wood);for(let q=0;q<c;q++)leaf(a+(b-a)*q/c,a+(b-a)*(q+1)/c,h,H,kk,0,.055)}
    if(k==='gate'){
     bar(a,a+.14,0,H-.2,-.1,.11,dark,K.timber);bar(b-.14,b,0,H-.2,-.1,.11,dark,K.timber);bar(a,b,H-.3,H-.1,-.1,.13,dark,K.timber);bar(a,b,-.02,.14,-.1,.13,dark,K.timber);face(a,b,H-.1,H,.0,L.plaster,K.plaster)
     for(const e of [0,1]){const x=a+.14+(W-.28)/2*e,X=x+(W-.28)/2;for(let q=0;q<5;q++){const x0=x+(X-x)*q/5;bar(x0+.006,x0+(X-x)/5-.006,.14,H-.3,-.09,-.045+(q%2)*.008,shade_(L.wood,.86+.07*(q*7%3)),K.timber)}
      for(const h of [.42,1.05,1.75]){bar(x+.03,X-.03,h,h+.075,-.05,-.005,dark);if(near)for(let q=0;q<5;q++)bar(x+.09+q*(X-x-.18)/4-.018,x+.09+q*(X-x-.18)/4+.018,h+.02,h+.055,-.01,.015,0x2a2622)}
      const r=e?x+.1:X-.1;bar(r-.045,r+.045,1.12,1.32,-.04,.0,0x3a352f);bar(r-.03,r+.03,1.1,1.16,0,.035,0x8a7a4c)}
     for(let q=0;q<2;q++)bar(a-.05*(1-q),b+.05*(1-q),-pl-.02+q*pl*.45,-pl*.55+q*pl*.5,.0,.62-q*.26,shade_(L.stone,1.1),K.stone)
     if(near){const e=rnd()<.5?a-.02:b-.16;bar(e,e+.18,1.45,1.95,.09,.115,0x3b2a1f);bar(e+.03,e+.15,1.5,1.9,.115,.12,0xe8dfc8);bar(m-.55,m+.55,H-.02,H+.22,.08,.16,0x2c211a);bar(m-.48,m+.48,H+.03,H+.17,.16,.165,pick([0xd8c9a0,0x2f4a3f,0xe6dfcc]))}
    }else if(k==='high'||k==='slit'||k==='brick'||k==='plain'){
     const s1=.55+rnd()*.5,s2=k==='brick'?s1+.55+rnd()*.35:s1;bar(a-.02,b+.02,-.02,s1,-.05,.1,shade_(L.stone,.96+rnd()*.12),rnd()<.6?K.pave:K.stone);if(near)bar(a-.02,b+.02,s1,s1+.05,-.05,.12,shade_(L.stone,1.1))
     if(k==='brick'){bar(a,b,s1+.05,s2,-.05,.075,brick,K.brick);bar(a,b,s2,s2+.06,-.05,.09,0xd6d0c2)}
     face(a,b,s2,H,.0,L.plaster,K.plaster)
     if(k==='high'){const ww=Math.min(W*.3,.55);win(m-ww,m+ww,H-.95,H-.32,2,pick(doorK))}else if(k==='slit'){const e=a+W*.24;win(e-.2,e+.2,H-1.15,H-.32,1,pick(doorK));win(b-W*.24-.2,b-W*.24+.2,H-1.15,H-.32,1,K.ttisal)}
     else if(k==='plain'&&near){bar(a,b,H*.62,H*.62+.1,-.05,.03,L.wood);if(rnd()<.5)bar(b-.5,b-.2,s2+.1,s2+.5,0,.12,0xb9b8b2)}
    }else if(k==='grid'){bar(a-.02,b+.02,-.02,.75,-.05,.08,L.stone,K.stone);face(a,b,.75,H,0,L.plaster,K.plaster);win(a+.25,b-.25,1.0,H-.3,W>1.9?3:2,pick([K.lattice,K.ttisal]))}
    else if(k==='door'||k==='panel'){const c=W>2.3?4:W>1.5?3:2,kk=doorK[(f+Math.floor(seed*9))%3];bar(a,b,0,.12,-.08,.03,dark);bar(a,b,H-.12,H,-.08,.03,L.wood);for(let q=0;q<c;q++)leaf(a+W*q/c,a+W*(q+1)/c,.12,H-.12,kk,k==='panel'?.7:.38)}
    else if(k==='glass'){const c=W>2.2?3:2;bar(a,b,0,.12,-.08,.04,dark);bar(a,b,H-.4,H-.32,-.08,.02,L.wood);face(a,b,H-.32,H,-.03,L.wood,K.ttisal);for(let q=0;q<c;q++)leaf(a+W*q/c,a+W*(q+1)/c,.12,H-.4,pub?K.shop:K.glass,pub?.32:.0)}
    else{bar(a,b,-.02,.42,-.05,.05,lite,K.timber);bar(a,b,.42,.5,-.05,.08,L.wood);face(a,b,.5,H,0,L.plaster,K.plaster);win(a+.28,b-.28,.82,H-.28,2,pick(doorK))}
   }
   if(!near)continue
   // 물받이와 선홈통, 등, 화분, 실외기, 계량기
   if(pub){
    if(rnd()<.62){const c=pick([0x7b4a33,0x5f6467,0x4a4038]);bar(-len/2-over*.7,len/2+over*.7,wall-.3,wall-.2,over-.02,over+.1,c);const e=rnd()<.5?-1:1;bar(e*len/2-.05,e*len/2+.05,-pl,wall-.2,.1,.2,c);bar(e*len/2-.045,e*len/2+.045,wall-.3,wall-.22,.12,over,c)}
    for(let i=0;i<n;i++)if(i!==gateAt){const e=-len/2+(i+.5)*bw+(rnd()-.5)*.9,t=rnd()
     if(t<.34)for(let q=0;q<2+rnd()*3;q++){const x=e+q*.34-.4,z=.3+rnd()*.12,h=.2+rnd()*.16,g=pick([0x4f7a35,0x6b8f3f,0x3f6a38,0x7f9a52]);pot(p(x,-pl,z),h,g,pick([0x8a4a32,0x4d3a30,0x6f7274,0xa86a48]),rnd)}
     else if(t<.44)bar(e-.38,e+.38,-pl+.05,-pl+.68,.12,.44,0xd9d9d3,K.shutter)
     else if(t<.54){bar(e-.13,e+.13,1.35,1.75,.08,.2,0xc6c8c4);bar(e-.02,e+.02,-pl,1.35,.09,.12,0x8c8f8d)}}
    if(gateAt>=0){const e=-len/2+gateAt*bw+(rnd()<.5?0:bw);bar(e-.09,e+.09,1.62,1.95,.12,.3,0xf3e3b8);bar(e-.11,e+.11,1.95,2.0,.1,.32,dark);bar(e-.11,e+.11,1.58,1.62,.1,.32,dark);for(const q of [-1,1])bar(e+q*.095-.012,e+q*.095+.012,1.62,1.95,.29,.315,dark)}
   }else if(rnd()<.6)for(let q=0;q<3+rnd()*4;q++){const h=.32+rnd()*.38;jar(p(-len/2+.5+q*.46,-pl,.65+(q%2)*.4),h)}
  }
  roof(w,d,Y+wall,rise,over,gable,Math.floor(rnd()*3))
 }
 const ring_=(P,r,h,n,i)=>[P[0]+Math.cos(i/n*6.2832)*r,P[1]+h,P[2]+Math.sin(i/n*6.2832)*r]
 function turn(P,prof,c,n=8){for(let j=0;j<prof.length-1;j++)for(let i=0;i<n;i++){const [h,r]=prof[j],[H,R]=prof[j+1],a=(i+.5)/n*6.2832;out.quad(ring_(P,r,h,n,i),ring_(P,r,h,n,i+1),ring_(P,R,H,n,i+1),ring_(P,R,H,n,i),c,0,seed,null,null,null,null,null,[Math.cos(a)*(H-h)+1e-4,r-R+1e-4,Math.sin(a)*(H-h)])}}
 function jar(P,h){turn(P,[[0,h*.3],[h*.45,h*.46],[h*.8,h*.36],[h*.86,h*.3],[h*.88,h*.36],[h*.96,h*.3],[h,.01]],0x4a2e22)}
 function pot(P,h,g,c,rnd){turn(P,[[0,h*.34],[h,h*.5],[h,.01]],c);const n=20+rnd()*14|0,H0=.12+rnd()*.3,sp=.1+rnd()*.13,fl=rnd()<.3?[0xd86a7a,0xe8c24a,0xe9e4da,0xb05a9a][rnd()*4|0]:0;for(let i=0;i<n;i++){const a=i*2.4,u=(i+.5)/n,r=sp*Math.sqrt(Math.sin(u*2.9)+.05),H=h+.02+H0*u,b=[P[0]+Math.cos(a)*r,P[1]+H,P[2]+Math.sin(a)*r],s=.018+rnd()*.022,l=.05+rnd()*.06,x=Math.cos(a),z=Math.sin(a),y=.02+u*.07;out.quad([P[0]+x*r*.35,P[1]+H-.05,P[2]+z*r*.35],[b[0]-z*s,b[1],b[2]+x*s],[b[0]+x*l,b[1]+y-.03,b[2]+z*l],[b[0]+z*s,b[1],b[2]-x*s],fl&&i%4===0?fl:shade_(g,.7+rnd()*.6),0,seed,null,null,null,null,null,[x*.5,1,z*.5])}}
 function post(u,v,Y,H,r,c,n=near?8:5){
  const p=(i,q)=>at(u+Math.cos(i/n*6.2832)*r,q,v+Math.sin(i/n*6.2832)*r)
  for(let i=0;i<n;i++){const a=(i+.5)/n*6.2832;out.quad(p(i,Y),p(i+1,Y),p(i+1,Y+H),p(i,Y+H),c,0,seed,null,null,null,null,null,dir(Math.cos(a),0,Math.sin(a)))}
 }
 function roof(w,d,Y,rise,over,gable,ridgeStyle=look==='kr'?1:0){
  if(fine)tiles(w,d,Y,rise,over,gable)
  // 낮은 쪽은 완만하고 용마루로 갈수록 가팔라지며 네 귀가 들린다
  const N=near?hanok?16:26:hanok?5:10,M=near?7:hanok?3:4,X=w/2+over,Z=d/2+over,ridge=Math.max(.4,(w-d)/2+d*(gable?.34:.0)+.2)
  const g=gable?.52:1,prof=t=>rise*(.42*t+.58*t*t),lift=(a,t)=>Math.pow(Math.abs(a),5)*.11*Math.min(5,rise)*(1-t)
  for(const s of [1,-1]){
   // 앞뒤 지붕면. 팔작이면 위쪽은 박공 폭 그대로 올라간다.
   const P=(a,t)=>{const k=gable?Math.min(1,t/g):t;return at(a*(X+(ridge-X)*k),Y+prof(t)+lift(a,t),s*Z*(1-t))}
   for(let j=0;j<M;j++)for(let i=0;i<N;i++){
    const a=i/N*2-1,b=(i+1)/N*2-1,t=j/M,q=(j+1)/M,l=Math.hypot(Z,rise)
    out.quad(P(a,t),P(b,t),P(b,q),P(a,q),L.tile,K.pantile,seed,[a*X,t*l],[b*X,t*l],[b*X,q*l],[a*X,q*l],null,dir(0,.7,s))
    if(!j){const dn=p=>[p[0],p[1]-.17,p[2]],W=(e)=>at(e*w/2,Y-.12,s*d/2);out.quad(dn(P(a,0)),dn(P(b,0)),P(b,0),P(a,0),0x3a3632,0,seed);out.quad(dn(P(a,0)),dn(P(b,0)),W(b),W(a),L.band?0x4f7a62:hanok?L.plaster:L.wood,L.band?K.dancheong:hanok?0:K.siding,seed,null,null,null,null,null,[0,-1,0])}
   }
   // 옆면
   const Q=(a,t)=>at(s*(X+(ridge-X)*Math.min(1,t/g)),Y+prof(t)+lift(a,t),a*Z*(1-t))
   const n=Math.max(4,N*d/w|0),m=gable?Math.max(2,Math.round(M*g)):M
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const a=i/n*2-1,b=(i+1)/n*2-1,t=j/m*g,q=(j+1)/m*g,l=Math.hypot(X-ridge,rise)
    out.quad(Q(a,t),Q(b,t),Q(b,q),Q(a,q),L.tile,K.pantile,seed,[a*Z,t*l],[b*Z,t*l],[b*Z,q*l],[a*Z,q*l],null,dir(s,.7,0))
    if(!j){const dn=p=>[p[0],p[1]-.17,p[2]],V=e=>at(s*w/2,Y-.12,e*d/2);out.quad(dn(Q(a,0)),dn(Q(b,0)),Q(b,0),Q(a,0),0x3a3632,0,seed);out.quad(dn(Q(a,0)),dn(Q(b,0)),V(b),V(a),L.band?0x4f7a62:hanok?L.plaster:L.wood,L.band?K.dancheong:hanok?0:K.siding,seed,null,null,null,null,null,[0,-1,0])}
   }
   if(gable){const u=s*(ridge-.25),z=Z*(1-g);out.tri(at(u,Y+prof(g),z),at(u,Y+prof(g),-z),at(u,Y+rise,0),L.band?L.wood:L.plaster,K.siding,seed,null,null,null,null,dir(s,0,0))}
   // 추녀마루
   for(const e of [1,-1])for(let j=0;j<M;j++){const p=(t)=>{const k=gable?Math.min(1,t/g):t;return [e*(X+(ridge-X)*k),Y+prof(t)+lift(1,t),s*Z*(1-t)]},[a,b,c]=p(j/M),[A,B,C]=p((j+1)/M),r=.16
    out.quad(at(a-r,b+.02,c),at(A-r,B+.02,C),at(A,B+.36,C),at(a,b+.36,c),L.tile,0,seed);out.quad(at(a+r,b+.02,c),at(A+r,B+.02,C),at(A,B+.36,C),at(a,b+.36,c),L.tile,0,seed)}
  }
  // 용마루: 기와를 포개 쌓고 끝이 살짝 들린다
  const sag=q=>.16*Math.pow(Math.abs(q),2.4)*Math.min(1.6,rise),R_=ridge+.12,nr=near?8:3,rw=hanok?.3:.4,rows=near?hanok?4:6:1,rh=hanok?.34:.62
  for(let i=0;i<nr;i++){const a=i/nr*2-1,b=(i+1)/nr*2-1,p=(e,h,v)=>at(e*R_,Y+rise-.14+sag(e)+h,v)
   for(const s of [1,-1])for(let j=0;j<rows;j++){const h0=rh*j/rows,h1=rh*(j+1)/rows,o0=rw/2*(1-.12*j/rows)+(j%2?0:.02),c=ridgeStyle===1&&j>0&&j<rows-1?0xddd8ca:ridgeStyle===2&&j%2?0xcfc9ba:L.tile
    out.quad(p(a,h0,s*o0),p(b,h0,s*o0),p(b,h1,s*o0),p(a,h1,s*o0),c,0,seed,null,null,null,null,null,dir(0,0,s))}
   for(const [A,B] of [[-1,0],[0,1]])out.quad(p(a,rh+(A?0:.1),A*rw*.56),p(b,rh+(A?0:.1),A*rw*.56),p(b,rh+(B?0:.1),B*rw*.56),p(a,rh+(B?0:.1),B*rw*.56),L.tile,0,seed,null,null,null,null,null,dir(0,1,A?-.5:.5))}
  for(const s of [1,-1]){const u=s*(R_+.02),e=Y+rise-.14+sag(1);if(hanok||look==='jp'){box(u,e-.05,0,.1,rh+.16,rw*1.35,L.tile);if(near)box(u+s*.05,e+.08,0,.05,rh*.62,rw*.8,0x6f7274)}
   else{const c=look==='cn'?0xd9a63a:look==='thai'?0xd8b04a:L.tile;for(const [x,y0,w_,h_] of [[0,0,.5,.95],[-.16,.7,.5,.5],[.12,1.1,.24,.42],[-.4,.86,.2,.2]])box(u-s*x,e+y0,0,w_,h_,.34,c)}}
  // 잡상: 궁궐과 중국 전각의 추녀마루 위 작은 상
  if(fine&&/kr|cn/.test(look)&&w>9)for(const s of [1,-1])for(const e of [1,-1])for(let i=0;i<5;i++){const t=.05+i*.045,k=gable?Math.min(1,t/g):t,x=e*(X+(ridge-X)*k),z=s*Z*(1-t),y0=Y+prof(t)+lift(1,t)+.34;box(x,y0,z,.15,.2,.15,shade_(L.tile,1.15));box(x,y0+.2,z,.1,.13,.1,shade_(L.tile,1.25))}
 }
 function tiles(w,d,Y,rise,over,gable){
  const X=w/2+over,Z=d/2+over,ridge=Math.max(.4,(w-d)/2+d*(gable?.34:.0)+.2),g=gable?.52:1,prof=t=>rise*(.42*t+.58*t*t),lift=(a,t)=>Math.pow(Math.abs(a),5)*.11*Math.min(5,rise)*(1-t)
  const pitch=.27,rr=.078,c=L.tile,cl=shade_(L.tile,1.16),end=look==='cn'||look==='thai'?L.tile:shade_(L.tile,1.22)
  for(const s of [1,-1])for(const side of [0,1]){
   const half=side?Z:X,span=side?d:w,n=Math.floor(half/pitch)
   const pt=(x,t)=>{const lim=side?Z*(1-t):X+(ridge-X)*Math.min(1,t/g),a=Math.max(-1,Math.min(1,x/Math.max(.01,lim))),y=Y+prof(t)+lift(a,t);return side?[s*(X+(ridge-X)*Math.min(1,t/g)),y,x]:[x,y,s*Z*(1-t)]}
   const N=side?dir(s,.8,0):dir(0,.8,s),F=side?dir(s,0,0):dir(0,0,s)
   for(let i=-n;i<=n;i++){
    const x=(i+.25)*pitch,ax=Math.abs(x);let te;if(side)te=Math.min(g,1-ax/Z);else te=ax<=ridge?1:g*(X-ax)/(X-ridge)
    if(ax>half-.06||te<.04)continue
    const m=Math.max(1,Math.ceil(te*(span>16?6:5))),q=(o,h,t)=>{const p=pt(x,t);return side?at(p[0],p[1]+h,p[2]+o):at(p[0]+o,p[1]+h,p[2])}
    for(let j=0;j<m;j++){const t=te*j/m,e=te*(j+1)/m,o=j?0:0
     out.quad(q(-rr,.0,t),q(-rr*.5,rr*1.1,t),q(-rr*.5,rr*1.1,e),q(-rr,0,e),c,0,seed,null,null,null,null,null,N)
     out.quad(q(-rr*.5,rr*1.1,t),q(rr*.5,rr*1.1,t),q(rr*.5,rr*1.1,e),q(-rr*.5,rr*1.1,e),cl,0,seed,null,null,null,null,null,N)
     out.quad(q(rr*.5,rr*1.1,t),q(rr,.0,t),q(rr,0,e),q(rr*.5,rr*1.1,e),c,0,seed,null,null,null,null,null,N)}
    // 수막새와 암막새
    const p=pt(x,0),w_=(o,h,z)=>side?at(p[0]+s*z,p[1]+h,p[2]+o):at(p[0]+o,p[1]+h,p[2]+s*z)
    for(let k=0;k<8;k++){const A=k/8*6.2832,B=(k+1)/8*6.2832,C=a=>w_(Math.cos(a)*rr*1.06,rr*.2+Math.sin(a)*rr*1.06,.03);out.tri(w_(0,rr*.2,.035),C(A),C(B),end,0,seed,null,null,null,null,F)}
    out.quad(w_(rr,.02,.02),w_(pitch-rr,.02,.02),w_(pitch-rr*1.5,-.10,.03),w_(rr*1.5,-.10,.03),shade_(c,.9),0,seed,null,null,null,null,null,F)
   }
   // 서까래와 마구리. 큰 전각은 부연까지 두 겹
   const gap=look==='jp'?.3:hanok?.46:.36,k=Math.floor(span/gap),oth=side?w/2:d/2,rw=hanok?.055:.075,wc=L.band?0x3f7560:L.wood,ec=L.band?0xb5573c:shade_(L.wood,1.5)
   for(let i=0;i<=k;i++){const x=(i/k-.5)*span,a=x/half,E=over-.16,b=(o,h,x_)=>side?at(s*(oth+o),Y+h,x+x_):at(x+x_,Y+h,s*(oth+o)),h0=-.2,h1=-.27+lift(a,0)*.9
    for(const [L0,L1,ha,hb,rw_] of small?[[0,E,h0,h1,rw]]:[[0,E*.72,h0-.05,h0-.07+lift(a,0)*.6,rw],[E*.55,E+.05,h0+.04,h1+.08,rw*.75]]){
     for(const o of [1,-1])out.quad(b(L0,ha-rw_,o*rw_),b(L1,hb-rw_,o*rw_),b(L1,hb+rw_,o*rw_),b(L0,ha+rw_,o*rw_),wc,0,seed,null,null,null,null,null,side?dir(0,0,o):dir(o,0,0))
     out.quad(b(L0,ha-rw_,-rw_),b(L0,ha-rw_,rw_),b(L1,hb-rw_,rw_),b(L1,hb-rw_,-rw_),shade_(wc,.8),0,seed,null,null,null,null,null,[0,-1,0])
     out.quad(b(L1,hb-rw_,-rw_),b(L1,hb-rw_,rw_),b(L1,hb+rw_,rw_),b(L1,hb+rw_,-rw_),ec,0,seed,null,null,null,null,null,F)}
   }
  }
 }
 const small=hanok||Math.min(W0,D0)<6
 if(hanok){home();return}
 const plinth=hanok?.45:small?.5:Math.min(1.5,.5+h*.06),over=hanok?.95:Math.min(4.2,.9+Math.min(W0,D0)*.09)
 let w=W0-(small?.2:1),d=D0-(small?.2:1),Y=y+plinth
 box(0,y-drop,0,W0+(small?.3:1),drop+plinth,D0+(small?.3:1),L.stone,K.stone)
 if(!small)for(let i=0;i<4;i++)for(const s of [1,-1])box(0,y-.6,s*(D0/2+.6+.3*i),Math.min(6,W0*.24),.6+plinth*(1-(i+1)/5),.32,0xc4bcab)
 const total=h-plinth
 for(let l=0;l<levels;l++){
  const share=total/levels,last=l===levels-1,wallH=Math.max(1.9,share*(levels>2?.52:levels===2?(last?.36:.5):h>14?.42:last?.5:.62)),rise=last?Math.max(1.1,share-wallH):Math.max(.8,(share-wallH)*1.25)
  const bw=hanok?2.5:3.1,nu=Math.max(1,Math.round(w/bw)),nv=Math.max(1,Math.round(d/bw)),r=hanok?.1:Math.min(.3,.12+h*.012)
  const band=L.band?Math.min(1.1,wallH*.24):.22,H=wallH-band
  box(0,Y+.02,0,w-.5,wallH,d-.5,L.plaster)
  for(let f=0;f<4;f++){
   const side=f>1,s=f%2?-1:1,n=side?nv:nu,len=side?d:w,oth=(side?w:d)/2
   const put=(a,b,y0,y1,out_,c,k,uvw)=>{
    const A=side?at(s*(oth+out_),y0,-s*a):at(a*s,y0,s*(oth+out_)),B=side?at(s*(oth+out_),y0,-s*b):at(b*s,y0,s*(oth+out_)),C=[B[0],y1,B[2]],E=[A[0],y1,A[2]]
    out.quad(A,B,C,E,c,k,seed,[a,y0-Y],[b,y0-Y],[b,y1-Y],[a,y1-Y],null,side?dir(s,0,0):dir(0,0,s))}
   for(let i=0;i<=n;i++){const a=(i/n-.5)*len;side?post(s*oth,a,Y,wallH,r,L.wood):post(a,s*oth,Y,wallH,r,L.wood)}
   for(let i=0;i<n;i++){
    const a=(i/n-.5)*len+r,b=((i+1)/n-.5)*len-r,mid=Math.abs(i-(n-1)/2)<n*.36,open=!side&&(s>0||hanok)&&mid
    if(open||(!side&&!hanok)||levels>1&&l>0&&i%2===0){
     const c=2+Math.round((b-a)/1.3),y1=Y+H*.92;put(a,b,Y+.05,Y+H*.27,-.1,L.wood,K.siding)
     for(let q=0;q<c;q++){const e=a+(b-a)*q/c,g=a+(b-a)*(q+1)/c;put(e+.05,g-.05,Y+H*.29,y1,-.12,L.lattice,K.lattice);if(near){put(e,e+.06,Y+.05,y1,-.06,L.wood,0);put(g-.06,g,Y+.05,y1,-.06,L.wood,0)}}
     put(a,b,Y+H*.255,Y+H*.3,-.05,L.wood,0);put(a,b,y1,Y+H,-.05,L.wood,0)
    }else{
     put(a,b,Y,Y+H,-.14,look==='cn'||look==='tw'?L.plaster:side&&look==='kr'?0xb98a5c:L.plaster,K.plaster);put(a,b,Y+H*.48,Y+H*.55,-.08,L.wood,0);put(a,b,Y,Y+.18,-.06,L.wood,0)
     if(hanok&&i%2){put(a+.5,b-.5,Y+H*.58,Y+H*.92,-.07,L.lattice,K.lattice)}
    }
   }
   put(-len/2,len/2,Y+H,Y+wallH,.04,L.band?0x4f7a62:L.wood,L.band||0)
   // 공포
   if(!small&&near){const m=Math.round(len/(L.band?.95:1.55));for(let i=0;i<=m;i++){const a=(i/m-.5)*len;for(let q=0;q<3;q++){const e=.24+q*.34,c=L.band?[0x2f6b58,0xa84a30,0x3a6b8a][q]:L.wood;side?box(s*(oth+e*.6),Y+wallH-.72+q*.26,a,e*1.3,.17,.24+q*.12,c,0,true):box(a,Y+wallH-.72+q*.26,s*(oth+e*.6),.24+q*.12,.17,e*1.3,c,0,true)}}}
  }
  roof(w,d,Y+wallH,rise,over*(last?1:.92),last&&w>d*1.12&&look!=='jp'||last&&look==='jp'&&w>d*1.1)
  if(!last&&levels===2)box(0,Y+wallH-.1,0,w*.8-.5,share-wallH+.3,d*.74-.5,L.wood,K.siding)
  Y+=share;const cut=levels>2?.9:.8;if(!last){w*=cut;d*=levels>2?cut:.74}
 }
 if(levels>2){const n=9,H=h*.24;box(0,Y,0,.9,.5,.9,0x5f6b62);post(0,0,Y,H,.1,0xc79a45);for(let i=0;i<n;i++){const r=.62-i*.045;post(0,0,Y+H*(.16+i*.075),.12,r,0xc79a45,10)}}
}

// 꺾이거나 마당을 두른 채: 변마다 기둥, 창살, 처마를 세운다
export function gallery(out,rings,y,h,look='kr',{drop=2,seed=.4,tile,near=true}={}){
 const L={...LOOK[look]};if(tile!=null&&tile>=0)L.tile=tile
 const pl=.5,wall=Math.max(2.2,h*.66),Y=y+pl,R=rings.map((r,i)=>{const c=clean(r);return c&&(i?c.slice().reverse():c)}).filter(Boolean),tops=[]
 if(!R[0])return
 const rise=Math.max(1,h-pl-wall),A=R.map(r=>Math.abs(r.reduce((s,a,i)=>{const b=r[(i+1)%r.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2)),per=R.reduce((s,r)=>s+r.reduce((q,a,i)=>{const b=r[(i+1)%r.length];return q+Math.hypot(a[0]-b[0],a[1]-b[1])},0),0),deep=Math.min(3.4,(A[0]-A.slice(1).reduce((s,a)=>s+a,0))/per*.9)
 for(const r of R){
  const n=r.length,shift=d=>r.map((b,i)=>{const a=r[(i+n-1)%n],c=r[(i+1)%n];let x1=b[0]-a[0],z1=b[1]-a[1],x2=c[0]-b[0],z2=c[1]-b[1];const l1=Math.hypot(x1,z1)||1,l2=Math.hypot(x2,z2)||1;x1/=l1;z1/=l1;x2/=l2;z2/=l2;const nx=z1+z2,nz=-x1-x2,l=nx*nx+nz*nz;if(l<.08)return [b[0]+z1*d,b[1]-x1*d];const k=Math.min(2/l,1.5);return [b[0]+nx*d*k,b[1]+nz*d*k]}),eave=shift(1.15),crown=shift(-deep);tops.push(crown)
  for(let i=0;i<n;i++){
   const a=r[i],b=r[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.2)continue
   const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,N=[uz,0,-ux],p=(s,o,q)=>[a[0]+ux*s+uz*o,q,a[1]+uz*s-ux*o]
   const face=(s,e,q,t,o,c,k)=>out.quad(p(s,o,q),p(e,o,q),p(e,o,t),p(s,o,t),c,k,seed,[s,q-Y],[e,q-Y],[e,t-Y],[s,t-Y],null,N)
   face(-.1,l+.1,y-drop,Y,.35,L.stone,K.stone);out.quad(p(-.1,.35,Y),p(l+.1,.35,Y),p(l+.1,-.2,Y),p(-.1,-.2,Y),L.stone,0,seed,null,null,null,null,null,[0,1,0])
   face(0,l,Y,Y+wall,0,L.plaster,K.plaster)
   const m=Math.max(1,Math.round(l/3.2)),lat=l>3
   for(let j=0;j<m;j++){const s=j/m*l,e=(j+1)/m*l;face(s-.14,s+.14,Y,Y+wall,.14,L.wood,0);if(lat&&(j+i)%3<2){const c=near?4:2;for(let k=0;k<c;k++)face(s+.25+(e-s-.5)*k/c+.04,s+.25+(e-s-.5)*(k+1)/c-.04,Y+wall*.27,Y+wall*.8,.06,L.lattice,K.lattice);face(s+.2,e-.2,Y+wall*.22,Y+wall*.27,.09,L.wood,0);face(s+.2,e-.2,Y+.05,Y+wall*.22,.05,L.wood,K.siding)}else face(s+.2,e-.2,Y+wall*.46,Y+wall*.52,.07,L.wood,0)}
   face(l-.14,l+.14,Y,Y+wall,.14,L.wood,0);face(0,l,Y+wall*.86,Y+wall,.1,L.band?0x4f7a62:L.wood,L.band||0)
   const E=eave[i],F=eave[(i+1)%n],C=crown[i],G=crown[(i+1)%n],q=Y+wall-.15,t=Y+wall+rise,len=Math.hypot(1.15+deep,rise)
   out.quad([E[0],q,E[1]],[F[0],q,F[1]],[G[0],t,G[1]],[C[0],t,C[1]],L.tile,K.pantile,seed,[0,0],[l,0],[l,len],[0,len],null,[uz,1,-ux])
   out.quad([E[0],q-.18,E[1]],[F[0],q-.18,F[1]],[F[0],q,F[1]],[E[0],q,E[1]],0x3a3632,0,seed,null,null,null,null,null,N)
   out.quad([E[0],q-.18,E[1]],[F[0],q-.18,F[1]],p(l,0,Y+wall),p(0,0,Y+wall),L.band?0x4f7a62:L.wood,L.band?K.dancheong:K.siding,seed,null,null,null,null,null,[0,-1,0])
  }
 }
 cover(out,tops,Y+wall+rise,L.tile,K.pantile,seed)
}
