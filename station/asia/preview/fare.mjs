// Original vector illustrations for transit instructions, no usable identifiers.
export function fareCard(c,region,variant=0){
 c.save()
 c.beginPath();c.roundRect(-160,-100,320,200,16);c.clip()
 const text=(s,x,y,size,color,weight=700)=>{
  c.fillStyle=color;c.font=weight+' '+size+'px system-ui,sans-serif';c.textAlign='left';c.fillText(s,x,y)
 }
 const fill=(color,x=-160,y=-100,w=320,h=200)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const grad=(a,b)=>{const g=c.createLinearGradient(-120,-100,140,100);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function wave(y,color,w){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(-170,y+26);c.bezierCurveTo(-40,y+65,25,y-68,170,y-19);c.stroke()
 }
 if(region==='JP'){
  fill(grad('#f6f7f6','#abb1b4'))
  c.fillStyle=grad('#ade441','#75c32c');c.beginPath();c.moveTo(-170,-105);c.lineTo(170,-105);c.lineTo(170,8);c.bezierCurveTo(30,58,-8,-21,-170,29);c.fill()
  fill('#222',-160,63,320,3)
  text('Suica',-133,-18,52,'#14261c',750)
  text('JR',88,43,27,'#148638',900)
  text('IC',-130,45,20,'#242725')
  text('◀',-151,8,12,'#242725')
 }else if(region==='HK'){
  fill(grad('#713c98','#32165e'))
  ;['#e63c85','#f4743c','#ffca38','#96cd51','#25bfc8','#3986d9'].forEach((col,i)=>wave(36+i*8,col,9))
  c.lineWidth=10
  c.beginPath()
  for(let i=0;i<=120;i++){
   const t=i*Math.PI/60
   c.lineTo(-96+44*Math.cos(t),-38+22*Math.sin(2*t))
  }
  c.strokeStyle=grad('#fff46c','#ff752d');c.stroke()
  text('八達通',-30,-39,28,'white')
  text('Octopus',-30,-10,24,'white')
 }else if(variant===1){
  fill(grad('#192942','#091329'));wave(21,'#334a70',2);wave(31,'#455a80',2)
  text('Michi',-135,-32,39,'white')
  text('TRANSIT   /   '+region,-133,73,17,'#b5d2ff')
 }else if(region==='KR'){
  fill(grad('#fff5e1','#fff'));wave(65,'#ff8023',52)
  text('T',-136,0,72,'#e8470c',900);text('money',-89,-2,42,'#282339',800)
  text('KOREA',-135,78,17,'#37180a')
 }else{
  fill(grad('#004886','#00b9cb'));wave(59,'#ffd13e',14);wave(81,'#f4584c',20)
  text('ez-link',-139,-9,54,'white',800);text('SINGAPORE',-134,27,16,'white')
 }
 c.restore()
}
export function tapCard(c,country,t,variant=0){
 const amount=ease((t-.35)/.16)-ease((t-.61)/.13)
 if(amount<=0)return
 c.save()
 c.translate(540-50*amount,490-170*amount);c.rotate(-.24+amount*.11)
 c.scale(.51,.51)
 c.fillStyle='rgba(5,15,46,.26)';c.beginPath();c.roundRect(-158,-90,320,200,16);c.fill()
 fareCard(c,country,variant)
 c.restore()
}
function ease(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}

export function demo(canvas,region){
 const c=canvas.getContext('2d')
 let frame=0
 function paint(t){
  c.fillStyle='#e9f3ff';c.fillRect(0,0,640,400)
  c.fillStyle='#1c2d47';c.beginPath();c.roundRect(226,84,188,232,28);c.fill()
  c.fillStyle=t>=.57?'#62fac4':'#60bbff';c.beginPath();c.arc(320,200,68,0,Math.PI*2);c.fill()
  c.save();c.translate(320,200+320*(1-ease(t/.44)+ease((t-.63)/.36)));c.rotate(-.1)
  fareCard(c,region)
  c.restore()
 }
 paint(.55)
 canvas.parentNode.querySelector('button').onclick=()=>{
  cancelAnimationFrame(frame)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){paint(.6);return}
  const start=performance.now()
  function tick(now){
   if(!canvas.isConnected)return
   const u=(now-start)/1900
   paint(u)
   if(u<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
}
