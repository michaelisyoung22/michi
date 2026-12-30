import {K,obb} from './arch.js'
// 동아시아 목조 건물: 기단, 기둥, 창살, 단청 띠, 공포, 휘어진 기와지붕. 평면 크기는 지도, 부재 모양은 양식에 따른 추정이다.
const LOOK={
 kr:{wood:0x7c3322,rail:0x9a4a30,tile:0x43474b,plaster:0xe6ddc8,lattice:0x3f6b54,band:K.dancheong,stone:0xb9b1a2},
 jp:{wood:0x4a3526,rail:0x5b4331,tile:0x5a5f63,plaster:0xe9e4d8,lattice:0x3f2f24,band:0,stone:0xa8a296},
 vermilion:{wood:0xa8432e,rail:0xa8432e,tile:0x4f6b5c,plaster:0xefe9dc,lattice:0x3d6b52,band:0,stone:0xb3ada0},
 cn:{wood:0x9c2e22,rail:0x9c2e22,tile:0xc08a35,plaster:0xb0402e,lattice:0x7a2a1e,band:K.dancheong,stone:0xd3cfc4},
 tw:{wood:0x9c2e22,rail:0x9c2e22,tile:0xb5642f,plaster:0xb0402e,lattice:0x7a2a1e,band:K.dancheong,stone:0xb9b1a2},
 hanok:{wood:0x6b4a33,rail:0x6b4a33,tile:0x494d51,plaster:0xece6d8,lattice:0x6b4a33,band:0,stone:0xa39b8e}
}
export function hall(out,ring,y,h,look='kr',{levels=1,drop=2,near=true,seed=.4,tile,wood}={}){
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
 function post(u,v,Y,H,r,c,n=near?8:5){
  const p=(i,q)=>at(u+Math.cos(i/n*6.2832)*r,q,v+Math.sin(i/n*6.2832)*r)
  for(let i=0;i<n;i++){const a=(i+.5)/n*6.2832;out.quad(p(i,Y),p(i+1,Y),p(i+1,Y+H),p(i,Y+H),c,0,seed,null,null,null,null,null,dir(Math.cos(a),0,Math.sin(a)))}
 }
 function roof(w,d,Y,rise,over,gable){
  // 낮은 쪽은 완만하고 용마루로 갈수록 가팔라지며 네 귀가 들린다
  const N=near?hanok?16:26:hanok?5:10,M=near?7:hanok?3:4,X=w/2+over,Z=d/2+over,ridge=Math.max(.4,(w-d)/2+d*(gable?.34:.0)+.2)
  const g=gable?.52:1,prof=t=>rise*(.42*t+.58*t*t),lift=(a,t)=>Math.pow(Math.abs(a),5)*.11*Math.min(5,rise)*(1-t)
  for(const s of [1,-1]){
   // 앞뒤 지붕면. 팔작이면 위쪽은 박공 폭 그대로 올라간다.
   const P=(a,t)=>{const k=gable?Math.min(1,t/g):t;return at(a*(X+(ridge-X)*k),Y+prof(t)+lift(a,t),s*Z*(1-t))}
   for(let j=0;j<M;j++)for(let i=0;i<N;i++){
    const a=i/N*2-1,b=(i+1)/N*2-1,t=j/M,q=(j+1)/M,l=Math.hypot(Z,rise)
    out.quad(P(a,t),P(b,t),P(b,q),P(a,q),L.tile,K.pantile,seed,[a*X,t*l],[b*X,t*l],[b*X,q*l],[a*X,q*l],null,dir(0,.7,s))
    if(!j){const dn=p=>[p[0],p[1]-.17,p[2]],W=(e)=>at(e*w/2,Y-.12,s*d/2);out.quad(dn(P(a,0)),dn(P(b,0)),P(b,0),P(a,0),0x3a3632,0,seed);out.quad(dn(P(a,0)),dn(P(b,0)),W(b),W(a),L.band?0x4f7a62:L.wood,L.band?K.dancheong:K.siding,seed,null,null,null,null,null,[0,-1,0])}
   }
   // 옆면
   const Q=(a,t)=>at(s*(X+(ridge-X)*Math.min(1,t/g)),Y+prof(t)+lift(a,t),a*Z*(1-t))
   const n=Math.max(4,N*d/w|0),m=gable?Math.max(2,Math.round(M*g)):M
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const a=i/n*2-1,b=(i+1)/n*2-1,t=j/m*g,q=(j+1)/m*g,l=Math.hypot(X-ridge,rise)
    out.quad(Q(a,t),Q(b,t),Q(b,q),Q(a,q),L.tile,K.pantile,seed,[a*Z,t*l],[b*Z,t*l],[b*Z,q*l],[a*Z,q*l],null,dir(s,.7,0))
    if(!j){const dn=p=>[p[0],p[1]-.17,p[2]],V=e=>at(s*w/2,Y-.12,e*d/2);out.quad(dn(Q(a,0)),dn(Q(b,0)),Q(b,0),Q(a,0),0x3a3632,0,seed);out.quad(dn(Q(a,0)),dn(Q(b,0)),V(b),V(a),L.band?0x4f7a62:L.wood,L.band?K.dancheong:K.siding,seed,null,null,null,null,null,[0,-1,0])}
   }
   if(gable){const u=s*(ridge-.25),z=Z*(1-g);out.tri(at(u,Y+prof(g),z),at(u,Y+prof(g),-z),at(u,Y+rise,0),L.band?L.wood:L.plaster,K.siding,seed,null,null,null,null,dir(s,0,0))}
   // 추녀마루
   for(const e of [1,-1])for(let j=0;j<M;j++){const p=(t)=>{const k=gable?Math.min(1,t/g):t;return [e*(X+(ridge-X)*k),Y+prof(t)+lift(1,t),s*Z*(1-t)]},[a,b,c]=p(j/M),[A,B,C]=p((j+1)/M),r=.16
    out.quad(at(a-r,b+.02,c),at(A-r,B+.02,C),at(A,B+.36,C),at(a,b+.36,c),L.tile,0,seed);out.quad(at(a+r,b+.02,c),at(A+r,B+.02,C),at(A,B+.36,C),at(a,b+.36,c),L.tile,0,seed)}
  }
  box(0,Y+rise-.12,0,ridge*2+.3,.52,.36,look==='kr'||hanok?0xd9d4c6:L.tile);box(0,Y+rise+.38,0,ridge*2+.4,.14,.46,L.tile)
  for(const s of [1,-1])box(s*(ridge+.05),Y+rise+.2,0,.34,.85,.4,look==='cn'?0xd9a63a:L.tile)
 }
 const small=hanok||Math.min(W0,D0)<6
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
