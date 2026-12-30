import * as T from 'three'

// 먼 건물에도 층과 창을 넣는다. 크기는 인스턴스 행렬에서 읽어 m 단위로 나눈다.
function skyline(night,roof=[.3,.3,.3],blend=0){
 const mat=new T.MeshLambertMaterial();mat.customProgramCacheKey=()=>'skyline'+roof+blend
 mat.onBeforeCompile=s=>{
  s.uniforms.darkness=night
  s.vertexShader='varying vec3 blockAt,blockSide;varying float blockSeed;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   blockAt=(position+.5)*dims;blockSide=normal;blockSeed=fract(dot(instanceMatrix[3].xz,vec2(.173,.319)));`)
  s.fragmentShader='varying vec3 blockAt,blockSide;varying float blockSeed;uniform float darkness;const vec3 roofTone=vec3('+roof.map(v=>v.toFixed(3)).join()+');const float roofMix='+blend.toFixed(2)+';\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(abs(blockSide.y)<.5){
    float office=step(.45,blockSeed);
    vec2 m=vec2(abs(blockSide.x)>.5?blockAt.z:blockAt.x,blockAt.y)/vec2(mix(3.4,1.9,office),mix(3.,3.7,office));
    vec2 c=fract(m),w=fwidth(m);
    vec2 e=mix(vec2(.27,.28),vec2(.44,.33),office),a=1.-smoothstep(e-w*.7,e+w*.7,abs(c-.5));
    float fade=1.-smoothstep(.13,.4,max(w.x,w.y));
    float cover=4.*e.x*e.y,win=mix(cover,a.x*a.y,fade);
    float r=fract(52.98*fract(dot(floor(m)+blockSeed*9.,vec2(.06711,.00584))));
    diffuseColor.rgb*=.9+.14*fract(blockSeed*17.);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.10,.125,.15),vec3(.17,.23,.28),office)*(.75+.5*r*fade),win*.86);
    diffuseColor.rgb*=1.-.12*fade*smoothstep(.93,1.,c.y);
    totalEmissiveRadiance+=darkness*win*mix(.3,step(.58,r),fade)*vec3(1.,.66,.34)*.75;
   }else diffuseColor.rgb=mix(diffuseColor.rgb*.62,roofTone,roofMix*step(.25,blockSeed));`)
   .replace('uniform float darkness;','uniform float darkness;const vec3 roofTone=vec3('+roof.map(v=>v.toFixed(3)).join()+');const float roofMix='+blend.toFixed(2)+';')
 }
 return mat
}

// A lower-resolution 2.6 km terrain collar joins the detailed 600 m tile.
export function surroundings(d,ground,night={value:0}){
 const [heights,blocks]=d.far
 const group=new T.Group()
 const at=(x,z)=>heights[Math.round(z/50+26)*53+Math.round(x/50+26)]
 const min=Math.min(...heights),flat=heights.filter(h=>h<min+.4).length/heights.length
 const lev=d.lev,share=lev==null?0:heights.filter(h=>h<lev+.5).length/heights.length
 const sea=lev!=null?share>.1:min<3&&flat>.12&&d.a.some(a=>a[0]===2||a[0]===3)||flat>.3&&min<2
 const wet=(x,z)=>sea&&at(x,z)<(lev!=null?lev+.5:min+.4)
 const positions=[],colors=[]
 function vertex(x,z){
  const inside=Math.abs(x)<=300&&Math.abs(z)<=200
  const y=inside?ground(x,z)-.1:lev!=null&&wet(x,z)?lev-.12:at(x,z)
  positions.push(x,y,z)
  const c=new T.Color(!inside&&wet(x,z)?0x3f6f86:blocks.length>230?0x928c7f:0x667747)
  c.multiplyScalar(.83+.14*Math.cos(x+z*3))
  colors.push(c.r,c.g,c.b)
 }
 for(let z=-1300;z<1300;z+=50)for(let x=-1300;x<1300;x+=50){
  if(x>=-300&&x<300&&z>=-200&&z<200)continue
  vertex(x,z);vertex(x,z+50);vertex(x+50,z)
  vertex(x+50,z);vertex(x,z+50);vertex(x+50,z+50)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 group.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true})))
 if(blocks.length){
  const city=new T.InstancedMesh(new T.BoxGeometry(),skyline(night),blocks.length)
  const obj=new T.Object3D()
  blocks.forEach(([x,z,w,d,h],i)=>{
   obj.position.set(x,at(x,z)+h*.5-5,z)
   const grow=1+(i*7%11)*.004
   obj.scale.set(w*grow,h+10+(i*5%7)*.35,d*grow);obj.updateMatrix()
   city.setMatrixAt(i,obj.matrix);city.setColorAt(i,new T.Color([0x948d84,0xc7c4b9,0x7c8a92,0xc3b09c][i%4]))
  })
  group.add(city)
 }
 // 자료 타일(600×400 m) 바로 바깥은 길과 낮은 건물, 숲으로 추정해 채운다. 상공에서 판의 끝이 드러나지 않게 하는 배경이다.
 const urban=blocks.length>230,hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},list=[],trees=[]
 const hs=d.b.filter(b=>b[0]>40).map(b=>b[0]/10).sort((a,b)=>a-b),mid=Math.min(24,Math.max(7,hs[hs.length>>1]||9))
 const taken=new Set();for(const [x,z,w,q] of blocks)for(let a=x-w/2;a<=x+w/2+9;a+=10)for(let b=z-q/2;b<=z+q/2+9;b+=10)taken.add(Math.round(a/10)+','+Math.round(b/10))
 for(let i=-13;i<13;i++)for(let j=-14;j<14;j++){
  const X=i*52+26,Z=j*41+20;if(Math.abs(X)<322&&Math.abs(Z)<218||wet(X,Z)||wet(X+20,Z+15)||wet(X-20,Z-15))continue
  const slope=Math.abs(at(X+50,Z)-at(X-50,Z))+Math.abs(at(X,Z+50)-at(X,Z-50)),park=hash(i,j)<(urban?.1:.72)||slope>42
  for(let k=0;k<6;k++){const u=X+(k%3-1)*14.6,v=Z+(k>1&&k!==2?(k>2?1:-1):-1)*8.6,r=hash(i*7+k,j*5-k)
   if(taken.has(Math.round(u/10)+','+Math.round(v/10)))continue
   if(park){for(let q=0;q<2;q++)trees.push([u+(hash(k+q,i+j)-.5)*13,v+(hash(j+q,i-k)-.5)*15,3.4+r*3])}
   else if(r>.06)list.push([u,v,10.5+r*3,12+hash(k,i)*4,Math.min(mid*(.55+.8*hash(j+k,i)),5+Math.max(Math.abs(u)-300,Math.abs(v)-200)*.4),r])}
 }
 const RED=/eu|la|in/.test(d.cult),obj=new T.Object3D(),c=new T.Color()
 if(list.length){const m=new T.InstancedMesh(new T.BoxGeometry(),skyline(night,RED?[.42,.17,.09]:d.cult==='jp'||d.cult==='tw'?[.13,.14,.16]:[.36,.35,.33],RED?.85:.7),list.length)
  list.forEach(([x,z,w,q,h,r],i)=>{obj.position.set(x,at(x,z)+h/2-3,z);obj.scale.set(w,h+6,q);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i,c.set([0xd8cfbb,0xc9c4b9,0xb9a78c,0xe2dccd,0xa8583f][Math.floor(r*4.99)]))});group.add(m)}
 if(trees.length){const m=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),trees.length)
  trees.forEach(([x,z,r],i)=>{obj.position.set(x,at(x,z)+r*.9,z);obj.scale.set(r,r*1.1,r);obj.rotation.y=i;obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i,c.set([0x5f7f3a,0x6c8c42,0x557436][i%3]))});group.add(m)}
 group.visible=false
 return group
}
