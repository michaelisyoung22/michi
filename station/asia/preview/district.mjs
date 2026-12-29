import {legend,overlay} from './align.mjs'
const areas={'東京':'13101','新宿':'13104','渋谷':'13113','池袋':'13116'}
export function district(row,lang,points=[],step=0,open=false){
 const code=row.country==='JP'&&areas[row.local]
 if(!code)return ''
 const tr=(...a)=>a[lang]
 return `<details id="district" ${open?"open":""} data-code="${code}">
 <summary>${points.length?tr('3D route landmarks','3D로 이동 지점 대조','3Dで目印を確認','三维路线地标','立體路線地標'):tr('Underground area in 3D','지하상가 3D 구조 보기','地下街の3D表示','地下街三维模型','地下街立體模型')}</summary>
 <small>${tr('Partial area, 2025 dataset. No live position or verified passage.','2025년 자료에 담긴 주변 일부입니다. 현재 위치와 통행 가능 여부는 확인할 수 없습니다.','2025年のデータの一部です。現在地や通行可否は表示されません。','2025年局部模型，无法确认当前位置及通行情况。','2025年局部模型，無法確認目前位置及通行情況。')}</small>
 <div role="status"></div>
 <canvas width="760" height="680" hidden aria-label="${row.local} PLATEAU"></canvas>
 <div class="districtKeys" hidden>${['−','+','↶','↷','⟲'].map((c,i)=>'<button aria-label="'+tr(['Zoom out','Zoom in','Rotate left','Rotate right','Reset'],['축소','확대','왼쪽 회전','오른쪽 회전','초기화'],['縮小','拡大','左回転','右回転','リセット'],['缩小','放大','左转','右转','重置'],['縮小','放大','左轉','右轉','重設'])[i]+'">'+c+'</button>').join('')}</div>
 ${points.length?'<button class="insetToggle" hidden aria-pressed="true">'+tr('Area overview','주변 전체도','周辺全体図','周边全图','周邊全圖')+'</button>':''}
 <small>${points.length?tr('Yellow = selected step · inset = district','노랑은 선택 단계 · 오른쪽 위는 주변 전체도','黄色は選択中の地点・右上は全体図','黄色为当前步骤，右上为全图','黃色為目前步驟，右上為全圖'):tr('Drag to pan · yellow marks doors','끌어서 이동 · 노란색은 문','ドラッグで移動 · 黄色はドア','拖动平移 · 黄色为门','拖曳平移 · 黃色為門')}</small>
 ${points.length?legend(points,step,lang):''}
 <a target="_blank" rel="noopener" href="https://www.mlit.go.jp/plateau/open-data/">国土交通省 PLATEAU · 2025 · Michi 加工 ↗</a></details>`
}
export function mountArea(box,lang,points=[],step=0){
 let active=false,dispose
 const ctrl=new AbortController()
 box.ontoggle=async()=>{
  if(!box.open||active)return
  active=true
  const status=box.querySelector('[role=status]'),canvas=box.querySelector('canvas')
  status.textContent='PLATEAU …'
  try{
   const response=await fetch('./geometry/'+box.dataset.code+'.bin',{signal:ctrl.signal})
   if(!response.ok)throw Error()
   const buf=await response.arrayBuffer()
   if(!box.isConnected)return
   dispose=viewer(canvas,buf,points,step)
   status.textContent=''
   canvas.hidden=false
   box.querySelector('.districtKeys').hidden=false
  }catch{
   active=false
   status.textContent=['3D unavailable. Reopen to retry.','3D를 열 수 없습니다. 다시 열어 주세요.','3Dを再度開いてください。','请重新打开三维模型。','請重新開啟立體模型。'][lang]
  }
 }
 if(box.open)box.ontoggle()
 return ()=>{ctrl.abort();dispose?.()}
}
function viewer(canvas,buf,points,step){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true})
 if(!gl)throw Error()
 const counts=new Uint32Array(buf,0,4)
 const data=new Int16Array(buf,16)
 if(counts.reduce((a,b)=>a+b)*3!==data.length||data.length%9)throw Error()
 const program=gl.createProgram()
 function add(kind,src){
  const shader=gl.createShader(kind)
  gl.shaderSource(shader,'#version 300 es\n'+src)
  gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error()
  gl.attachShader(program,shader)
  gl.deleteShader(shader)
 }
 add(gl.VERTEX_SHADER,`layout(location=0) in vec3 xyz;
 uniform vec4 camera;uniform float scale;uniform float shadow;out vec3 pos;
 void main(){
  vec3 p=xyz/40.0;
  vec2 v=mat2(camera.x,camera.y,-camera.y,camera.x)*p.xy;
  pos=vec3(v,p.z);
  // Project contact shadow on a common display plane. Model elevations
  // remain unchanged in the normal pass.
  if(shadow>0.0){
    vec2 offset=vec2(-1.,-1.117647)*clamp(scale*.75,.005,.042);
    gl_Position=vec4(vec2(v.x,1.117647*(.70*v.y+.714*p.z))*scale+camera.zw+offset,.96,1.);
    return;
  }
  gl_Position=vec4(vec2(v.x,1.117647*(0.70*v.y+0.714*p.z))*scale+camera.zw,(v.y*0.714-p.z*0.70)/900.,1.);
 }`)
 add(gl.FRAGMENT_SHADER,`precision highp float;in vec3 pos;uniform vec3 tint;uniform float shadow;out vec4 color;
 void main(){
  if(shadow>0.0){color=vec4(.75,.77,.80,1.);return;}
  vec3 normal=normalize(cross(dFdx(pos),dFdy(pos)));
  float light=0.55+0.45*abs(dot(normal,normalize(vec3(.35,-.52,.78))));
  color=vec4(light*tint,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error()
 gl.useProgram(program)
 gl.enable(gl.DEPTH_TEST)
 gl.clearColor(.925,.928,.94,1)
 const buffer=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
 gl.vertexAttribPointer(0,3,gl.SHORT,false,0,0);gl.enableVertexAttribArray(0)
 const u=name=>gl.getUniformLocation(program,name)
 const camera=u('camera'),scale=u('scale'),tint=u('tint')
 let angle=0,x=0,y=0,z=1,base=0
 for(let i=0;i<data.length;i+=3)base=Math.max(base,Math.abs(data[i]),Math.abs(data[i+1])*.80)
 const buttons=canvas.nextElementSibling.querySelectorAll('button')
 const layer=points.length?overlay(canvas,points,step):null
 function focus(){
  angle=x=y=0;z=1
  if(!layer)return
  z=base/(40*layer.radius)
  x=-layer.center[0]*z*34/base
  y=-layer.center[1]*z*34/base*1.117647*.70
 }
 focus()
 function mesh(angle,x,y,z){
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform4f(camera,Math.cos(angle),Math.sin(angle),x,y)
  gl.uniform1f(scale,z*34/base)
  const shadow=u('shadow')
  gl.uniform1f(shadow,1)
  gl.drawArrays(gl.TRIANGLES,0,data.length/3)
  gl.uniform1f(shadow,0)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  let first=0
  for(const [i,col] of [[.97,.97,.98],[.79,.83,.9],[1,.68,.09],[.38,.61,.83]].entries()){
   gl.uniform3fv(tint,col);gl.drawArrays(gl.TRIANGLES,first,counts[i]);first+=counts[i]
  }
 }
 let showInset=true
 const overview=layer?Math.min(1,base/(40*(Math.hypot(...layer.center)+layer.radius))):1
 const draw=()=>{
  mesh(angle,x,y,z)
  if(!layer)return
  if(!showInset)return layer.draw(angle,z*34/base,x,y,0)
  gl.enable(gl.SCISSOR_TEST)
  gl.scissor(516,460,228,204)
  gl.viewport(516,460,228,204)
  mesh(0,0,0,overview)
  gl.disable(gl.SCISSOR_TEST)
  gl.viewport(0,0,760,680)
  layer.draw(angle,z*34/base,x,y,overview*34/base)
 }
 buttons.forEach((button,i)=>button.onclick=()=>{
  if(i<2){const old=z;z=Math.min(layer?80:14,Math.max(layer ? 0.18 : 0.6,z*(i?1.45:1/1.45)));x*=z/old;y*=z/old}
  else if(i<4){const a=(i===2?1:-1)*Math.PI/8,c=Math.cos(a),s=Math.sin(a),h=1.117647*.70
   angle+=a;[x,y]=[x*c-y*s/h,y*c+x*s*h]}
  else focus()
  draw()
 })
 const toggle=canvas.closest('#district').querySelector('.insetToggle')
 if(toggle)toggle.hidden=false
 if(toggle)toggle.onclick=()=>{
  showInset=!showInset
  toggle.setAttribute('aria-pressed',String(showInset))
  draw()
 }
 let drag
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y]}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onpointermove=e=>{
  if(!drag)return
  x=drag[2]+2*(e.clientX-drag[0])/canvas.clientWidth
  y=drag[3]-2*(e.clientY-drag[1])/canvas.clientHeight
  draw()
 }
 draw()
 return ()=>{gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}
}
