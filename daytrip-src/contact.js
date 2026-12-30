import * as T from 'three'

// 한 번의 후처리에서 접촉 음영, 360° 사진 투영, 이동 흐림, 톤을 처리한다.
// 하강 내내 같은 경로로 그려서 중간에 화질이나 색이 바뀌지 않게 한다.
export function contactPass(scale){
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1),samples:4})
 const size=new T.Vector2(),quad=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const uniforms={imageMap:{value:target.texture},zMap:{value:target.depthTexture},pixel:{value:new T.Vector2()},limits:{value:new T.Vector2()},cutoff:{value:scale*125},amount:{value:0},
  unproject:{value:new T.Matrix4()},before:{value:new T.Matrix4()},shutter:{value:0},eyeAt:{value:new T.Vector3()},
  sphereMap:{value:null},spherePower:{value:0},sphereAt:{value:new T.Vector3()},sphereTurn:{value:new T.Vector2(1,0)}}
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 coord;
 uniform sampler2D zMap,imageMap,sphereMap;
 uniform vec2 pixel,limits,sphereTurn;
 uniform float cutoff,amount,shutter,spherePower;
 uniform mat4 unproject,before;
 uniform vec3 eyeAt,sphereAt;
 float distanceAt(vec2 p){
  float d=texture2D(zMap,p).r;
  return limits.x/mix(1.,limits.x/limits.y,d);
 }
 float valley(float center,vec2 d){
  vec2 v=d*pixel;
  float a=distanceAt(coord+v),b=distanceAt(coord-v);
  vec2 slope=(vec2(center)-vec2(a,b))/(center*length(v)+.0000001);
  float weight=1.-smoothstep(3.,11.,max(abs(slope.x),abs(slope.y)));
  return weight*smoothstep(.11,1.45,slope.x+slope.y);
 }
 vec3 worldAt(vec2 p,float d){vec4 w=unproject*vec4(vec3(p,d)*2.-1.,1.);return w.xyz/w.w;}
 vec3 grade(vec3 c){
  float l=dot(c,vec3(.2126,.7152,.0722));
  c=max(vec3(0.),mix(vec3(l),c,1.07));
  c=c*.70+.002;
  // 밝은 바닥이 하얗게 날아가지 않게 위쪽만 눌러 준다.
  c/=1.+.42*smoothstep(.35,1.5,l)*l;
  c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
  // 그늘은 살짝 차갑게, 밝은 곳은 살짝 따뜻하게.
  float k=smoothstep(.02,.7,l);
  return c*mix(vec3(1.,1.,1.005),vec3(1.03,1.,.955),k);
 }
 // 촬영 지점에서 본 방향으로 사진을 읽어 3D 표면에 입힌다. 지금 시선과 촬영 시선이 비슷한 곳부터 또렷해진다.
 vec4 projected(vec2 p,float d){
  vec3 at=worldAt(p,min(d,.999999));
  vec3 look=normalize(at-eyeAt),ray=d>.99999?look:normalize(at-sphereAt);
  float w=smoothstep(.905,.994,dot(look,ray))*spherePower;
  vec3 q=vec3(sphereTurn.x*ray.x-sphereTurn.y*ray.z,ray.y,sphereTurn.y*ray.x+sphereTurn.x*ray.z);
  vec2 st=vec2(atan(q.z,q.x)*.15915494,asin(clamp(q.y,-1.,1.))*.31830989+.5);
  return vec4(texture2D(sphereMap,st).rgb,w);
 }
 vec4 shadeAt(vec2 p){
  vec4 s=texture2D(imageMap,p);
  vec3 c=mix(min(s.rgb,vec3(1.)),grade(s.rgb/max(s.a,.001))*s.a,amount);
  if(spherePower>0.){vec4 photo=projected(p,texture2D(zMap,p).r);c=mix(c,photo.rgb,photo.a);}
  return vec4(c,s.a);
 }
 void main(){
  float z=distanceAt(coord),raw=texture2D(zMap,coord).r;
  float shade=0.;
  if(z<cutoff&&amount>0.){
   shade=valley(z,vec2(2.,0.))+valley(z,vec2(0.,2.))+valley(z,vec2(4.,4.))+valley(z,vec2(-4.,4.));
   shade+=valley(z,vec2(11.,3.))+valley(z,vec2(-3.,11.));
  }
  vec4 c=shadeAt(coord);
  if(shutter>0.){
   vec4 was=before*vec4(worldAt(coord,raw),1.);
   vec2 v=(coord-(was.xy/was.w*.5+.5))*shutter;
   float l=length(v);
   v*=min(1.,.085/max(l,.000001));
   if(l>.0015){
    float jitter=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
    vec4 sum=c;
    for(int i=0;i<10;i++){sum+=shadeAt(clamp(coord+v*((float(i)+.5+jitter)/10.-.5),vec2(.001),vec2(.999)));}
    c=sum/11.;
   }
  }
  c.rgb*=mix(vec3(1.),exp(-shade*(1.-smoothstep(.55*cutoff,cutoff,z))*vec3(.108,.096,.083)),amount*(1.-spherePower*.8));
  // 투명 배경 위 가장자리는 알파로 나눈 색을 sRGB로 바꾼 뒤 다시 곱해야 밝은 테가 생기지 않는다.
  gl_FragColor=vec4(c.rgb/max(c.a,.001),c.a);
  #include <colorspace_fragment>
  gl_FragColor.rgb*=c.a;
 }`})
 const plane=new T.PlaneGeometry(2,2),view=new T.Matrix4()
 quad.add(new T.Mesh(plane,material))
 let last=null
 function draw(renderer,board,camera,t){
  if(!renderer.isWebGLRenderer)return renderer.render(board,camera)
  renderer.getDrawingBufferSize(size)
  const factor=Math.min(1,Math.sqrt(2200000/(size.x*size.y)))
  const w=Math.ceil(size.x*factor),h=Math.ceil(size.y*factor)
  target.setSize(w,h)
  uniforms.pixel.value.set(1/w,1/h)
  uniforms.limits.value.set(camera.near,camera.far)
  uniforms.amount.value=T.MathUtils.smoothstep(t,.02,.5)
  camera.updateMatrixWorld()
  view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  uniforms.unproject.value.copy(view).invert()
  uniforms.eyeAt.value.setFromMatrixPosition(camera.matrixWorld)
  // 프레임을 건너뛰거나 멈춰 있을 때는 흐림을 넣지 않는다.
  const step=last===null?0:Math.abs(t-last)
  uniforms.shutter.value=step>0&&step<.09?.62:0
  if(uniforms.shutter.value)uniforms.before.value.copy(before)
  before.copy(view);last=t
  const prior=renderer.getRenderTarget()
  renderer.setRenderTarget(target)
  renderer.render(board,camera)
  renderer.setRenderTarget(prior)
  renderer.render(quad,eye)
 }
 const before=new T.Matrix4()
 return {draw,uniforms,reset(){last=null},dispose(){target.depthTexture.dispose();target.dispose();plane.dispose();material.dispose()}}
}
