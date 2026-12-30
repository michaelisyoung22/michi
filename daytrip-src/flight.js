import {surround} from './panorama.js'
import {contactPass} from './contact.js'
import {heightField} from './courtyard.js'
import * as T from 'three'
import {slice,layout,streetscape} from './streetscape.js'
const mix=T.MathUtils.lerp,s=T.MathUtils.smoothstep
const rad=Math.PI/180
export const seconds=1.25
export function viewEntry(camera,site,night){
 const {scale,n,ground}=site.userData
 const [x,z,fx,fz,back,width]=site.userData.route

 const yaw=Math.atan2(-fx,-fz)
 const az=Math.atan2(camera.position.x,camera.position.z)
 const turn=Math.atan2(Math.sin(yaw-az),Math.cos(yaw-az))
 const dy=ground(x+fx*13,z+fz*13)-ground(x,z)
 const tilt=({0:12,38:10,174:10}[n]??site.userData.tilt??(width>2?8:4))*rad+([0,47,82,174,210,34,38,74,80,126,177,207,6,21,40,111,116,117,118,124,128,134,112].includes(n)?0:T.MathUtils.clamp(Math.atan2(dy,13),-.24,.26))
 return {site,scale,night,n,ground,x,z,fx,fz,back,width,tilt,az,turn,
  origin:site.position.clone(),start:camera.position.clone(),pitch:Math.asin(camera.position.y/camera.position.length()),
  shift:camera.projectionMatrix.elements[9],fov:camera.fov}
}
// 도시 화면의 비스듬한 각도를 크게 벗어나지 않고 지붕 위를 지나 거리로 미끄러져 내려간다.
// swoops.js에는 뒤쪽 건물에 닿지 않는 가장 낮은 활강 각도가 지점별로 들어 있다(plan-swoops.mjs).
export function fly(c,t,aspect,e){
 const {scale,origin,start,ground,x,z,fx,fz,back,tilt,az,turn}=e
 const plan=e.swoop??e.site.userData.data.sw?.[e.pano?1:0]??40
 // 음수는 도착점 바로 뒤가 막힌 곳이다. 높은 곳에서 수평 이동을 먼저 끝낸다.
 const steep=Math.abs(plan)*rad,early=plan<0
 const k=s(t,0,.4)
 const distance=back*(1-(early?s(t,.12,.4):s(t,.5,1)))
 const X=x-fx*distance,Z=z-fz*distance
 const yaw=az+turn*s(t,.03,.58)
 const a=mix(e.pitch,steep,s(t,.02,.42))
 const wide=aspect>1?58:78
 const fov=mix(e.fov,wide,s(t,.015,.6))
 const initial=start.length()/scale*Math.tan(e.fov*rad/2)
 const final=1.7*Math.tan(wide*rad/2)/Math.sin(steep)
 // 앞에서 빠르게 붙고 마지막 1/3에서 길게 감속한다.
 const v=Math.pow(t,.74),u=v*v*(3-2*v)
 const span=Math.exp(mix(Math.log(initial),Math.log(final),u))
 const r=span/Math.tan(fov*rad/2)
 const reach=Math.cos(a)*r*(1-s(t,.7,1))
 const pitch=mix(a,-tilt,s(t,.46,.94))
 const px=Math.sin(yaw)*reach+X,pz=Math.cos(yaw)*reach+Z
 const Y=mix(ground(px,pz),ground(X,Z),s(reach,6,60))
 const offset=Math.pow(1-t,10)
 c.position.set(Math.sin(yaw)*reach+X*(1-offset),Math.sin(a)*r+Y*k,Math.cos(yaw)*reach+Z*(1-offset))
 c.position.multiplyScalar(scale).addScaledVector(origin,1-offset)
 c.rotation.set(-pitch,yaw,0,'YXZ')
 c.aspect=aspect;c.fov=fov
 c.near=scale*Math.max(.12,r*.012);c.far=Math.max(120,scale*(r+4000))
 c.updateProjectionMatrix()
 c.projectionMatrix.elements[9]=e.shift*(1-k)
 c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
}
// 맑은 하늘: 위로 갈수록 짙어지는 푸른색에 옅은 구름
function heavens(night){
 return new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{dark:night,sunAt:{value:new T.Vector3(0,1,0)}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform float dark;uniform vec3 sunAt;
  float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(vec3(.66,.80,.93),vec3(.16,.37,.70),pow(y,.62));
   vec2 q=d.xz/(d.y+.22)*1.5;float k=n(q)*.5+n(q*2.1+3.)*.27+n(q*4.3+7.)*.15+n(q*9.)*.08;c=mix(c,vec3(.95,.96,.97),smoothstep(.52,.86,k)*.62*smoothstep(.02,.22,y));
   c+=vec3(.30,.22,.12)*pow(max(dot(d,sunAt),0.),7.)*.5;c=mix(c,vec3(.80,.86,.90),.55*(1.-smoothstep(0.,.13,y)));
   vec3 m=mix(vec3(.035,.05,.10),vec3(.008,.014,.045),pow(y,.5))+vec3(.10,.06,.03)*(1.-smoothstep(0.,.2,y));
   m+=step(.9986,h(floor(d.xz/(y+.3)*240.)))*smoothstep(.1,.4,y)*.6;gl_FragColor=vec4(mix(c,m,dark),1.);}`})
}
export function prepare(e,board){
 const {site,n,scale,night,ground,x,z,fx,fz,back}=e
 const camera=new T.PerspectiveCamera()
 const info=site.userData,{far}=info,walls=info.walls()
 const field=heightField(walls,x,z)
 const life=streetscape(layout(e,info,info.data.r,field.userData.grid,slice(walls,x,z,ground)),{night})
 field.dispose()
 life.light(night.value);site.add(life.group);info.refine()
 const oldFog=board.fog
 const fog=new T.Fog(0xe2e6e5,1,100)
 const sun=board.children.find(o=>o.isDirectionalLight)
 const sunColor=sun.color.clone()
 const ambient=board.children.find(o=>o.isHemisphereLight)
 const skyLight=ambient.color.clone(),bounce=ambient.groundColor.clone()
 const orig=sun.position.clone(),shadow=sun.shadow.camera,bias=sun.shadow.normalBias,depthBias=sun.shadow.bias
 const restore=()=>{sun.intensity=power;ambient.intensity=fill;sun.color.copy(sunColor);ambient.color.copy(skyLight);ambient.groundColor.copy(bounce);sun.position.copy(orig);sun.target.position.set(0,0,0);sun.target.updateMatrixWorld()
  Object.assign(shadow,{left:-10,right:10,top:10,bottom:-10});shadow.updateProjectionMatrix();sun.shadow.normalBias=bias;sun.shadow.bias=depthBias}
 const hidden=board.children.filter(o=>o.isGroup&&o!==site)
 const heaven=heavens(night),sky=new T.Mesh(new T.SphereGeometry(scale*2350,48,32),heaven)
 // 해는 도착 시선의 뒤쪽 옆에서 비춰 간판이 붙은 벽과 길바닥에 그림자가 지게 한다.
 const side=n%2?1:-1,az2=Math.atan2(-fx,-fz)+side*.66,low=.62,sunDir=new T.Vector3(Math.sin(az2)*Math.cos(low),Math.sin(low),Math.cos(az2)*Math.cos(low)).multiplyScalar(orig.length());heaven.uniforms.sunAt.value.copy(sunDir).normalize()
 sky.visible=false;board.add(sky)
 function pose(i,aspect,pan,tilt){
  fly(camera,1,aspect,e)
  if(i!==1){
   const dx=i===0?back:back*.7
   const X=x-fx*dx,Z=z-fz*dx
   // 360° 사진에서는 촬영 지점을 벗어나지 않고 화각만 좁힌다.
   camera.position.set(X,ground(X,Z)+(i===0?30:e.pano?1.7:7),Z).multiplyScalar(scale).add(e.origin)
   camera.rotation.x=i===0?-.51:e.tilt*.53
   camera.fov=i===0?(aspect>1?53.13:73.74):(aspect>1?16.07:23.91)
   camera.updateProjectionMatrix()
  }
  camera.rotateY(pan);camera.rotateX(tilt)
 }
 const pass=contactPass(scale)
 const panorama=surround(e,pass.uniforms)
 let close=false,phase=0
 const power=sun.intensity,fill=ambient.intensity
 const daylight=new T.Color(0xffe0b8),shade=new T.Color(0xdbe6fb),paving=new T.Color(0xc0b09f)
 function render(renderer,t){
  // 높은 곳에서 거리용 해로 한 번 바꾸고 그림자 범위를 화면보다 넓은 상태에서 세 번 좁힌다.
  const height=Math.max(1,(camera.position.y-e.origin.y)/scale-ground(x,z))
  const stage=height>1500?0:height>240?1:height>60?2:3
  if(stage!==phase){
   phase=stage
   if(stage){
    const r=scale*[0,430,190,72][stage]
    const center=new T.Vector3(x,ground(x,z),z).multiplyScalar(scale).add(e.origin)
    sun.target.position.copy(center);sun.target.updateMatrixWorld();sun.position.copy(sunDir).add(center)
    Object.assign(shadow,{left:-r,right:r,top:r,bottom:-r});shadow.updateProjectionMatrix()
    sun.shadow.normalBias=Math.max(.002*r/10,.085*scale);sun.shadow.bias=-.00008
   }else restore()
   renderer.shadowMap.needsUpdate=true
  }
  const warm=s(t,.12,.62)*(1-night.value)
  sun.color.copy(sunColor).lerp(daylight,warm)
  ambient.color.copy(skyLight).lerp(shade,warm);ambient.groundColor.copy(bounce).lerp(paving,warm)
  sun.intensity=power*(1+.04*warm);ambient.intensity=fill*(1+.95*warm)
  const near=height<620
  if(near!==close){close=near;hidden.forEach(g=>g.visible=!near);far.visible=sky.visible=near}
  sky.position.copy(camera.position)
  fog.color.set(0xdfe3e2).lerp(new T.Color(0x182538),night.value)
  // 이웃 도시 모형을 실제 주변 지형으로 바꾸는 높이에서는 안개가 바깥을 덮고, 내려오면서 걷힌다.
  const veil=s(height,40,520)
  fog.near=scale*mix(90,height*1.9,veil);fog.far=scale*mix(2300,height*4.6+300,veil)
  board.fog=near||height<2200?fog:oldFog
  if(!near){const out=s(height,620,2200);fog.near*=1+out*3;fog.far*=1+out*6}
  panorama?.update(t,camera)
  pass.draw(renderer,board,camera,t)
 }
 // 셰이더 컴파일과 텍스처 전송을 출발 전에 끝내 하강 중에 멈칫하지 않게 한다.
 function warm(renderer,aspect){
  if(!renderer.isWebGLRenderer)return
  for(const t of [.5,1]){fly(camera,t,aspect,e);render(renderer,t)}
  pass.reset()
 }
 function dispose(){
  hidden.forEach(g=>g.visible=true);far.visible=false
  panorama?.dispose();life.dispose()
  pass.dispose()
  restore();board.fog=oldFog;board.remove(sky);sky.material.dispose();sky.geometry.dispose()
  info.coarse()
 }
 return {camera,pose,render,warm,dispose,counts:life.counts}
}
