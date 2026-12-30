import * as T from 'three'

// 건물 윤곽과 높이에서 실제로 파인 창, 창틀, 창대, 층 띠, 코니스, 난간벽, 옥상 설비를 형상으로 만든다.
// 윤곽·높이는 지도 자료이고 외피·창·설비의 모양은 도시별 양식에 따른 추정이다.
// surf = (가로 m, 세로 m, 재질 번호, 난수). fen = (칸 폭, 창 폭 비율, 창 아래 비율, 창 위 비율) 은 형상 없이 셰이더로 창을 그리는 벽에만 쓴다.
export const K={plain:0,brick:1,plaster:2,stone:3,metal:4,sheet:5,pantile:6,glass:7,siding:8,tile:9,curtain:10,shutter:11,bars:12,shop:13,timber:14,lattice:15,dancheong:16,pave:17,ttisal:18,wanja:19,grid:20}
export const FLOOR=3.3
const GLSL_HEAD=`
varying vec4 vSurf;varying vec4 vFen;varying vec3 vWorldN,vEyeLocal;
uniform float darkness;
float h21(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float line(float x,float w,float fw){float d=abs(fract(x-.5)-.5);float a=clamp(fw,0.,1.);return mix(1.-smoothstep(w,w+a+1e-4,d),2.*w,smoothstep(.25,.7,a));}
vec3 skyAt(vec3 r){float y=clamp(r.y,0.,1.);vec3 c=mix(vec3(.66,.80,.93),vec3(.17,.38,.70),pow(y,.55));
 float az=atan(r.z,r.x)*9.;float sky=.05+.17*h2(vec2(floor(az),3.))*step(.25,h2(vec2(floor(az),8.)));
 return mix(c,vec3(.20,.21,.22),(1.-smoothstep(sky-.01,sky+.01,r.y))*.85)*mix(1.,.12,darkness);}
vec3 coat(vec3 c,float k,vec2 p,vec2 w,float seed,inout float bump){
 float broad=vn(p*.35+seed*37.),fine=vn(p*2.3+seed*11.);
 if(k<.5)return c*(.97+.06*broad);
 if(k<1.5){ // 벽돌: 켜 7.2 cm, 길이 22 cm
  vec2 q=p/vec2(.225,.075);float row=floor(q.y);q.x+=.5*mod(row,2.);vec2 f=w/vec2(.225,.075);
  float id=h2(vec2(floor(q.x),row)+seed*91.),near=1.-smoothstep(.35,1.1,f.y);
  float mortar=max(line(q.y,.075,f.y),line(q.x,.028,f.x)*near);
  float course=line(p.y/.9,.012,w.y/.9);
  c*=mix(1.,.82+.34*id,near)*(.93+.13*broad);
  c=mix(c,c*.62+.035,mortar*.62*(1.-.4*smoothstep(1.,4.,f.y)));
  c*=1.-.16*course;bump=mortar*near;return c;}
 if(k<2.5){c*=.93+.1*broad;c*=1.-.07*smoothstep(.62,.9,vn(vec2(p.x*2.6,p.y*.16)+seed*5.));return c;}
 if(k<3.5){vec2 q=p/vec2(.95,.46);float row=floor(q.y);q.x+=.5*mod(row,2.);vec2 f=w/vec2(.95,.46);
  float m=max(line(q.y,.014,f.y),line(q.x,.008,f.x));c*=(.9+.2*mix(.5,h2(vec2(floor(q.x),row)+seed*7.),1.-smoothstep(.3,1.,f.y)))*(.95+.1*fine);bump=m;return c*(1.-.34*m);}
 if(k<4.5){float f=w.x/.2;float a=mix(sin(p.x/.2*6.2832),0.,smoothstep(.3,.9,f));return c*(.9+.17*a)*(.93+.12*vn(vec2(p.x*1.4,p.y*.2)+seed*9.));}
 if(k<5.5){float m=max(line(p.x/1.25,.012,w.x/1.25),.0);return c*(.92+.13*broad)*(1.-.42*m)*(.97+.05*fine);}
 if(k<6.5){vec2 q=p/vec2(.27,.31);vec2 f=w/vec2(.27,.31);float n=1.-smoothstep(.4,1.,max(f.x,f.y));
  float r=mix(.5,fract(q.y),n),a=mix(0.,sin(q.x*6.2832),n);return c*(.72+.36*r+.16*a)*mix(1.,.9+.2*h2(floor(q)+seed*3.),n)*(.93+.12*broad);}
 if(k<8.5&&k>7.5){float f=w.y/.19;return c*(1.-.36*line(p.y/.19,.06,f))*(.95+.08*mix(.5,h2(vec2(floor(p.y/.19),seed*40.)),1.-smoothstep(.3,1.,f)));}
 if(k<9.5){vec2 q=p/vec2(.24,.075);vec2 f=w/vec2(.24,.075);float m=max(line(q.y,.05,f.y),line(q.x,.02,f.x)*(1.-smoothstep(.25,.8,f.y)));return c*(.95+.08*broad)*(1.-.17*m)*(.96+.09*mix(.5,h2(floor(q)),1.-smoothstep(.3,1.,f.y)));}
 if(k<11.5&&k>10.5){float f=w.y/.11;return c*(.84+.24*mix(.5,fract(p.y/.11),1.-smoothstep(.4,1.,f)));}
 if(k>13.5&&k<14.5){float n=vn(vec2(p.x*18.,p.y*1.1)+seed*5.);return c*(.82+.3*n);}
 if(k>14.5&&k<15.5){vec2 q=p/vec2(.13,.13),f=w/.13;float m=max(line(q.x,.13,f.x),line(q.y,.13,f.y));return mix(vec3(.66,.60,.48),c,m);}
 if(k>17.5&&k<18.5){vec2 q=vec2(p.x/.085,p.y/.05),f=w/vec2(.085,.05);float g=step(fract(p.y/.56),.27);float m=max(line(q.x,.16,f.x),g*line(q.y,.18,f.y));return mix(vec3(.70,.64,.52),c,m);}
 if(k>18.5&&k<19.5){vec2 q=p/.115,f=w/.115,i=floor(q);float o=mod(i.x+2.*i.y,5.),a=line(q.x,.10,f.x)*step(.5,mod(i.x+floor(i.y*.5),3.)),b=line(q.y,.10,f.y)*step(.5,mod(i.y+floor(i.x*.5)+1.,3.));return mix(vec3(.70,.64,.52),c,max(a,b));}
 if(k>15.5&&k<16.5){vec2 q=p/vec2(.62,.62);float f=max(w.x,w.y)/.62;float a=fract(q.x+floor(q.y)*.5),b=fract(q.y);vec3 t=mix(vec3(.10,.30,.24),mix(vec3(.55,.13,.07),mix(vec3(.10,.16,.36),vec3(.72,.55,.25),step(.8,a)),step(.62,a)),step(.42,a));t*=.75+.5*step(.12,b)*step(b,.88);return mix(t,vec3(.18,.24,.2),smoothstep(.5,1.4,f));}
 if(k>16.5&&k<17.5){vec2 q=p/vec2(.3,.3),f=w/.3;float m=max(line(q.x,.022,f.x),line(q.y,.022,f.y));return c*(.9+.18*mix(.5,h2(floor(q)),1.-smoothstep(.3,1.,f.x)))*(1.-.34*m)*(.94+.1*broad);}
 return c;}
vec3 pane(vec2 p,vec3 nW,vec3 toEye,float seed,inout vec3 emit){
 // 어두운 실내, 커튼, 하늘 반사
 vec3 r=reflect(-toEye,nW);float fr=.09+.75*pow(1.-clamp(dot(nW,toEye),0.,1.),4.);
 vec3 room=mix(vec3(.022,.03,.04),vec3(.07,.075,.075),h21(vec2(seed*61.,seed*17.)));
 float drape=step(.56,seed)*step(fract(seed*7.3)*.9,p.y);room=mix(room,vec3(.42,.4,.36)*(.8+.2*sin(p.x*70.)),drape*.7);
 vec3 s=skyAt(r);emit+=s*fr*.8;
 emit+=darkness*step(.52,fract(seed*13.7))*mix(vec3(1.,.62,.27),vec3(.7,.83,1.),step(.86,fract(seed*5.1)))*.62*(1.-.4*drape);
 return room;}
`
const BODY=`#include <color_fragment>
 float kind=vSurf.z,sd=vSurf.w,bump=0.;vec2 P=vSurf.xy,W=max(fwidth(P),vec2(1e-5));
 vec3 nW=normalize(vWorldN),eyeW=normalize(vEyeLocal);if(!gl_FrontFacing)nW=-nW;
 vec3 emit=vec3(0.);
 if(kind>19.5){
  // 형상 없이 그리는 창. 시선 방향으로 유리를 뒤로 밀어 벽 두께가 보인다.
  float wk=kind-20.;vec2 B=vec2(vFen.x,${FLOOR.toFixed(2)}),q=P/B,f=W/B,id=floor(q),c=fract(q);
  vec3 up=vec3(0.,1.,0.),tang=normalize(cross(up,nW)+1e-5);
  float cs=max(dot(eyeW,nW),.12);vec2 push=vec2(dot(eyeW,tang),eyeW.y)/cs*.2/B;push=clamp(push,-.16,.16);
  vec2 lo=vec2(.5-vFen.y*.5,vFen.z),hi=vec2(.5+vFen.y*.5,vFen.w),a=max(f*.7,vec2(.002));
  vec2 m=smoothstep(lo-a,lo+a,c)*(1.-smoothstep(hi-a,hi+a,c));float hole=m.x*m.y;
  vec2 g=c-push;vec2 m2=smoothstep(lo-a,lo+a,g)*(1.-smoothstep(hi-a,hi+a,g));float glassy=hole*m2.x*m2.y;
  float far=smoothstep(.3,.75,max(f.x,f.y)),cover=(hi.x-lo.x)*(hi.y-lo.y);
  float seed=h2(id+sd*97.);
  vec2 e=(g-lo)/(hi-lo);vec2 fw=f/(hi-lo);
  float bar=max(1.-smoothstep(.035,.035+fw.x,min(e.x,1.-e.x)),1.-smoothstep(.03,.03+fw.y,min(e.y,1.-e.y)));
  bar=max(bar,1.-smoothstep(.018,.018+fw.x,abs(e.x-.5)));if(fract(sd*9.7)>.5)bar=max(bar,1.-smoothstep(.015,.015+fw.y,abs(e.y-.68)));
  float street=1.-step(0.,P.y);
  vec3 wall=coat(diffuseColor.rgb,wk,P,W,sd,bump);
  float sill=(1.-smoothstep(.02,.02+f.y,abs(c.y-lo.y+.018)))*step(lo.x-.04,c.x)*step(c.x,hi.x+.04);
  float band=1.-smoothstep(.022,.022+f.y,min(c.y,1.-c.y));
  wall=mix(wall,wall*1.18+.03,sill*(1.-far));wall*=1.-.16*band*(1.-far)*step(.4,fract(sd*3.3));
  vec3 inner=vec3(0.),glass=pane(e,nW,eyeW,seed,inner);
  vec3 frameC=mix(vec3(.055,.06,.065),vec3(.62,.62,.6),step(.55,fract(sd*21.3)));
  vec3 open=mix(wall*.5,mix(glass,frameC,bar),glassy);
  vec3 near=mix(wall,open,hole);vec3 flat_=mix(wall,glass*.8+.02,cover);
  diffuseColor.rgb=mix(near,flat_,far);
  emit+=mix(inner*glassy*(1.-bar),inner*cover,far);
 }else if(kind>9.5&&kind<10.5){
  // 유리 커튼월
  vec2 B=vec2(1.5,${FLOOR.toFixed(2)}),q=P/B,f=W/B;vec2 id=floor(q),c=fract(q);float far=smoothstep(.35,.9,max(f.x,f.y));
  float seed=mix(h2(id+sd*31.),.5,far);vec3 inner=vec3(0.);
  vec3 g=mix(diffuseColor.rgb*.32,pane(c,nW,eyeW,seed*.55,inner),.35)*(.86+.28*seed);
  float m=max(line(q.x,.022,f.x),line(q.y,.03,f.y)),sp=smoothstep(.76,.76+f.y,c.y)*(1.-far)+.22*far;
  vec3 s=skyAt(reflect(-eyeW,nW));emit+=s*(diffuseColor.rgb*.8+.12)*(.42+.2*seed);
  g=mix(g,diffuseColor.rgb*.42,sp*.8);diffuseColor.rgb=mix(g,mix(vec3(.5,.52,.53),vec3(.1),step(.5,fract(sd*3.7))),m*.8);
  emit+=inner*(1.-m)*(1.-sp)*.8;emit*=1.-m*.7;
 }else if(kind>6.5&&kind<7.5){vec3 inner=vec3(0.);diffuseColor.rgb=pane(P,nW,eyeW,sd,inner)*diffuseColor.rgb*1.6;emit+=inner;
 }else if(kind>12.5&&kind<13.5){
  // 1층 유리 안쪽: 시선을 안으로 연장해 바닥, 천장 조명, 안쪽 벽의 진열장을 그린다
  vec3 inner=vec3(0.),tg=normalize(cross(vec3(0.,1.,0.),nW)+1e-5);vec2 dir=vec2(dot(eyeW,tg),-eyeW.y)/max(dot(eyeW,nW),.1);
  float typ=fract(sd*7.13),D=1.7+fract(sd*3.7)*1.2,cl=2.55;vec2 q=P+dir*D;float t=D;vec3 room;float lit=.55;
  vec3 wal=mix(vec3(.36,.27,.19),mix(vec3(.62,.58,.5),vec3(.16,.21,.2),step(.66,typ)),step(.33,typ));
  if(q.y<-.25){t=(-.25-P.y)/dir.y;q=P+dir*t;vec2 fl=vec2(q.x,t);room=mix(vec3(.3,.2,.13),vec3(.42,.4,.37),step(.5,typ))*(.8+.3*h2(floor(fl*vec2(5.,1.2)))) ;lit=.4;}
  else if(q.y>cl){t=(cl-P.y)/dir.y;q=P+dir*t;vec2 e=abs(fract(vec2(q.x,t)*vec2(.8,.9))-.5);float lamp=smoothstep(.16,.1,length(e));room=vec3(.4,.38,.34)*.6;emit+=lamp*vec3(1.,.8,.5)*(.8+darkness);}
  else if(typ<.42){ // 선반에 놓인 물건: 병, 상자, 책
   float sh=.4,row=floor(q.y/sh),fy=fract(q.y/sh)*sh,wd=.07+.13*h2(vec2(row,sd*9.)),c=floor(q.x/wd),fx=fract(q.x/wd),id=h2(vec2(c,row)+sd*31.),ht=sh*(.42+.42*id);
   vec3 col=.5+.42*cos(6.2832*(id*3.+vec3(.0,.33,.6)));col=mix(col,vec3(dot(col,vec3(.33))),.35)*(.55+.5*sin(fx*3.1416));float label=step(.3,fy/ht)*step(fy/ht,.62);col=mix(col,vec3(.85,.8,.7),label*step(.4,fract(id*17.))*.8);
   float bottle=step(.6,h2(vec2(row,sd)));float hw=mix(.44,mix(.4,.14,smoothstep(.55,.75,fy/ht)),bottle);float on=step(fy,ht)*step(abs(fx-.5),hw)*step(.1,fract(id*5.));
   room=mix(wal*(.35+.5*fy/sh),col,on);room=mix(room,vec3(.5,.36,.22),step(sh-.03,fy)+step(abs(fract(q.x/1.3)-.5),.014));lit=.7+.35*smoothstep(sh*.5,sh,fy);}
  else if(typ<.68){ // 옷걸이에 걸린 옷
   float fy=q.y;vec2 g=vec2(q.x/.11,0.);float id=h2(vec2(floor(g.x),sd*13.)),fx=fract(g.x);float len=.85+.35*h2(vec2(floor(g.x/5.),sd));vec3 col=mix(vec3(.75,.7,.62),.42+.35*cos(6.2832*(floor(id*6.)/6.+vec3(.05,.3,.55))),step(.35,id));col*=.62+.5*sin(fx*3.1416)+.08*sin(q.x*140.);
   float grp=step(.18,fract(q.x/1.9)),on=grp*step(1.72-len,fy)*step(fy,1.7);room=mix(wal*(.8+.1*step(fract(q.x/1.9),.17)),col,on);room=mix(room,vec3(.12),step(abs(fy-1.74),.018)*grp);
   float sh2=step(abs(fy-2.12),.016);float bag=step(2.13,fy)*step(fy,2.36)*step(abs(fract(q.x/.42)-.5),.33);room=mix(room,.35+.3*cos(6.2832*(h2(vec2(floor(q.x/.42),sd))+vec3(.0,.2,.4))),bag);room=mix(room,vec3(.45,.33,.2),sh2);
   float tab=step(fy,.42)*step(.3,fract(q.x/1.9));room=mix(room,vec3(.55,.42,.28)*(.8+.3*step(.36,fy)),tab);lit=.75;}
  else{ // 카페: 카운터, 차림판, 등
   float bk=step(mod(floor(q.y/.1),2.)*.5,1.);vec2 b=vec2(q.x/.24+.5*mod(floor(q.y/.08),2.),q.y/.08);float mj=max(step(fract(b.x),.05),step(fract(b.y),.1));room=mix(wal*(.8+.25*h2(floor(b))),wal*.55,mj*bk);
   float cx=fract(q.x/2.4)*2.4;float menu=step(.3,cx)*step(cx,1.5)*step(1.5,q.y)*step(q.y,2.15);float txt=step(.5,fract(q.y/.085))*step(h2(vec2(floor(q.x/.035),floor(q.y/.085))+sd),.55)*step(.38,cx)*step(cx,1.4)*step(1.56,q.y)*step(q.y,2.08);room=mix(room,vec3(.05,.055,.05)+txt*vec3(.55,.52,.45),menu);
   float ctr=step(q.y,.95);room=mix(room,mix(vec3(.38,.25,.15)*(.75+.3*step(.08,fract(q.x/.16))),vec3(.7,.66,.6),step(.89,q.y)),ctr);float cup=step(.95,q.y)*step(q.y,1.07+.18*h2(vec2(floor(q.x/.13),sd)))*step(abs(fract(q.x/.13)-.5),.3)*step(.45,h2(vec2(floor(q.x/.13),sd*3.)));room=mix(room,vec3(.75,.72,.66)*(.6+.4*h2(vec2(floor(q.x/.13),2.))),cup);
   vec2 l=P+dir*(D*.55);vec2 e=vec2(fract(l.x/.95)-.5,(l.y-2.05)/.95);float cord=step(abs(e.x),.008)*step(0.,e.y);room=mix(room,vec3(.06),cord);float sd2=step(length(e*vec2(1.,1.4)),.13)*step(0.,e.y);room=mix(room,vec3(.1,.09,.08),sd2);emit+=smoothstep(.075,.05,length(e+vec2(0.,.02)))*vec3(1.,.78,.45)*(1.-sd2);emit+=exp(-dot(e,e)*26.)*vec3(.35,.22,.1)*.5;lit=.6;}
  float fz=smoothstep(.15,.6,max(W.x,W.y));room=mix(room,wal*.6,fz*.7);
  vec3 g=pane(P,nW,eyeW,.1,inner);diffuseColor.rgb=room*.5;emit+=inner*.62+room*vec3(1.,.86,.66)*lit*(.34+darkness*.75);
 }else if(kind>11.5&&kind<12.5){
  float x=abs(fract(P.x/.12-.5)-.5),f=W.x/.12;if(f<.5){if(x>.13+f*.35)discard;}else if(h21(floor(gl_FragCoord.xy))>.34)discard;
 }else{vec3 c0=diffuseColor.rgb;diffuseColor.rgb=coat(c0,kind,P,W,sd,bump);if(kind>14.5&&kind<15.5||kind>17.5&&kind<19.5)emit+=darkness*max(diffuseColor.rgb-c0*1.1,0.)*vec3(1.1,.72,.36)*step(.35,fract(sd*13.7));}
 if(kind<6.5||kind>19.5)diffuseColor.rgb*=mix(.74,1.,smoothstep(-.3,1.1,P.y+step(3.5,kind)*step(kind,6.5)*9.));
 totalEmissiveRadiance+=emit;
`
export function archMaterial(night,extra={}){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,...extra})
 mat.onBeforeCompile=s=>{
  s.uniforms.darkness=night
  s.vertexShader='attribute vec2 surf;attribute vec4 fen,mark;varying vec4 vSurf,vFen;varying vec3 vWorldN,vEyeLocal;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vSurf=vec4(surf,mark.x,mark.y/255.);vFen=vec4(fen.x*8.5,fen.yzw);vWorldN=normalize(mat3(modelMatrix)*normal);vEyeLocal=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;`)
  s.fragmentShader=GLSL_HEAD+s.fragmentShader.replace('#include <color_fragment>',BODY)
 }
 mat.customProgramCacheKey=()=>'arch'
 return mat
}

const tint=new T.Color()
export function sheet(){
 let cap=4096,n=0,pos=new Float32Array(cap*3),nor=new Int8Array(cap*4),col=new Uint8Array(cap*4),surf=new Float32Array(cap*2),fen=new Uint8Array(cap*4),mark=new Uint8Array(cap*4)
 function grow(){cap*=2;const g=(a,s)=>{const b=new a.constructor(cap*s);b.set(a);return b};pos=g(pos,3);nor=g(nor,4);col=g(col,4);surf=g(surf,2);fen=g(fen,4);mark=g(mark,4)}
 let R=255,G=255,B=255
 // 색은 선형값으로 저장한다(정점색은 변환되지 않는다)
 const paint=(c,m=1)=>{tint.set(c);R=Math.min(255,tint.r*m*255+.5);G=Math.min(255,tint.g*m*255+.5);B=Math.min(255,tint.b*m*255+.5)}
 function vert(p,nx,ny,nz,u,v,k,s,F){
  if(n===cap)grow()
  pos[n*3]=p[0];pos[n*3+1]=p[1];pos[n*3+2]=p[2]
  nor[n*4]=nx*127;nor[n*4+1]=ny*127;nor[n*4+2]=nz*127
  col[n*4]=R;col[n*4+1]=G;col[n*4+2]=B;col[n*4+3]=255
  surf[n*2]=u;surf[n*2+1]=v;mark[n*4]=k;mark[n*4+1]=s*255
  if(F){fen[n*4]=F[0]*30;fen[n*4+1]=F[1]*255;fen[n*4+2]=F[2]*255;fen[n*4+3]=F[3]*255}
  n++
 }
 function tri(a,b,c,color,k=0,s=0,ua,ub,uc,F,want){
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
  let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z);if(l<1e-7)return
  x/=l;y/=l;z/=l
  if(want&&x*want[0]+y*want[1]+z*want[2]<0){tri(a,c,b,color,k,s,ua,uc,ub,F);return}
  if(!ua){
   // 평면 좌표에서 m 단위 좌표를 만든다
   if(Math.abs(y)>.6){ua=[a[0],a[2]];ub=[b[0],b[2]];uc=[c[0],c[2]]}
   else{const h=Math.hypot(x,z)||1,q=p=>[(p[0]*-z+p[2]*x)/h,p[1]];ua=q(a);ub=q(b);uc=q(c)}
  }
  paint(color)
  vert(a,x,y,z,ua[0],ua[1],k,s,F);vert(b,x,y,z,ub[0],ub[1],k,s,F);vert(c,x,y,z,uc[0],uc[1],k,s,F)
 }
 const quad=(a,b,c,d,color,k,s,ua,ub,uc,ud,F,want)=>{tri(a,b,c,color,k,s,ua,ub,uc,F,want);tri(a,c,d,color,k,s,ua,uc,ud,F,want)}
 function mesh(material){
  if(!n)return null
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos.slice(0,n*3),3));g.setAttribute('normal',new T.BufferAttribute(nor.slice(0,n*4),4,true))
  g.setAttribute('color',new T.BufferAttribute(col.slice(0,n*4),4,true));g.setAttribute('surf',new T.BufferAttribute(surf.slice(0,n*2),2))
  g.setAttribute('fen',new T.BufferAttribute(fen.slice(0,n*4),4,true));g.setAttribute('mark',new T.BufferAttribute(mark.slice(0,n*4),4))
  const m=new T.Mesh(g,material);m.castShadow=m.receiveShadow=true;return m
 }
 return {tri,quad,mesh,paint,vert,get count(){return n/3}}
}
export function rng(seed){let s=Math.imul(Math.floor(seed*7919)+77,2654435761)>>>0;return ()=>{s=s+0x6d2b79f5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)]

// 도시권별 외피. [재질, 색들, 비중]
const WALLS={
 kr:[[K.brick,[0x9c4a35,0x8f4332,0xa85a43,0x7f4033,0xa9684c],5],[K.brick,[0x8d857c,0x77706a,0xa59b8e],2],[K.tile,[0xd9cfbd,0xcfc6b8,0xe2dccd,0xb9a78f],3],[K.plaster,[0xdcd5c7,0xe7e1d5,0xc9c2b4,0xd8c8ae],2.4],[K.stone,[0xc9bfb0,0xa9a196],1.6]],
 jp:[[K.tile,[0xd6ccba,0xc4b59d,0xe4ddcf,0xa98a6f,0x8f7460,0xbfc3c1],4.5],[K.plaster,[0xe6e1d6,0xd5cbb9,0xc7c5bf,0xeae6dc],3],[K.siding,[0xcfc4b0,0xa79a88,0x74685c,0xd9d6cd,0x5c6165],2],[K.brick,[0x9c5038,0x87432f],1],[K.stone,[0xb7afa3,0x99938a],1]],
 hk:[[K.tile,[0xd9b99b,0xb9cdbd,0xe0cf9c,0xd7a6a0,0xa9bfd0,0xe6dfcf,0xc7b7a3],5],[K.plaster,[0xdcc9a8,0xa7c2b4,0xe2b7a4,0xcfd3cf,0xe7dcb8],4],[K.stone,[0xb5aca0],1]],
 tw:[[K.tile,[0xcdbfa9,0xb58f76,0xe1dacb,0x9fa6a3,0xa86f5b],5],[K.plaster,[0xd9cfbd,0xc3b8a6,0xb9b3a7],2],[K.brick,[0x9b4a35,0xab5b43],1.6]],
 cn:[[K.brick,[0x8d8a86,0x7a7774,0x9b9690],3],[K.plaster,[0xb14a35,0xdcd2be,0xe8e1d2,0xc6bca9],3],[K.tile,[0xd2c6b2,0xb79f86],2],[K.stone,[0xc4b8a3],2]],
 sea:[[K.plaster,[0xe8c98e,0xf0dfb8,0xb7d3c8,0xe4a994,0x9fc0d2,0xf0e9da,0xdcb5a2,0xc6d3a8],7],[K.tile,[0xd8ceba,0xc9ae90],1.5],[K.brick,[0xa95a41],.7]],
 eu:[[K.stone,[0xdccbaa,0xd3c3a5,0xe3d6bc,0xc9b897],5],[K.plaster,[0xe6cfa2,0xdeb788,0xe9dcc2,0xd79f77,0xefe6d3,0xd8c6a8],4],[K.brick,[0x9e5138,0xb0694c],1]],
 us:[[K.brick,[0x8e4431,0x9e5138,0x7a4133,0xb0785a],4],[K.stone,[0xcdc2ae,0xb8ad9b,0xddd3c0],3.4],[K.plaster,[0xe3dccd,0xd4c6ac,0xe9e4d8],2],[K.tile,[0xbab3a6,0x9c958b],1]],
 me:[[K.stone,[0xd9c198,0xcfb487,0xe2cfa9,0xc6a878],5],[K.plaster,[0xe2cda6,0xd6b98c,0xeadcc0],4]],
 in:[[K.plaster,[0xe5bc8c,0xd98f6d,0xefd9ae,0xc9d6c2,0xe6a59a],5],[K.stone,[0xc47a55,0xd9b98a],3]],
 la:[[K.plaster,[0xe9b44c,0xd8674a,0x5fa3a8,0xe7d3a4,0xc85a4a,0x7fb08a,0xf0e4cc],6],[K.stone,[0xcdb995],2]]
}
const ROOF={kr:[0x5f8f76,0x6c9a80,0x8d8f8c,0xa9a294,0x55806b],jp:[0x9b9c99,0xb0aca2,0x86898a,0x7d9384],hk:[0x9b958a,0x8b8f8c,0xa88f7c],tw:[0x9a9b98,0x5f8f76,0x9c5a48],cn:[0x8d8c88,0xa39c90],sea:[0xa39c90,0xb0563c,0x8f9290],eu:[0x8a8d90,0xa09a90],us:[0x8b8a87,0x6b6b6b,0xb5b0a6],me:[0xcdb68f,0xbba583],in:[0xb7a489,0xa59b8c],la:[0xa79b8a,0xa85b40]}
const TILE={kr:[0x55595c,0x8d3a28,0x47505a],jp:[0x474c53,0x5b5652,0x39424f,0x6d4a3a],hk:[0x5d6a5a],tw:[0x8f4a35,0x59595a],cn:[0x5a5c5c,0x6b6a66],sea:[0xa9502f,0x9c4630,0x7b4a38],eu:[0xa9563a,0xb9694a,0x5d646b,0x8f4a35],us:[0x59595a,0x6a5145,0x454a50],me:[0xb0653f],in:[0xa5583c],la:[0xa9502f,0xb96242]}
const FRAME={kr:[0x24282b,0xe6e4de,0x3b3f42],jp:[0x3a3d3f,0xb9bbba,0x57493d],hk:[0xc9cbc8,0x4c5553],tw:[0xb9bbba,0x3f4344],cn:[0x4a2a20,0x3a3d3f],sea:[0x3f6b58,0xf0ece2,0x5b4030],eu:[0xefeae0,0x3b4a3f,0x5b4a3c],us:[0x24282b,0xe9e6df,0x3a3f42],me:[0x5b4030,0xe6dcc6],in:[0x5b4030,0x3f6b58],la:[0x3f6b58,0xefe6d3,0x5b3a2c]}
export function stylist(culture,seed,{h,area,color,mono,use}={}){
 const r=rng(seed+.137),table=WALLS[culture]||WALLS.jp
 let t=r()*table.reduce((s,w)=>s+w[2],0),w=table[0];for(const q of table){t-=q[2];if(t<=0){w=q;break}}
 const tall=h>38,glass=tall?r()<(/us|me|cn|sea/.test(culture)?.62:.45):h>18&&r()<(/eu|la/.test(culture)?0:.13)
 const s={culture,seed:r(),wall:w[0],color:color??pick(r,w[1]),frame:pick(r,FRAME[culture]||FRAME.jp),roof:pick(r,ROOF[culture]||ROOF.jp),tile:pick(r,TILE[culture]||TILE.jp),glass,tall,mono,
  bay:2.4+r()*1.1,win:.5+r()*.16,lo:.27+r()*.07,hi:.8+r()*.06,ground:3.9,r}
 if(color!=null&&h>7){const c=new T.Color(color);if(c.b>c.r*1.12&&c.b>c.g*.9&&!mono)s.glass=true}
 if(color!=null&&s.wall===K.stone&&!mono)s.wall=K.plaster
 if(color!=null&&s.wall===K.brick&&!mono){const c=new T.Color(color);if(c.r<c.b*1.35)s.wall=K.plaster}
 if(mono){const c=new T.Color(color??0xd6c8ab);s.wall=c.r>c.b*2.4&&c.r>c.g*1.7?K.brick:c.b>c.r?K.plaster:K.stone;s.color=color??pick(r,[0xd6c8ab,0xcabb9e,0xddd2ba]);s.glass=false;s.floor=mono>1?Math.min(11,Math.max(5,(h||9)*.62)):4.9;s.bay=mono>1?4.6:3.9;s.win=mono>1?.36:.38;s.lo=mono>1?.24:.2;s.hi=mono>1?.86:.8;s.church=mono>1}
 if(s.glass){s.color=color??pick(r,[0x5b8299,0x3f6078,0x7f98a4,0x4c6f74,0x2f4256,0x8fa3a5])}
 if(culture==='eu'&&!mono){s.bay=2.5+r()*.6;s.win=.42+r()*.06;s.lo=.12+r()*.14;s.hi=.86}
 if(culture==='hk'){s.bay=2.2+r()*.5;s.win=.6;s.lo=.3;s.hi=.82}
 s.balcony=!mono&&!glass&&h>9&&(culture==='jp'?r()<.42:culture==='hk'?r()<.25:culture==='kr'?r()<.2:/eu|sea|la|tw/.test(culture)?r()<.4:r()<.15)
 s.arch=mono>1||mono&&r()<.45||!mono&&/eu|us|la|in|me/.test(culture)&&r()<.25||culture==='kr'&&s.wall===K.brick&&r()<.22
 s.fen=[s.bay,s.win,s.lo,s.hi]
 // 서양식 외벽 장식: 창 위 갓, 모서리돌, 1층 석재, 창가 화분, 현관
 s.west=!glass&&/eu|us|la|in|me/.test(culture);s.orn={hood:Math.floor(r()*5),quoin:r()<.5,rust:r()<.55,box:r()<.45,jamb:r()<.6}
 if(s.arch&&s.win*s.bay>1.7)s.win=1.7/s.bay
 return s
}
export const area2=r=>{let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=r[j][0]*r[i][1]-r[i][0]*r[j][1];return a/2}
export function clean(ring){
 // 겹친 점과 일직선 점을 빼고, 위에서 볼 때 바깥 법선이 (dz,-dx)가 되도록 방향을 맞춘다
 let p=ring.filter((a,i)=>{const b=ring[(i+1)%ring.length];return Math.hypot(a[0]-b[0],a[1]-b[1])>.12})
 p=p.filter((b,i)=>{const a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length];const x=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);return Math.abs(x)>.02*Math.hypot(c[0]-a[0],c[1]-a[1])||p.length<4})
 if(p.length<3)return null
 return area2(p)<0?p.reverse():p
}
export function inset(ring,d){
 const n=ring.length
 const out=ring.map((b,i)=>{
  const a=ring[(i+n-1)%n],c=ring[(i+1)%n]
  let x1=b[0]-a[0],z1=b[1]-a[1],x2=c[0]-b[0],z2=c[1]-b[1];const l1=Math.hypot(x1,z1),l2=Math.hypot(x2,z2);x1/=l1;z1/=l1;x2/=l2;z2/=l2
  const nx=-(z1+z2),nz=x1+x2,l=nx*nx+nz*nz;if(l<.05)return [b[0]-z1*d,b[1]+x1*d]
  const k=Math.min(2/l,2.2/1.2);return [b[0]+nx*d*k,b[1]+nz*d*k]
 })
 return area2(out)>area2(ring)*.08?out:null
}
// 최소 넓이에 가까운 방향 상자
export function obb(ring){
 let best=null
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.5)continue
  const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9
  for(const p of ring){const u=p[0]*ux+p[1]*uz,v=-p[0]*uz+p[1]*ux;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
  const A=(u1-u0)*(v1-v0);if(!best||A<best.A)best={A,ux,uz,u0,u1,v0,v1}
 }
 if(best&&best.u1-best.u0<best.v1-best.v0){const {ux,uz,u0,u1,v0,v1}=best;best={A:best.A,ux:-uz,uz:ux,u0:v0,u1:v1,v0:-u1,v1:-u0}}
 return best
}
const at=(o,u,v)=>[o.ux*u-o.uz*v,o.uz*u+o.ux*v]

function frame3(out,A,ux,uz){
 // 벽 좌표계: s 벽을 따라, y 높이, d 바깥으로
 const nx=uz,nz=-ux
 const p=(s,y,d)=>[A[0]+ux*s+nx*d,y,A[1]+uz*s+nz*d]
 const N=[nx,0,nz]
 const face=(s,S,y,Y,d,c,k=0,sd=0,v0=0,u=null)=>out.quad(p(s,y,d),p(S,y,d),p(S,Y,d),p(s,Y,d),c,k,sd,[u?u[0]:s,y-v0],[u?u[1]:S,y-v0],[u?u[1]:S,Y-v0],[u?u[0]:s,Y-v0],null,N)
 function box(s,S,y,Y,d,D,c,k=0,sd=0,skip=''){
  face(s,S,y,Y,D,c,k,sd)
  out.quad(p(s,Y,D),p(S,Y,D),p(S,Y,d),p(s,Y,d),c,k===K.brick?0:k,sd,null,null,null,null,null,[0,1,0])
  if(!skip.includes('b'))out.quad(p(s,y,d),p(S,y,d),p(S,y,D),p(s,y,D),c,0,sd,null,null,null,null,null,[0,-1,0])
  if(!skip.includes('e')){out.quad(p(s,y,d),p(s,y,D),p(s,Y,D),p(s,Y,d),c,0,sd,null,null,null,null,null,[-ux,0,-uz]);out.quad(p(S,y,D),p(S,y,d),p(S,Y,d),p(S,Y,D),c,0,sd,null,null,null,null,null,[ux,0,uz])}
 }
 return {p,N,face,box,nx,nz}
}
const shadeOf=(c,m)=>{const t=new T.Color(c);t.multiplyScalar(m);t.r=Math.min(1,t.r);t.g=Math.min(1,t.g);t.b=Math.min(1,t.b);return t.getHex()}

function opening(out,F,s0,s1,y0,y1,S,seed,kind,near){
 const {p,N,face,box}=F,c=S.color,deep=S.glass?.06:kind==='shop'?.32:.2,rv=shadeOf(c,.82)
 // 벽 두께
 const q=(a,b,cc,d,w)=>out.quad(a,b,cc,d,rv,S.wall===K.brick?K.plain:S.wall,S.seed,null,null,null,null,null,w)
 const ux=N[2]*-1,uz=N[0]
 q(p(s0,y0,0),p(s0,y0,-deep),p(s0,y1,-deep),p(s0,y1,0),[ux,0,uz]);q(p(s1,y0,-deep),p(s1,y0,0),p(s1,y1,0),p(s1,y1,-deep),[-ux,0,-uz])
 q(p(s0,y1,-deep),p(s1,y1,-deep),p(s1,y1,0),p(s0,y1,0),[0,-1,0]);q(p(s0,y0,0),p(s1,y0,0),p(s1,y0,-deep),p(s0,y0,-deep),[0,1,0])
 const w=s1-s0,h=y1-y0,g=-deep+.015
 if(kind==='shutter'){face(s0,s1,y0,y1,g+.05,shadeOf(0x9aa0a2,.8+seed*.3),K.shutter,seed);box(s0,s1,y1-.28,y1,g,g+.16,0x6d7274);return}
 if(kind==='door'){
  const grand=S.west&&near&&h>2.5,dw=Math.min(w,grand?1.5:1.05),a=s0+(w-dw)/2;if(grand){portal(out,F,a,a+dw,y0,y1,S,seed,g);face(s0,a,y0,y1,g,c,S.wall,S.seed);face(a+dw,s1,y0,y1,g,c,S.wall,S.seed);return}
  face(s0,a,y0,y1,g,c,S.wall,S.seed);face(a+dw,s1,y0,y1,g,c,S.wall,S.seed)
  const col=pick(rng(seed),[0x3a3f3d,0x5b3c28,0x274038,0x6b6f70,0x7a2f22]);face(a,a+dw,y0,Math.min(y1,y0+2.2),g+.02,col,K.timber,seed)
  for(const [l,b] of [[.25,.35],[1.2,.8]])box(a+.16,a+dw-.16,y0+l,y0+l+b,g+.02,g+.045,shadeOf(col,1.25),0,0,'b')
  if(y1>y0+2.25)out.quad(p(a,y0+2.25,g),p(a+dw,y0+2.25,g),p(a+dw,y1,g),p(a,y1,g),0xffffff,K.glass,seed,[0,0],[1,0],[1,1],[0,1],null,N)
  box(a+dw-.16,a+dw-.12,y0+.95,y0+1.12,g+.02,g+.08,0xb9a77d,0,0,'b');return
 }
 const gk=kind==='shop'?K.shop:K.glass
 out.quad(p(s0,y0,g),p(s1,y0,g),p(s1,y1,g),p(s0,y1,g),0xffffff,gk,seed,...(kind==='shop'?[[0,0],[w,0],[w,h],[0,h]]:[[0,0],[1,0],[1,1],[0,1]]),null,N)
 if(S.glass)return
 const fc=S.frame,t=kind==='shop'?.07:.055,D=g+.07
 const bar=(a,b,y,Y)=>{near?box(a,b,y,Y,g,D,fc,0,0,''):face(a,b,y,Y,D,fc)}
 bar(s0,s0+t,y0,y1);bar(s1-t,s1,y0,y1);bar(s0+t,s1-t,y0,y0+t);bar(s0+t,s1-t,y1-t,y1)
 const cols=Math.max(1,Math.round(w/(kind==='shop'?1.35:.8)));for(let i=1;i<cols;i++)bar(s0+w*i/cols-t*.4,s0+w*i/cols+t*.4,y0+t,y1-t)
 if(kind==='shop'||seed>.4)bar(s0+t,s1-t,y0+h*(kind==='shop'?.78:.7)-t*.4,y0+h*(kind==='shop'?.78:.7)+t*.4)
 if(near&&S.wall===K.brick&&kind!=='shop'&&S.seed>.5)for(const f of [.25,.5])bar(s0+t,s1-t,y0+h*f-.014,y0+h*f+.014)
}

const LEAF=[0x3f6b33,0x55803c,0x6d9440,0x2f5a30],PETAL=[[0xc8323a,0xe05a5a],[0xd9478a,0xf0a0c0],[0xf2e9dc,0xe9c84a],[0x8a4fb0,0xc79be0]]
// 현관: 돌 기둥과 처마돌, 양쪽 문짝, 부채꼴 채광창, 디딤돌, 벽등
function portal(out,F,a,b,y0,y1,S,seed,g){
 const {p,N,box,face}=F,m=(a+b)/2,st=shadeOf(S.wall===K.brick?0xcfc4ae:S.color,1.14),col=pick(rng(seed+.3),[0x23402f,0x3a1f18,0x1d2c42,0x5b3a22,0x6d1f1c,0x2a2c2d]),Y=y0+(y1-y0)*.76,hw=(b-a)/2
 for(const e of [-1,1]){
  const A=e<0?a:m+.012,B=e<0?m-.012:b;face(A,B,y0,Y,g+.02,col,K.timber,seed)
  for(const [l,t] of [[.06,.3],[.35,.62],[.66,.95]]){const P=y0+(Y-y0)*l,Q=y0+(Y-y0)*t;box(A+.09,B-.09,P,Q,g+.02,g+.05,shadeOf(col,1.3),0,0,'');box(A+.14,B-.14,P+.05,Q-.05,g+.05,g+.062,shadeOf(col,.92),0,0,'')}
  box(m+e*.07-.018,m+e*.07+.018,y0+1,y0+1.2,g+.05,g+.1,0xc2a35a,0,0,'')
  const s0=e<0?a-.34:b+.06,s1=s0+.28;box(s0-.04,s1+.04,y0-.02,y0+.3,0,.2,st,0,0,'');box(s0,s1,y0+.3,y1-.1,0,.13,st,K.stone,S.seed,'');box(s0-.05,s1+.05,y1-.1,y1+.06,0,.2,st,0,0,'')
  const L=e<0?a-.62:b+.62,q=y0+1.95;box(L-.02,L+.02,q+.1,q+.14,0,.2,0x1f2122);box(L-.09,L+.09,q-.22,q+.06,.12,.3,0xf3dfae);for(const u of [-.09,.09])for(const d of [.12,.3])box(L+u-.012,L+u+.012,q-.24,q+.08,d-.012,d+.012,0x1f2122);box(L-.12,L+.12,q+.06,q+.1,.09,.33,0x1f2122);box(L-.06,L+.06,q+.1,q+.16,.15,.27,0x1f2122)
 }
 box(a,b,Y,Y+.07,g,g+.1,shadeOf(col,.9),0,0,'');out.quad(p(a,Y+.07,g),p(b,Y+.07,g),p(b,y1,g),p(a,y1,g),0xffffff,K.glass,seed,[0,0],[1,0],[1,1],[0,1],null,N)
 const R=Math.min(hw,y1-Y-.07);for(let i=0;i<=6;i++){const t=Math.PI*i/6,c=Math.cos(t),s=Math.sin(t),w=.014;out.quad(p(m+c*.12-s*w,Y+.08+s*.1+c*w,g+.02),p(m+c*.12+s*w,Y+.08+s*.1-c*w,g+.02),p(m+c*hw+s*w,Y+.08+s*R-c*w,g+.02),p(m+c*hw-s*w,Y+.08+s*R+c*w,g+.02),shadeOf(col,.9),0,0,null,null,null,null,null,N)}
 const T=y1+.06;box(a-.4,b+.4,T,T+.24,0,.16,st);box(a-.48,b+.48,T+.24,T+.34,0,.32,st)
 if(seed>.45)gable3(out,F,a-.48,b+.48,T+.34,.42,.3,st);for(let i=0;i<2;i++)box(a-.3-.12*i,b+.3+.12*i,y0-.16-.16*i,y0-.16*i,0,.3+.3*i,0xb8b1a4,0,0,'')
}
// 삼각 박공 갓
function gable3(out,F,a,b,y,h,D,c){const {p,N}=F,m=(a+b)/2,i=.09
 out.tri(p(a+.1,y,D*.45),p(b-.1,y,D*.45),p(m,y+h-.05,D*.45),shadeOf(c,.94),0,0,null,null,null,null,N)
 for(const [e,f] of [[a,m],[m,b]]){const Y=e===a?[y,y+h]:[y+h,y];out.quad(p(e,Y[0],D),p(f,Y[1],D),p(f,Y[1]+i,D),p(e,Y[0]+i,D),c,0,0,null,null,null,null,null,N);out.quad(p(e,Y[0]+i,0),p(f,Y[1]+i,0),p(f,Y[1]+i,D),p(e,Y[0]+i,D),c,0,0,null,null,null,null,null,[0,1,0]);out.quad(p(e,Y[0],0),p(f,Y[1],0),p(f,Y[1],D),p(e,Y[0],D),shadeOf(c,.8),0,0,null,null,null,null,null,[0,-1,0])}}
// 둥근 창머리: 네모 창 위쪽 귀를 벽으로 메우고 홍예돌을 두른다
function archhead(out,F,a,b,hi,S,c,k,sd,base,st){const {p,N}=F,m=(a+b)/2,R=(b-a)/2,n=10,q=(t,r,d)=>p(m-Math.cos(t)*r,hi-R+Math.sin(t)*r,d)
 for(let i=0;i<n;i++){const t=Math.PI*i/n,u=Math.PI*(i+1)/n,x=m-Math.cos(t)*R,X=m-Math.cos(u)*R
  out.quad(q(t,R,0),q(u,R,0),p(X,hi+.001,0),p(x,hi+.001,0),c,k,sd,[x,hi-R+Math.sin(t)*R-base],[X,hi-R+Math.sin(u)*R-base],[X,hi-base],[x,hi-base],null,N)
  out.quad(q(t,R,0),q(u,R,0),q(u,R,-.2),q(t,R,-.2),shadeOf(c,.8),0,sd)
  const w=i===Math.floor(n/2)?.05:0,z=i%2?.055:.075;out.quad(q(t,R-.01,z),q(u,R-.01,z),q(u,R+.2,z),q(t,R+.2,z),shadeOf(st,i%2?.94:1.04),0,sd,null,null,null,null,null,N);out.quad(q(t,R+.2,0),q(u,R+.2,0),q(u,R+.2,z),q(t,R+.2,z),st,0,sd)}
}
function flowers(out,F,a,b,y,d,sd){const {p}=F,P=PETAL[Math.floor(sd*97)%4];F.box(a,b,y,y+.17,d,d+.2,0x8b4a30,0,0,'')
 const n=Math.round((b-a)*26);for(let i=0;i<n;i++){const u=a+(b-a)*((i*.618+sd)%1),h=.06+.2*((i*.37)%1),e=d+.02+.24*((i*.71)%1),s=.035+.025*((i*.53)%1),t=i*2.4,x=Math.cos(t)*s,z=Math.sin(t)*s,f=i%3===0
  out.tri(p(u-x,y+h,e-z),p(u+x,y+h+.02,e+z),p(u+z*.8,y+h+s*(f?1.1:1.6),e+x*.8),f?P[i%2]:LEAF[i%4],0,sd,null,null,null,null,[F.nx*.6,.8,F.nz*.6])}}
// 창을 뚫은 한 면
function wall(out,A,B,base,top,S,o){
 const L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<.05)return
 const ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,F=frame3(out,A,ux,uz),{p,face,box}=F
 const r=rng(S.seed*31+o.edge*1.7+L),near=o.near,c=S.color,k=S.wall,sd=S.seed,low=o.low,H=top-low
 if(o.blind||L<1.5||H<2.3){face(0,L,low,top,0,c,S.glass?K.curtain:k,sd,base);if(!o.blind)trim();return}
 const G=low>base+1||S.church?0:Math.min(S.floor||S.ground,H),floors=Math.max(G?0:1,Math.round((H-G)/(S.floor||FLOOR))),fh=floors?(H-G)/floors:0
 const bays=Math.max(1,Math.round(L/S.bay)),bw=L/bays
 const west=S.west&&!S.church,orn=S.orn,arched=S.arch&&!S.church&&(west||S.culture==='kr')&&near,stone=west||S.mono||S.seed>.6?shadeOf(c,k===K.brick?1.5:1.16):shadeOf(0xb9b2a5,.95),kg=near&&west&&orn.rust&&k===K.plaster?K.stone:k
 let gap=null
 const strip=(y,Y)=>{if(Y-y<=.01)return;if(gap&&y<gap[2]){face(0,gap[0],y,Y,0,c,k,sd,base);face(gap[1],L,y,Y,0,c,k,sd,base);face(gap[0],gap[1],y,gap[2],0,c,k,sd,base)}else face(0,L,y,Y,0,c,k,sd,base)}
 function row(y0,Y0,lo,hi,frac,kindOf){
  // 띠 - 창 사이 기둥 - 띠. 현관은 바닥까지 내린다
  const up=near&&y0===low&&G&&lo-low>.5;gap=null;if(up)for(let i=0;i<bays;i++)if(kindOf(i,1)==='door'){const w=bw*frac;gap=[i*bw+(bw-w)/2,i*bw+(bw+w)/2,low+.34]}
  strip(y0,lo);gap=null;strip(hi,Y0)
  let x=0;const up_box=y=>y>low+2&&/eu|la/.test(S.culture)&&!S.balcony
  for(let i=0;i<bays;i++){
   const kind=kindOf(i),w=bw*(typeof frac==='function'?frac(i):frac),a=i*bw+(bw-w)/2,b=a+w
   if(kind==='none')continue
   const lift=kind==='door'?0:0;face(x,a,lo,hi,0,c,k,sd,base);x=b
   opening(out,F,a,b,up&&kind==='door'?low+.34:lo+lift,hi,S,h01(i,y0,sd),kind,near)
   if(kind==='window'&&!S.glass){
box(a-.08,b+.08,lo-.1,lo,0,.11,stone,0,0,'')
    if(near){
     if(k===K.brick)for(let j=0,m=Math.round((b-a+.24)/.1);j<m;j++){const u=a-.12+j*.1;if(j%2)face(u,u+.085,hi,hi+.23,.018,shadeOf(c,.84+.3*h01(j,i,sd)))}
     else if(!west&&!arched)box(a-.06,b+.06,hi,hi+.16,0,.05,stone,0,0,'')
     if(arched)archhead(out,F,a,b,hi,S,c,k,sd,base,stone)
     else if(west){const t=hi+(k===K.brick?.2:0),sh=S.seed>.42&&/eu|la/.test(S.culture)&&!S.mono,up_=y0>low+.5,h=up_?orn.hood:4;if(orn.jamb&&!sh)for(const e of [a-.15,b])box(e,e+.15,lo,hi,0,.055,stone,0,0,'')
      box(a-.15,b+.15,t,t+.18,0,.06,stone,0,0,'')
      if(h<3){box(a-.24,b+.24,t+.18,t+.27,0,.2,stone);for(const e of [a-.18,b+.06]){box(e,e+.12,t-.02,t+.18,.05,.15,stone,0,0,'');box(e+.02,e+.1,t-.12,t-.02,.05,.1,stone,0,0,'')}if(h===1&&hi+.8<Y0+.5)gable3(out,F,a-.24,b+.24,t+.27,.34,.18,stone)}
      else if(h===3){const m=(a+b)/2;out.quad(p(m-.09,t-.12,.11),p(m+.09,t-.12,.11),p(m+.14,t+.26,.11),p(m-.14,t+.26,.11),shadeOf(stone,1.05),0,sd,null,null,null,null,null,F.N);box(m-.12,m+.12,t+.2,t+.26,0,.11,stone);out.quad(p(m-.09,t-.12,0),p(m-.09,t-.12,.11),p(m-.14,t+.26,.11),p(m-.14,t+.26,0),stone);out.quad(p(m+.09,t-.12,.11),p(m+.09,t-.12,0),p(m+.14,t+.26,0),p(m+.14,t+.26,.11),stone)}}
     if(west&&up_box(y0)&&!S.mono&&orn.box&&h01(i,y0+5,sd)<.55)flowers(out,F,a+.02,b-.02,lo,.04,h01(i,y0+6,sd))
     if(/eu|sea|la/.test(S.culture)&&S.seed>.42&&!S.mono&&o.L>4){const sc=S.seed>.75?0x4f6f63:S.seed>.6?0x6b4a38:0xb9bdb8;for(const [e,f] of [[a-w*.46,a-.03],[b+.03,b+w*.46]])if(e>.05&&f<L-.05)box(e,f,lo+.02,hi-.02,.01,.055,sc,K.shutter,S.seed,'b')}
     if(S.culture==='hk'&&h01(i,y0+3,sd)>.45||/jp|kr|tw|sea|cn/.test(S.culture)&&h01(i,y0+3,sd)>.86){const m=Math.min(b,L-1),y=lo-.62;box(m-.85,m-.05,y,y+.55,.08,.42,0xd9d8d1,0,0,'');face(m-.7,m-.3,y+.08,y+.48,.425,0x4a4e50)}
     if(S.culture==='hk'&&h01(i,y0+9,sd)>.7){box(a-.05,b+.05,hi+.12,hi+.17,0,.62,shadeOf(0x9db0a6,1),0,0,'')}
    }
   }
  }
  face(x,L,lo,hi,0,c,k,sd,base)
 }
 let y=low
 if(G){
  const wide=o.street&&!S.mono,lo=wide?low+.32:low+(S.culture==='eu'?.9:1),hi=Math.min(low+G-.55,low+3.05)
  if(hi-lo>.9){
   const doorAt=Math.floor(r()*bays)
   if(wide){
    const mode=r()
    row(low,low+G,lo,hi,.84,i=>i===doorAt?'door':mode<.62?'shop':mode<.76?'shutter':h01(i,3,sd)<.55?'shop':'shutter')
    if(near){
     // 차양과 간판 띠
     const sign=shadeOf(pick(r,[0x26302b,0x2b2a28,0x5b2a20,0x1f2d3d,0xcfc7b5,0x6a4a2c]),1);box(.12,L-.12,hi+.1,hi+.52,0,.14,sign,0,0,'')
     if(r()<.5){const ac=pick(r,[0x8f3b22,0x2f4b3c,0xc9b48c,0x27364d,0xb5552b]),n=Math.max(1,Math.round(L/.45));for(let j=0;j<n;j++){const a=.15+(L-.3)*j/n,b=.15+(L-.3)*(j+1)/n,t=j%2&&S.seed>.5?0xe9e2d2:ac;out.quad(p(a,hi-.32,1.15),p(b,hi-.32,1.15),p(b,hi+.12,.08),p(a,hi+.12,.08),t,0,0,null,null,null,null,null,[0,1,0]);out.quad(p(a,hi-.5,1.16),p(b,hi-.5,1.16),p(b,hi-.32,1.15),p(a,hi-.32,1.15),t)}}
    }
   }else row(low,low+G,lo,hi,S.win*.9,i=>i===doorAt?'door':h01(i,7,sd)<.1?'none':'window')
   box(0,L,low-.6,low+.32,-.02,.05,shadeOf(0x8f8a82,.9),K.stone,sd,'b')
  }else strip(low,low+G)
  y+=G
 }
 const flat=S.balcony&&L>5&&!o.blind
 for(let f=0;f<floors;f++,y+=fh){
  const bal=flat&&(S.culture==='eu'||S.culture==='la'?f%2===0:true)
  row(y,y+fh,y+fh*(bal?.06:S.lo),y+fh*S.hi,bal?.62:S.win,i=>!S.glass&&h01(i,f+20,sd)>.97?'none':'window')
  if(near||f%2===0)box(-.02,L+.02,y-.09,y+.09,0,f===0&&G?.12:.055,shadeOf(c,f===0?1.12:1.04),k===K.brick?0:k,sd,'e')
  if(bal){
   const single=/eu|la/.test(S.culture),D=single?.55:1.15
   const slab=(a,b)=>{
    box(a,b,y-.07,y+.07,0,D,k===K.brick?0xaaa498:shadeOf(c,1.1),0,0,'')
    const solid=S.culture==='jp'&&S.seed>.4,rc=solid?shadeOf(c,.95):0x2b2e30
    for(const [m,M,d,e] of [[a,b,D-.03,D-.03]]){out.quad(p(m,y+.07,d),p(M,y+.07,d),p(M,y+1.08,d),p(m,y+1.08,d),rc,solid?k:K.bars,sd,[m,0],[M,0],[M,1],[m,1],null,F.N)}
    for(const m of [a,b])out.quad(p(m,y+.07,0),p(m,y+.07,D-.03),p(m,y+1.08,D-.03),p(m,y+1.08,0),rc,solid?k:K.bars,sd,[0,0],[D,0],[D,1],[0,1])
    box(a,b,y+1.08,y+1.14,D-.07,D,solid?0xb9bbba:rc,0,0,'')
   }
   if(single)for(let i=0;i<bays;i++)slab(i*bw+bw*.12,(i+1)*bw-bw*.12);else slab(.05,L-.05)
  }
 }
 if(near&&west&&orn.quoin&&k!==K.brick&&L>4)for(let j=0,m=Math.floor((top-.6-low-.4)/.5);j<m;j++){const w=j%2?.62:.4,y=low+.4+j*.5;box(-.03,w,y+.015,y+.485,0,.045,stone,0,0,'');box(L-w,L+.03,y+.015,y+.485,0,.045,stone,0,0,'')}
 trim()
 function trim(){
  if(S.glass){box(-.03,L+.03,top-.25,top+.05,0,.08,0xb9bdbf,0,0,'e');return}
  // 코니스: 두세 단 내쌓기, 벽돌은 이빨 모양
  const cc=shadeOf(c,S.culture==='eu'||S.mono?1.14:1.05)
  box(-.05,L+.05,top-.12,top+.02,0,.16,cc,0,0,'')
  box(-.02,L+.02,top-.3,top-.12,0,.08,cc,0,0,'e')
  if(near&&L>1.5&&(k===K.brick||S.culture==='eu'||S.mono))for(let u=.12;u<L-.2;u+=.42)box(u,u+.2,top-.5,top-.3,0,.1,cc,0,0,'')
  if(near&&L>3){
   const x=S.seed>.5?.18:L-.28;box(x,x+.1,low,top-.3,.03,.13,S.culture==='kr'&&S.seed<.5?0xc9982a:0x8d8f8c,0,0,'')
   for(let q=low+1.2;q<top-1;q+=2.4)box(x-.03,x+.13,q,q+.05,0,.14,0x6d7072,0,0,'')
   if(!S.mono)box(x+.35,x+.75,low+1.2,low+1.75,0,.16,0xb7b6ae,0,0,'')
  }
 }
}
const h01=(a,b,c)=>{const v=Math.sin(a*12.9898+b*78.233+c*437.31)*43758.5453;return v-Math.floor(v)}

function tube(out,x,z,y,Y,r,R,c,n=12,k=0,cap=true){
 const q=(i,y,r)=>[x+Math.cos(i/n*6.2832)*r,y,z+Math.sin(i/n*6.2832)*r]
 for(let i=0;i<n;i++){const a=(i+.5)/n*6.2832,w=[Math.cos(a),.01,Math.sin(a)];out.quad(q(i,y,r),q(i+1,y,r),q(i+1,Y,R),q(i,Y,R),c,k,.3,[i*.4,y],[i*.4+.4,y],[i*.4+.4,Y],[i*.4,Y],null,w);if(cap)out.tri(q(i,Y,R),q(i+1,Y,R),[x,Y+R*.12,z],c,0,0,null,null,null,null,[0,1,0])}
}
function crate(out,o,u,v,w,d,y,h,c,k=0,s=0){
 const P=[[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]].map(([a,b])=>at(o,a,b)),m=at(o,u,v)
 for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],L=i%2?d:w;out.quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]],c,k,s,[0,0],[L,0],[L,h],[0,h],null,[(a[0]+b[0])/2-m[0],0,(a[1]+b[1])/2-m[1]])}
 out.quad(...P.map(a=>[a[0],y+h,a[1]]),shadeOf(c,1.05),0,s,null,null,null,null,null,[0,1,0])
}
export const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
export function cover(out,rings,y,c,k,s,o){
 const v=rings.map(r=>r.map(p=>new T.Vector2(p[0],p[1]))),all=rings.flat()
 const uv=o?p=>[p[0]*o.ux+p[1]*o.uz,-p[0]*o.uz+p[1]*o.ux]:p=>[p[0],p[1]]
 for(const [a,b,d] of T.ShapeUtils.triangulateShape(v[0],v.slice(1)))out.tri([all[a][0],y,all[a][1]],[all[b][0],y,all[b][1]],[all[d][0],y,all[d][1]],c,k,s,uv(all[a]),uv(all[b]),uv(all[d]),null,[0,1,0])
}
// 옥상: 계단실, 물탱크, 실외기, 환기구, 태양광, 퍼걸러
function rooftop(out,ring,o,y,S,area,near){
 const r=rng(S.seed*77),w=o.u1-o.u0,d=o.v1-o.v0
 if(Math.min(w,d)<4||area<34)return
 const spot=(a,b)=>{for(let i=0;i<7;i++){const u=o.u0+a/2+.7+r()*Math.max(0,w-a-1.4),v=o.v0+b/2+.7+r()*Math.max(0,d-b-1.4);if([[0,0],[a/2,b/2],[-a/2,b/2],[a/2,-b/2],[-a/2,-b/2]].every(([p,q])=>inPoly(ring,...at(o,u+p,v+q))))return [u,v]}}
 const eastern=/kr|jp|hk|tw|cn|sea/.test(S.culture)
 let p
 if(eastern||area>150){const a=Math.min(3.4,w*.4),b=Math.min(2.8,d*.4);if(p=spot(a,b)){crate(out,o,p[0],p[1],a,b,y,2.5,S.glass?0x9aa0a2:S.color,S.glass?0:S.wall,S.seed);crate(out,o,p[0],p[1],a+.3,b+.3,y+2.5,.14,0xb9b5ab);const [x,z]=at(o,p[0]+a*.2,p[1]);if(eastern&&r()<.7){tube(out,x,z,y+2.95,y+4.3,.62,.62,pick(r,[0xd8d9d6,0xb8bcbd,0x3f78a8,0xc9a23a]),12);for(const q of [-.4,.4])crate(out,o,p[0]+a*.2+q,p[1],.1,1,y+2.64,.33,0x4c5052)}}}
 const units=Math.min(9,1+Math.floor(area/55*(near?1.4:.8)))
 if(p=spot(Math.min(w*.5,units*1.05),1))for(let i=0;i<units;i++){const u=p[0]+(i-(units-1)/2)*1.02;if(inPoly(ring,...at(o,u,p[1])))crate(out,o,u,p[1],.85,.36,y+.12,.62,0xdcdbd4)}
 if(area>90&&(p=spot(1.6,1.6))){crate(out,o,p[0],p[1],1.5,1.2,y,.9,0x9da2a4,K.metal);tube(out,...at(o,p[0]+1.4,p[1]),y,y+1.1,.22,.3,0xb4b8b9,8)}
 if(area>120&&r()<.33&&(p=spot(4.4,2.2)))for(let i=0;i<3;i++){const u=p[0]+(i-1)*1.45,q=[[u-.65,p[1]-.9,.25],[u+.65,p[1]-.9,.25],[u+.65,p[1]+.9,1.05],[u-.65,p[1]+.9,1.05]].map(([a,b,h])=>{const [x,z]=at(o,a,b);return [x,y+h,z]});out.quad(...q,0x1f3558,K.curtain,.2,null,null,null,null,null,[0,1,0])}
 if(near&&S.culture==='kr'&&r()<.3&&(p=spot(4,3))){crate(out,o,p[0],p[1],4,3,y,.1,0x9b6a3e,K.siding);for(const [a,b] of [[-1.8,-1.3],[1.8,-1.3],[1.8,1.3],[-1.8,1.3]])crate(out,o,p[0]+a,p[1]+b,.1,.1,y+.1,2.3,0x7d5230);for(let i=0;i<11;i++)crate(out,o,p[0]-1.9+i*.38,p[1],.06,3,y+2.4,.12,0x9b6a3e)}
}
function pitched(out,ring,o,y,rise,S,kind,k=K.pantile,c=S.tile,over=.45){
 const {u0,u1,v0,v1}=o,U0=u0-over,U1=u1+over,V0=v0-over,V1=v1+over,m=(v0+v1)/2,slope=rise/((v1-v0)/2),e=y-over*slope,top=y+rise
 const h=kind==='hipped'?Math.min((u1-u0)/2,(v1-v0)/2):0,P=(u,yy,v)=>{const [x,z]=at(o,u,v);return [x,yy,z]}
 const R0=h?u0+h:U0,R1=h?u1-h:U1,l=Math.hypot(V1-m,top-e)
 for(const [V,s] of [[V0,-1],[V1,1]]){const w=[-o.uz*s,.8,o.ux*s];out.quad(P(U0,e,V),P(U1,e,V),P(R1,top,m),P(R0,top,m),c,k,S.seed,[U0,0],[U1,0],[R1,l],[R0,l],null,w)
  out.quad(P(U0,e-.16,V),P(U1,e-.16,V),P(U1,e,V),P(U0,e,V),0x4c4842);out.quad(P(U0,e-.16,V),P(U1,e-.16,V),P(U1,e+.05,V-s*(over+.02)),P(U0,e+.05,V-s*(over+.02)),0x8d8a80)}
 for(const [U,R,s] of [[U0,R0,-1],[U1,R1,1]]){
  if(h)out.tri(P(U,e,V0),P(U,e,V1),P(R,top,m),c,k,S.seed,[V0,0],[V1,0],[m,l],null,[o.ux*s,.8,o.uz*s])
  else{const G=s<0?u0:u1;out.tri(P(G,y-.02,v0),P(G,y-.02,v1),P(G,top-.1,m),S.color,S.wall,S.seed,[v0,y],[v1,y],[m,top],null,[o.ux*s,0,o.uz*s]);for(const V of [V0,V1])out.quad(P(U,e-.2,V),P(U,top-.2,m),P(U,top+.02,m),P(U,e+.02,V),0x5b554c)}
 }
 crate(out,o,(R0+R1)/2,m,R1-R0,.26,top-.04,.16,shadeOf(c,.8))
}
function dome(out,ring,y,h,c,k,S,shape){
 let cx=0,cz=0;for(const p of ring){cx+=p[0];cz+=p[1]}cx/=ring.length;cz/=ring.length
 // 다각형을 촘촘히 나눠 단면을 회전시킨 것처럼 만든다
 const R=[];for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],n=Math.max(1,Math.min(8,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.6)));for(let j=0;j<n;j++)R.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}
 const prof=shape==='onion'?[[1,0],[1.16,.12],[1.2,.24],[1.08,.38],[.82,.52],[.5,.66],[.24,.8],[.08,.92],[0,1]]:shape==='cone'?[[1,0],[0,1]]:Array.from({length:9},(_,i)=>[Math.cos(i/8*1.5708),Math.sin(i/8*1.5708)])
 const q=(p,[f,t])=>[cx+(p[0]-cx)*f,y+h*t,cz+(p[1]-cz)*f]
 for(let j=1;j<prof.length;j++)for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length],w=[(a[0]+b[0])/2-cx,.4,(a[1]+b[1])/2-cz];out.quad(q(a,prof[j-1]),q(b,prof[j-1]),q(b,prof[j]),q(a,prof[j]),c,k,S.seed,[i,j],[i+1,j],[i+1,j+1],[i,j+1],null,w)}
}
// 건물 하나. lod 0은 셰이더 창, 1은 형상 창(중간), 2는 가까운 상세
export function building(out,b,S,lod,env={}){
 const rings=b.rings.map(clean).filter(Boolean);if(!rings.length)return
 const ring=rings[0],o=obb(ring);if(!o)return
 const area=Math.abs(area2(ring)),fill=area/o.A,base=b.base,low=b.low>.5?base+b.low:b.y0??base-1
 let top=base+b.height,shape=b.roof,rh=b.roofHeight||0
 const small=area<190&&ring.length<=8&&fill>.8&&b.height<13
 const flatty=/hk|cn|me|tw/.test(S.culture)
 if(!shape&&!b.low&&!S.tall&&!S.glass){
  if(small&&!flatty&&h01(S.seed,2,3)<({jp:.62,eu:.85,us:.6,kr:.3,sea:.62,la:.4,in:.2}[S.culture]??.4))shape='gabled'
  else if(S.culture==='eu'&&!S.mono&&b.height>7)shape='mansard'
  else if(S.mono&&/eu|us|la/.test(S.culture)&&b.height>6)shape='mansard'
  else if(b.shed)shape='gabled'
 }
 if(/gabled|hipped|half-hipped|gambrel|saltbox/.test(shape||'')&&fill<.72)shape=S.culture==='eu'?'mansard':'flat'
 if(/^(gabled|hipped|half-hipped|gambrel|saltbox)$/.test(shape||'')){shape=/gab|gam|salt/.test(shape)?'gabled':'hipped';rh=rh||Math.min((o.v1-o.v0)*.32,b.height*.5,7)}
 else if(/pyramidal|dome|onion|cone|round/.test(shape||''))rh=rh||Math.min(Math.sqrt(area)*.6,b.height)
 else if(shape==='mansard')rh=rh||(S.church?Math.min((o.v1-o.v0)*.3,b.height*.34,9):Math.min(3.4,b.height*.25))
 else rh=0
 rh=Math.min(rh,b.height-(b.low||0))
 const eave=top-rh,parapet=!rh&&!S.mono&&eave-low>2.5,roofY=parapet?eave-.02:eave,wt=parapet?eave+.85:eave
 const wk=S.glass?K.curtain:K.grid+S.wall
 for(const [ri,R] of rings.entries())for(let i=0;i<R.length;i++){
  const A=R[i],B=R[(i+1)%R.length],a=ri?B:A,c=ri?A:B,L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(c[0]-a[0])/L,uz=(c[1]-a[1])/L,mx=(A[0]+B[0])/2+uz*.9,mz=(A[1]+B[1])/2-ux*.9
  if(eave-low<.05)continue
  const blind=env.blocked?.(mx,mz,b)||L<1.2
  const windowless=blind||S.mono&&(b.low||L<4)||b.solid
  const wl=env.level?env.level(mx,mz,uz,-ux,L):lod
  if(!wl||S.solidWall){
   const F=[...S.fen],n=Math.max(1,Math.round(L/S.bay)),scale=n*S.bay/L,fl=Math.max(1,Math.round((eave-low)/(S.floor||FLOOR))),v=fl*FLOOR/(eave-low)
   const yy=Math.max(low,Math.min(base,low+3)),V=y=>(y-(b.low?low:base))*v
   out.quad([a[0],low,a[1]],[c[0],low,c[1]],[c[0],wt,c[1]],[a[0],wt,a[1]],S.color,windowless&&!S.glass?S.wall:wk,S.seed,[0,V(low)],[L*scale,V(low)],[L*scale,V(wt)],[0,V(wt)],F,[uz,0,-ux])
   if(parapet&&!S.glass){const f=frame3(out,a,ux,uz);f.box(-.05,L+.05,eave-.1,eave+.06,0,.14,shadeOf(S.color,1.08),0,0,'e')}
   continue
  }
  const cut=lod===1?Infinity:Infinity,limit=Math.min(eave,low+(S.glass?34:42))
  wall(out,a,c,base,limit,S,{low,edge:i+ri*50,blind:windowless,near:wl===2,street:env.street?.(mx+uz*3,mz-ux*3),L})
  if(limit<eave-.1){const n=Math.max(1,Math.round(L/S.bay)),sc=n*S.bay/L;out.quad([a[0],limit,a[1]],[c[0],limit,c[1]],[c[0],eave,c[1]],[a[0],eave,a[1]],S.color,windowless&&!S.glass?S.wall:wk,S.seed,[0,limit-low],[L*sc,limit-low],[L*sc,eave-low],[0,eave-low],S.fen,[uz,0,-ux])}
  if(parapet)out.quad([a[0],eave,a[1]],[c[0],eave,c[1]],[c[0],wt,c[1]],[a[0],wt,a[1]],S.glass?0x9aa0a2:S.color,S.glass?0:S.wall,S.seed,[0,0],[L,0],[L,.85],[0,.85],null,[uz,0,-ux])
 }
 const rc=b.roofColor??(rh?S.tile:S.roof)
 if(!rh){
  if(parapet){
   const t=inset(ring,.24)
   if(t){
    for(let i=0;i<ring.length;i++){const j=(i+1)%ring.length,A=ring[i],B=ring[j],C=t[j],D=t[i],e=shadeOf(S.glass?0x9aa0a2:S.color,1.12),nx=C[0]-B[0],nz=C[1]-B[1]
     out.quad([A[0],wt,A[1]],[B[0],wt,B[1]],[C[0],wt,C[1]],[D[0],wt,D[1]],S.culture==='kr'?0xd9d5ca:e,0,0,null,null,null,null,null,[0,1,0])
     out.quad([D[0],roofY,D[1]],[C[0],roofY,C[1]],[C[0],wt,C[1]],[D[0],wt,D[1]],shadeOf(S.color,.9),S.wall===K.brick&&lod?S.wall:0,S.seed)}
   }
   cover(out,[t||ring,...rings.slice(1)],roofY,rc,K.sheet,S.seed,o);if(!b.quiet)rooftop(out,ring,o,roofY,S,area,lod>0)
  }else cover(out,rings,eave,rc,S.mono?K.stone:K.sheet,S.seed,o)
 }else if(shape==='gabled'||shape==='hipped')pitched(out,ring,o,eave,rh,S,shape,b.shed?K.metal:K.pantile,rc)
 else if(shape==='mansard'){
  const t=inset(ring,S.church?Math.min(rh*.9,(o.v1-o.v0)*.3):S.corridor?Math.min(3,(o.v1-o.v0)*.3):Math.min(2.1,(o.v1-o.v0)*.28))
  if(!t)cover(out,rings,eave,rc,K.sheet,S.seed,o)
  else{
   const slate=b.roofColor??(S.tile===0x5d646b||S.seed>.55?0x59616a:S.tile)
   for(let i=0;i<ring.length;i++){const j=(i+1)%ring.length,A=ring[i],B=ring[j],C=t[j],D=t[i],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L
    out.quad([A[0],eave,A[1]],[B[0],eave,B[1]],[C[0],eave+rh,C[1]],[D[0],eave+rh,D[1]],slate,K.pantile,S.seed,[0,0],[L,0],[L,rh],[0,rh],null,[uz,.5,-ux])
    // 지붕창
    if(L>4&&rh>2&&!S.church&&!S.corridor){const f=frame3(out,A,ux,uz),n=Math.round(L/S.bay);for(let q=0;q<n;q++){if(q%2&&lod<1)continue;const s=(q+.5)*L/n;if(s<1.4||s>L-1.4)continue;f.box(s-.5,s+.5,eave+.35,eave+1.95,-1.6,-.28,shadeOf(S.color,1.05),0,0,'b');f.box(s-.62,s+.62,eave+1.95,eave+2.1,-1.7,-.18,slate,0,0,'');out.quad(f.p(s-.36,eave+.55,-.265),f.p(s+.36,eave+.55,-.265),f.p(s+.36,eave+1.8,-.265),f.p(s-.36,eave+1.8,-.265),0xffffff,K.glass,h01(q,i,S.seed),[0,0],[1,0],[1,1],[0,1],null,f.N)}}
   }
   cover(out,[t,...rings.slice(1)],eave+rh,S.church||S.corridor?slate:shadeOf(0x9aa0a2,.95),K.sheet,S.seed,o)
   for(const R of rings.slice(1))for(let i=0;i<R.length;i++){const B=R[i],A=R[(i+1)%R.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]);out.quad([A[0],eave,A[1]],[B[0],eave,B[1]],[B[0],eave+rh,B[1]],[A[0],eave+rh,A[1]],slate,K.pantile,S.seed,[0,0],[L,0],[L,rh],[0,rh])}
   if(S.church||S.corridor)return
   const r=rng(S.seed*5);for(let i=0;i<Math.min(6,1+area/90);i++){const p=t[Math.floor(r()*t.length)],q=t[Math.floor(r()*t.length)],f=.2+r()*.6,x=p[0]+(q[0]-p[0])*f,z=p[1]+(q[1]-p[1])*f;if(!inPoly(t,x,z))continue;const u=x*o.ux+z*o.uz,v=-x*o.uz+z*o.ux;crate(out,o,u,v,1.3,.6,eave+rh,1.3,S.seed>.5?0xb0694c:0xc9bda6,K.brick,S.seed);for(let e=-1;e<2;e++)tube(out,...at(o,u+e*.4,v),eave+rh+1.3,eave+rh+1.75,.11,.09,0xb5603f,6)}
  }
 }else if(shape==='pyramidal'||shape==='cone')dome(out,ring,eave,rh,area>1500&&b.roofColor==null?S.color:rc,area>1500?K.stone:K.pantile,S,'cone')
 else dome(out,ring,eave,rh,rc,K.sheet,S,shape)
}
