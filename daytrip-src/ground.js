import * as T from 'three'
import {sheet,K,rng,inPoly} from './arch.js'
// 지면: 지도의 길·녹지·물을 캔버스에 칠하고, 도착 지점 주변은 192 m 마스크로 차선·보도블록·횡단보도를 또렷하게 그린다.
const CSS={base:{kr:'#a8a297',jp:'#a5a29a',hk:'#a09b93',tw:'#a39f97',cn:'#aaa396',sea:'#aca08c',eu:'#b0a48f',us:'#a39e95',me:'#c8b48f',in:'#b8a27f',la:'#b3a18a'}}
const path=(g,r,k=10)=>{g.beginPath();for(let i=0;i<r.length;i+=2)g.lineTo(r[i]/k,r[i+1]/k)}
function strokeRoad(g,r,w,c,dash){g.lineWidth=w;g.strokeStyle=c;g.setLineDash(dash||[]);g.beginPath();for(let i=2;i<r.length;i+=2)g.lineTo(r[i]/10,r[i+1]/10);g.stroke()}
function polygon(g,rings){g.beginPath();for(const r of rings){for(let i=0;i<r.length;i+=2)i?g.lineTo(r[0+i]/10,r[i+1]/10):g.moveTo(r[0]/10,r[1]/10);g.closePath()}}
// 건물이 성긴 곳만 풀밭 바탕을 쓴다
const lawn=d=>{if(d.n>=220)return true;let A=0;for(const b of d.b){const r=b[7];let a=0;for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)a+=r[j]*r[i+1]-r[i]*r[j+1];A+=Math.abs(a)/200}return A<56000}
export function tileMap(d){
 const c=document.createElement('canvas');c.width=1536;c.height=1024;const g=c.getContext('2d');g.scale(2.56,2.56);g.translate(300,200)
 g.fillStyle=CSS.base[d.cult];g.fillRect(-300,-200,600,400);g.lineJoin='round';g.lineCap='round'
 // 건물과 큰길에서 떨어진 땅은 풀밭으로 둔다
 if(d.cult!=='me'&&d.mode!=='beach'&&!/광장|톈안먼|자금성|기년전|소칼로|해변|비치/.test(d.name)&&lawn(d)){
  g.fillStyle='#75884f';g.fillRect(-300,-200,600,400);g.fillStyle=g.strokeStyle=CSS.base[d.cult]
  g.lineWidth=26;for(const b of d.b){polygon(g,[b[7]]);g.fill();g.stroke()}
  for(const r of d.r)if(r[1]<2)strokeRoad(g,r,r[0]/10+15,CSS.base[d.cult])
 }
 const r=rng(d.n+.3)
 const fill={1:'#6f8a4d',5:'#56733f',3:'#dcc9a0',4:'#5f8f5c',6:d.cult==='eu'||d.cult==='la'?'#b9aa90':'#b7b0a3',8:'#9b8f7e',2:'#3f6f7c'}
 for(const k of [5,1,4,3,6,2,8])for(const [kind,...rings] of d.a)if(kind===k){polygon(g,rings);g.fillStyle=fill[k];g.fill('evenodd');if(k===4){g.lineWidth=.3;g.strokeStyle='#e9e7dc';g.stroke()}}
 for(const [,...l] of d.l.filter(l=>!l[0]))strokeRoad(g,[0,0,...l],4.2,'#7d7468')
 const R=d.r.filter(r=>r[1]<8)
 for(const r of R)if(r[1]===0&&r[0]>=54)strokeRoad(g,r,r[0]/10+4.6,'#b3aca0')
 for(const r of R)if(r[1]>1)strokeRoad(g,r,r[0]/10,'#b9ae9b')
 for(const r of R)if(r[1]===1)strokeRoad(g,r,r[0]/10,'#b6ab99')
 for(const r of R)if(!r[1])strokeRoad(g,r,r[0]/10,'#5d5e60')
 for(const r of R)if(!r[1]&&r[0]>=80)strokeRoad(g,r,.22,'#d9d5c4',[3,4])
 // 잔디와 흙의 얼룩
 g.globalAlpha=.05;for(let i=0;i<900;i++){g.fillStyle=r()<.5?'#000':'#fff';g.beginPath();g.arc(r()*600-300,r()*400-200,1+r()*7,0,7);g.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
export function nearMask(d,[X,Z]){
 const c=document.createElement('canvas');c.width=c.height=1536;const g=c.getContext('2d',{willReadFrequently:false})
 g.fillStyle='#000';g.fillRect(0,0,1536,1536);g.translate(768,768);g.scale(8,8);g.translate(-X,-Z);g.lineJoin='round';g.lineCap='round'
 const R=d.r.filter(r=>r[1]<8),car=R.filter(r=>!r[1]),PAVE='#00ff00',ROAD='#ff0000'
 for(const [k,...rings] of d.a)if(k===6){polygon(g,rings);g.fillStyle=PAVE;g.fill('evenodd')}
 for(const r of car)strokeRoad(g,r,r[0]/10+(r[0]>=54?5.4:1.2),PAVE)
 for(const r of R)if(r[1])strokeRoad(g,r,r[0]/10,PAVE)
 for(const r of car)strokeRoad(g,r,r[0]/10,ROAD)
 // 건물 둘레의 접촉 그늘
 const q=document.createElement('canvas');q.width=q.height=768;const s=q.getContext('2d');s.translate(384,384);s.scale(4,4);s.translate(-X,-Z)
 for(const [h,low,,,,,f,ring] of d.b)if(low<15&&!(f&8)){path(s,ring);s.fill()}
 g.resetTransform();g.globalCompositeOperation='destination-out';g.globalAlpha=.6;g.filter='blur(13px)';g.drawImage(q,0,0,1536,1536)
 const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=8;return t
}
export function offset(r,o){
 if(!o)return r
 const p=[];for(let i=2;i<r.length;i+=2)p.push([r[i],r[i+1]])
 const out=[0,0]
 p.forEach((b,i)=>{const a=p[Math.max(0,i-1)],c=p[Math.min(p.length-1,i+1)],L=Math.hypot(c[0]-a[0],c[1]-a[1])||1;out.push(b[0]-(c[1]-a[1])/L*o*10,b[1]+(c[0]-a[0])/L*o*10)})
 return out
}
export function junctions(car){
 const m=new Map(),key=(x,z)=>Math.round(x/8)+','+Math.round(z/8),nodes=[],cross=[]
 for(const r of car)if(r[0]>=54)for(let i=2;i<r.length;i+=2){const k=key(r[i],r[i+1]);(m.get(k)??m.set(k,[]).get(k)).push([r,i])}
 for(const list of m.values()){
  const arm=[]
  for(const [r,i] of list)for(const j of [i-2,i+2])if(j>=2&&j<r.length){const dx=r[j]-r[i],dz=r[j+1]-r[i+1],L=Math.hypot(dx,dz)/10;if(L>.5)arm.push([dx/10/L,dz/10/L,r[0]/10,L])}
  if(arm.length<3)continue
  const [r,i]=list[0],x=r[i]/10,z=r[i+1]/10,big=Math.max(...arm.map(a=>a[2]));nodes.push([x,z,big*.62])
  if(big>=8)for(const [ux,uz,w,L] of arm){const D=big/2+3.4;if(w>=7&&L>D+3)cross.push([x+ux*D,z+uz*D,ux,uz,w])}
 }
 return {nodes,cross}
}
let asphalt
const image=u=>{const t=new T.TextureLoader().load(new URL(u,document.baseURI).href);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
export function groundMaterial(d,origin,mask,map){
 const mat=new T.MeshLambertMaterial({map});asphalt??=image('t/asphalt_02.webp')
 const slab={kr:'vec2(.3,.3)',jp:'vec2(.3,.3)',hk:'vec2(.4,.4)',tw:'vec2(.3,.3)',cn:'vec2(.5,.5)',eu:'vec2(.62,.4)',us:'vec2(1.5,1.5)'}[d.cult]||'vec2(.5,.5)'
 const tone={kr:'vec3(.47,.44,.39)',jp:'vec3(.46,.44,.41)',eu:'vec3(.50,.44,.35)',us:'vec3(.52,.50,.46)',me:'vec3(.58,.48,.33)',hk:'vec3(.44,.41,.37)'}[d.cult]||'vec3(.47,.42,.35)'
 mat.onBeforeCompile=s=>{
  s.uniforms.roadMask=mask;s.uniforms.asphalt={value:asphalt};s.uniforms.roadOrigin={value:new T.Vector2(...origin)}
  s.uniforms.seaLevel={value:d.lev??-99}
  s.vertexShader='varying float high;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n high=position.y;')
  s.fragmentShader=`varying float high;uniform float seaLevel;uniform sampler2D roadMask,asphalt;uniform vec2 roadOrigin;
  float g1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
  float g2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(g1(i),g1(i+vec2(1,0)),f.x),mix(g1(i+vec2(0,1)),g1(i+1.),f.x),f.y);}
  float seam(float x,float w,float fw){float d=abs(fract(x-.5)-.5);return mix(1.-smoothstep(w,w+fw+1e-4,d),2.*w,smoothstep(.25,.7,fw));}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 at=(vMapUv-.5)*vec2(600.,-400.),st=(at-roadOrigin)/192.+.5,fw=max(fwidth(at),vec2(1e-5));
   float fade=1.-smoothstep(.40,.497,max(abs(st.x-.5),abs(st.y-.5)));
   vec4 m=texture2D(roadMask,st),lane=m;
   float tarW=smoothstep(.35,.65,m.r)*fade,paveW=smoothstep(.35,.65,m.g)*(1.-smoothstep(.35,.65,m.r))*fade;
   float grain=mix(g1(floor(at*9.)),.5,smoothstep(.05,.2,max(fw.x,fw.y))),broad=g2(at*.22),mid=g2(at*1.3);
   vec3 c=diffuseColor.rgb*(.9+.2*broad)*(.95+.1*grain);
   // 비탈에 걸친 물빛은 바위와 흙으로
   float slope=fwidth(high)/max(fw.x+fw.y,1e-4),wet=smoothstep(.02,.07,c.b-c.r)*smoothstep(.10,.26,slope);c=mix(c,vec3(.27,.25,.2)*(.7+.6*broad)*(.8+.4*mid),wet);
   // 풀밭
   float grassy=smoothstep(.02,.07,c.g-max(c.r,c.b));c*=mix(1.,.72+.56*g2(at*vec2(7.,9.)),grassy*(1.-smoothstep(.1,.5,fw.x)));
   // 아스팔트: 보수 자국, 균열, 맨홀
   vec3 tar=texture2D(asphalt,at*.21).rgb;tar=vec3(dot(tar,vec3(.333)));tar=mix(vec3(.062,.063,.066),tar*tar*.36+.03,.6)*(.86+.3*broad);
   vec2 pc=at/vec2(7.3,5.1),pi=floor(pc),pf=fract(pc);float pr=g1(pi+3.);vec2 half_=vec2(.12+.3*g1(pi+7.),.08+.2*g1(pi+9.)),pd=abs(pf-.5)-half_;
   float patch_=step(.62,pr)*(1.-step(0.,max(pd.x,pd.y)));tar*=1.-.27*patch_*step(.5,g1(pi+2.))+.16*patch_*step(g1(pi+2.),.5);
   float rim=step(.62,pr)*(1.-smoothstep(.004,.012+fw.x*.2,abs(max(pd.x,pd.y))));tar*=1.-.4*rim;
   float crack=abs(g2(at*.55+g2(at*2.1)*.6)-.5);tar*=1.-.4*(1.-smoothstep(.002,.007+fw.x*.5,crack))*step(.72,g2(at*.16+9.));
   vec2 mc=at/11.7,mi=floor(mc),mo=(fract(mc)-.5-.3*(vec2(g1(mi+1.),g1(mi+5.))-.5))*11.7;float md=length(mo);
   float lid=step(.45,g1(mi+13.))*(1.-smoothstep(.33,.35+fw.x,md));tar=mix(tar,vec3(.10,.10,.098)*(.7+.6*step(.5,fract(md*13.))*(1.-smoothstep(.02,.06,fw.x))+.2),lid*(1.-smoothstep(.1,.4,fw.x)));
   // 보도: 블록 줄눈
   vec2 q=at/${slab},qf=fw/${slab};q.x+=.5*mod(floor(q.y),2.);float sm=max(seam(q.x,.018,qf.x),seam(q.y,.02,qf.y));
   vec3 pave=${tone}*(.86+.26*mix(.5,g1(floor(q)),1.-smoothstep(.3,1.,qf.x)))*(1.-.36*sm)*(.9+.2*broad);
   pave*=1.-.13*step(.93,g2(at*3.));
   // 길이 아닌 도시 바닥도 큰 판석으로 덮는다. 풀밭과 모래는 그대로 둔다
   float sandy=smoothstep(.085,.14,c.r-c.b);vec2 Q=at/vec2(1.2,1.2),QF=fw/1.2;Q.x+=.5*mod(floor(Q.y),2.);float SM=max(seam(Q.x,.009,QF.x),seam(Q.y,.009,QF.y));
   c*=mix(1.,(1.-.3*SM)*(.88+.22*mix(.5,g1(floor(Q)),1.-smoothstep(.3,1.,QF.x))),fade*(1.-grassy)*(1.-sandy)*(1.-smoothstep(.03,.08,c.b-c.r)));
   float pond=smoothstep(.02,.07,c.b-c.r-.02)*(1.-paveW)*(1.-tarW);c=mix(c,vec3(.085,.21,.29)*(.9+.2*g2(at*vec2(.5,1.7))),pond);c=mix(c,pave,paveW);c=mix(c,tar,tarW);
   float tide=high-seaLevel+.1*(g2(at*.09)-.5)+.05*(g2(at*.8)-.5),shore=sandy*(1.-grassy)*(1.-tarW);
   c*=1.-.34*shore*(1.-smoothstep(.14,.3,tide));c=mix(c,vec3(.8,.84,.84),shore*step(-.2,tide)*(1.-smoothstep(.02,.06,abs(tide-.09)))*(.5+.5*g2(at*3.)));
   c*=mix(1.,.34+.66*lane.a,fade);
   diffuseColor.rgb=c;`)
 }
 mat.customProgramCacheKey=()=>'ground'+d.cult
 return mat
}
export function terrain(d,ground,mat){
 const dense=d.dem.length===121*81?2:1,g=new T.PlaneGeometry(600,400,60*dense,40*dense);g.rotateX(-Math.PI/2)
 const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,ground(p.getX(i),p.getZ(i)));g.computeVertexNormals()
 const m=new T.Mesh(g,mat);m.receiveShadow=true;m.name='ground';return m
}
export function rim(ground){
 const out=sheet(),v=j=>[j<60?j*10-300:j<100?300:j<160?300-(j-100)*10:-300,j<60?-200:j<100?(j-60)*10-200:j<160?200:200-(j-160)*10]
 for(let i=0;i<200;i++){const [x,z]=v(i),[u,w]=v((i+1)%200),a=[x,ground(x,z),z],b=[u,ground(u,w),w];out.quad(a,b,[u,-1,w],[x,-1,z],0x866346)}
 return out.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
}
// 물: 하늘을 비추는 잔물결. 수면 높이는 물가 표고에서 추정한다.
export function water(d,ground,night,clock){
 const out=sheet();let any=0,order=-1
 for(const [k,ring,...holes] of d.a)if(k===2){order++
  const P=[];for(let i=0;i<ring.length;i+=2)P.push([ring[i]/10,ring[i+1]/10])
  const inside=[];const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.max(-300,Math.min(...xs)),x1=Math.min(300,Math.max(...xs)),z0=Math.max(-200,Math.min(...zs)),z1=Math.min(200,Math.max(...zs))
  for(let i=1;i<12;i++)for(let j=1;j<12;j++){const x=x0+(x1-x0)*i/12,z=z0+(z1-z0)*j/12;if(inPoly(P,x,z))inside.push(ground(x,z))}
  if(!inside.length)inside.push(ground((x0+x1)/2,(z0+z1)/2));inside.sort((a,b)=>a-b)
  const y=d.wl?.[order]??d.lev??inside[Math.floor(inside.length*.35)]+(d.n<220?.22:1.05)
  const V=[P,...holes.map(h=>{const q=[];for(let i=0;i<h.length;i+=2)q.push([h[i]/10,h[i+1]/10]);return q})].map(r=>r.map(p=>new T.Vector2(...p))),all=V.flat()
  for(const t of T.ShapeUtils.triangulateShape(V[0],V.slice(1)))out.tri(...t.map(i=>[all[i].x,y,all[i].y]),0xffffff,0,0,null,null,null,null,[0,1,0]);any++
 }
 if(!any||!out.count)return null
 const mat=new T.MeshLambertMaterial({color:0x234a55})
 mat.onBeforeCompile=s=>{s.uniforms.darkness=night;s.uniforms.tick=clock
  s.vertexShader='varying vec3 lake,toEye;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n lake=position;toEye=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 lake,toEye;uniform float darkness,tick;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=lake.xz;float fw=max(fwidth(p.x),fwidth(p.y)),D=length(toEye);
   vec2 n=vec2(0.);float A=.036,F=.62;vec2 q=p;
   for(int i=0;i<6;i++){float a=float(i)*1.9+.4;vec2 dr=vec2(cos(a),sin(a));float ph=dot(q,dr)*F+tick*(.55+.35*float(i))+.7*sin(dot(q,dr.yx*vec2(1.,-1.))*F*.43+float(i));n+=dr*cos(ph)*A*(1.-smoothstep(.25,.9,fw*F*.35));q+=dr.yx*.22*sin(ph);A*=.8;F*=1.83;}
   vec3 e=normalize(toEye),N=normalize(vec3(n.x,1.,n.y)),r=reflect(-e,N);r.y=abs(r.y);float cs=clamp(dot(e,N),0.,1.),k=.04+.86*pow(1.-cs,4.2);
   vec3 sky=mix(vec3(.66,.76,.84),vec3(.17,.36,.62),pow(clamp(r.y,0.,1.),.5))*mix(1.,.1,darkness);
   vec3 sun=normalize(vec3(.42,.5,.3));float gl=pow(max(dot(r,sun),0.),180.)*1.6*(1.-darkness);
   float big=.5+.5*sin(p.x*.043+1.3*sin(p.y*.021))*sin(p.y*.051+sin(p.x*.017));
   diffuseColor.rgb*=mix(vec3(.72,.86,.9),vec3(1.12,1.1,1.),big)*(.92+n.x*2.+n.y*1.5);totalEmissiveRadiance+=sky*k*.7+gl*vec3(1.,.92,.78);`)}
 mat.polygonOffset=false;const m=out.mesh(mat);m.name='water';m.castShadow=false;return m
}
const seg=(r,step,fn)=>{let s=0;for(let i=4;i<r.length;i+=2){const x=r[i-2]/10,z=r[i-1]/10,dx=r[i]/10-x,dz=r[i+1]/10-z,L=Math.hypot(dx,dz);if(L<.05)continue;const n=Math.max(1,Math.round(L/step));for(let j=0;j<n;j++)fn(x+dx*j/n,z+dz*j/n,x+dx*(j+1)/n,z+dz*(j+1)/n,dx/L,dz/L,s+L*j/n);s+=L}}
export function segDist(r,x,z){let b=1e9;for(let i=4;i<r.length;i+=2){const X=r[i-2]/10,Z=r[i-1]/10,dx=r[i]/10-X,dz=r[i+1]/10-Z,t=T.MathUtils.clamp(((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz||1),0,1);b=Math.min(b,Math.hypot(X+dx*t-x,Z+dz*t-z))}return b}
// 경계석과 한 단 높은 보도, 측구, 빗물받이
export function curbs(out,d,ground,[X,Z],reach){
 const car=d.r.filter(r=>!r[1]&&segDist(r,X,Z)<reach+8),wide=car.filter(r=>r[0]>=54)
 const stone=0xb9b4aa,pave={kr:0xb1aa9d,jp:0xb0aca4,hk:0xaba59b,eu:0xb9ad99,us:0xb9b5ac,me:0xcdbb98}[d.cult]||0xb0a797,H=.13
 for(const r of wide){const w=r[0]/20,sw=Math.min(3,1.5+w*.28)
  for(const s of [1,-1])seg(offset(r,w*s),1.6,(x,z,u,v,ux,uz,t)=>{
   const mx=(x+u)/2,mz=(z+v)/2;if(Math.hypot(mx-X,mz-Z)>reach)return
   const nx=-uz*s,nz=ux*s
   for(const q of car)if(q!==r&&segDist(q,mx+nx*.3,mz+nz*.3)<q[0]/20+.25)return
   const P=(e,h,a,b)=>[a+nx*e,ground(a+nx*e,b+nz*e)+h,b+nz*e],up=[0,1,0]
   out.quad(P(-.42,.012,x,z),P(-.42,.012,u,v),P(0,.012,u,v),P(0,.012,x,z),0x8d8b86,K.plain,.2,null,null,null,null,null,up)
   if(Math.floor(t/1.6)%11===4)out.quad(P(-.4,.018,x,z),P(-.4,.018,u,v),P(-.04,.018,u,v),P(-.04,.018,x,z),0x2c2d2f,K.bars,.2,[0,0],[1.6,0],[1.6,.3],[0,.3],null,up)
   out.quad(P(0,0,x,z),P(0,0,u,v),P(.015,H,u,v),P(.015,H,x,z),stone,0,.2,null,null,null,null,null,[-nx,.2,-nz])
   out.quad(P(.015,H,x,z),P(.015,H,u,v),P(.17,H+.004,u,v),P(.17,H+.004,x,z),stone,0,.2,null,null,null,null,null,up)
   if(Math.floor(t/1.6)!==Math.floor((t+1.6)/1.6))out.quad(P(.012,H+.006,x,z),P(.012,H+.006,x+ux*.02,z+uz*.02),P(.17,H+.006,x+ux*.02,z+uz*.02),P(.17,H+.006,x,z),0x77736b,0,0,null,null,null,null,null,up)
   const uv=(e,a)=>[a,e];out.quad(P(.17,H,x,z),P(.17,H,u,v),P(sw,H,u,v),P(sw,H,x,z),pave,K.pave,.3,uv(.17,t),uv(.17,t+1.6),uv(sw,t+1.6),uv(sw,t),null,up)
   if(d.cult==='kr'||d.cult==='jp')if(w>3.8)out.quad(P(.62,H+.006,x,z),P(.62,H+.006,u,v),P(.92,H+.006,u,v),P(.92,H+.006,x,z),0xc9992f,K.pave,.3,uv(.6,t),uv(.6,t+1.6),uv(.9,t+1.6),uv(.9,t),null,up)
   out.quad(P(sw,H,x,z),P(sw,H,u,v),P(sw+.01,-.1,u,v),P(sw+.01,-.1,x,z),pave,0,.3,null,null,null,null,null,[nx,0,nz])
  })
 }
}
// 차선, 가장자리선, 횡단보도, 덧씌운 포장 띠
export function markings(out,d,ground,[X,Z],reach){
 const car=d.r.filter(r=>!r[1]&&segDist(r,X,Z)<reach+8),up=[0,1,0],W=0xd8d6cd,Y=0xd9981f
 const {nodes,cross}=junctions(car)
 const inside=(r,x,z)=>car.some(q=>q!==r&&segDist(q,x,z)<q[0]/20+.15)||cross.some(([a,b,ux,uz,w])=>Math.abs((x-a)*ux+(z-b)*uz)<3.4&&Math.abs((x-a)*uz-(z-b)*ux)<w/2+.5)
 const ribbon=(r,off,w,c,dash,h=.02)=>seg(offset(r,off),1,(x,z,u,v,ux,uz,t)=>{
  if(Math.hypot(x-X,z-Z)>reach||dash&&t%(dash[0]+dash[1])>dash[0])return
  if(inside(r,(x+u)/2,(z+v)/2))return
  const nx=-uz*w/2,nz=ux*w/2,P=(a,b,s)=>[a+nx*s,ground(a+nx*s,b+nz*s)+h,b+nz*s]
  out.quad(P(x,z,-1),P(u,v,-1),P(u,v,1),P(x,z,1),c,K.plain,.3,null,null,null,null,null,up)})
 for(const r of car){const w=r[0]/10
  if(w>=5.4)for(const s of [1,-1])ribbon(r,s*(w/2-.55),.12,d.cult==='kr'&&w<9?Y:W)
  if(w>=7)for(const [o,p] of [[-.28,1.5],[.3,1.1]])ribbon(r,w*o,p,0x3a3b3d,null,.008)
  if(w>=8){if(d.cult==='kr'||/us|la/.test(d.cult))for(const s of [1,-1])ribbon(r,s*.14,.11,Y);else ribbon(r,0,.13,W,[4,4]);if(w>=12.5)for(const s of [1,-1])ribbon(r,s*w/4,.13,W,[3,5])}
 }
 for(const [x,z,ux,uz,w] of cross){if(Math.hypot(x-X,z-Z)>reach)continue
  const q=(a,b)=>{const u=x+ux*a-uz*b,v=z+uz*a+ux*b;return [u,ground(u,v)+.022,v]}
  for(let v=-w/2+.35;v<w/2-.3;v+=1.02)out.quad(q(-1.6,v),q(1.6,v),q(1.6,v+.52),q(-1.6,v+.52),W,0,.3,null,null,null,null,null,up)
  out.quad(q(2.9,-w/2+.4),q(3.25,-w/2+.4),q(3.25,-.2),q(2.9,-.2),W,0,.3,null,null,null,null,null,up)}
}
// 고가와 다리. 상판, 난간, 교각.
export function viaducts(out,d,ground,wet){
 const ribbon=(r,half,Y,c,rail,pier)=>{
  let last=-99
  seg(r,6,(x,z,u,v,ux,uz,t)=>{
   if(Math.max(Math.abs(x),Math.abs(u))>330||Math.max(Math.abs(z),Math.abs(v))>230)return
   const y=Y(x,z,t),q=Y(u,v,t+6),P=(e,h,a,b,y)=>[a-uz*e,y+h,b+ux*e]
   out.quad(P(-half,0,x,z,y),P(-half,0,u,v,q),P(half,0,u,v,q),P(half,0,x,z,y),c,0,.3,null,null,null,null,null,[0,1,0])
   out.quad(P(-half,-1.1,x,z,y),P(-half,-1.1,u,v,q),P(half,-1.1,u,v,q),P(half,-1.1,x,z,y),0x8f8b83,0,.3,null,null,null,null,null,[0,-1,0])
   for(const s of [1,-1]){const e=half*s,n=[-uz*s,0,ux*s];out.quad(P(e,-1.1,x,z,y),P(e,-1.1,u,v,q),P(e,rail,u,v,q),P(e,rail,x,z,y),0xb5b0a6,K.sheet,.3,null,null,null,null,null,n);out.quad(P(e-.25*s,rail,x,z,y),P(e-.25*s,rail,u,v,q),P(e,rail,u,v,q),P(e,rail,x,z,y),0xc2bdb3,0,.3,null,null,null,null,null,[0,1,0]);out.quad(P(e-.25*s,0,x,z,y),P(e-.25*s,0,u,v,q),P(e-.25*s,rail,u,v,q),P(e-.25*s,rail,x,z,y),0xaaa59b,0,.3,null,null,null,null,null,n.map(a=>-a))}
   if(pier&&t-last>=24){const g=ground(x,z);if(y-g>3.4){last=t;for(const e of half>4?[-half*.5,half*.5]:[0]){const R=.75,cx=x-uz*e,cz=z+ux*e;for(let i=0;i<10;i++){const a=i/10*6.283,b=(i+1)/10*6.283;out.quad([cx+Math.cos(a)*R,g-1.5,cz+Math.sin(a)*R],[cx+Math.cos(b)*R,g-1.5,cz+Math.sin(b)*R],[cx+Math.cos(b)*R,y-2,cz+Math.sin(b)*R],[cx+Math.cos(a)*R,y-2,cz+Math.sin(a)*R],0xb9b4aa,K.plaster,.4,null,null,null,null,null,[Math.cos(a),0,Math.sin(a)])}}
     const e=half*.92;for(const [a,b,n] of [[-.9,-.9,[-ux,0,-uz]],[.9,.9,[ux,0,uz]]])out.quad([x-uz*-e+ux*a,y-2.1,z+ux*-e+uz*a],[x-uz*e+ux*a,y-2.1,z+ux*e+uz*a],[x-uz*e+ux*a,y-1.1,z+ux*e+uz*a],[x-uz*-e+ux*a,y-1.1,z+ux*-e+uz*a],0xaca79d,0,.3,null,null,null,null,null,n)}}
  })
 }
 for(const r of d.r)if(r[1]>=8){
  const layer=r[1]>>3,cls=r[1]&7,n=r.length,p=[];let over=0,len=0
  seg(r,5,(x,z,u,v)=>{p.push([x,z]);len+=Math.hypot(u-x,v-z);if(wet(x,z))over++});if(!p.length)continue
  const a=ground(r[2]/10,r[3]/10),b=ground(r[n-2]/10,r[n-1]/10),river=over/p.length>.3
  const low=Math.max(a,b),lift=river?(len>260?9:.7):5.6*layer
  const Y=river?(x,z,t)=>low+lift+Math.min(1.6,len*.02)*Math.sin(Math.PI*Math.min(1,t/len)):(x,z,t)=>Math.max(ground(x,z),low)+lift*Math.min(1,len<60&&cls?1:1)
  ribbon(r,Math.max(1.2,r[0]/20+.4),Y,cls?0xa39a8c:0x5b5c5e,cls?1.05:.85,true)
 }
 for(const l of d.l)if(l[0])ribbon([0,0,...l.slice(1)],2.3,(x,z)=>ground(x,z)+7.2,0x7d766c,1.1,true)
}
