import fs from 'fs'
import * as T from 'three'
import {load,setReader} from './store.js'
import {setCaster} from './figures.js'
import {readFileSync as readBin} from 'node:fs'
import {fly,viewEntry} from './flight.js'
import {approach} from './panorama.js'
import {place,dispose,slots} from './places.js'
import regions from './regions.json' with {type:'json'}
// 지점마다 하강 각도를 34°부터 올려 가며, 카메라 경로가 건물 지붕보다 위로 지나는 첫 각도를 찾아 자료 파일의 sw에 적는다.
// 화면에 올리는 메시를 1 m 격자의 최고 높이로 바꿔 비교한다. 사용: node plan-swoops.mjs 0/3
const dir=new URL('./public/d/',import.meta.url),file=n=>new URL(n+'.json',dir),only=process.argv[3]?.split(',').map(Number)
setReader(async n=>JSON.parse(fs.readFileSync(file(n))))
setCaster(async k=>{const b=readBin(new URL('./public/m/'+k+'.bin',import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)})
const [part,of]=(process.argv[2]||'0/1').split('/').map(Number),W=640,H=440,stuck=[],heavy=[],bad=[];let count=0,total=0
for(const [city,list] of regions.entries())for(const [j,item] of list.entries()){
 const n=item.n;if(n%of!==part||only&&!only.includes(n))continue
 try{
 const d=await load(n),slot=j<5?j:(j+city)%5,site=place(city,j,item,{value:0},{value:0},slot)
 site.position.set(slots[slot][0],.004,slots[slot][1]);site.updateMatrixWorld(true)
 const top=new Float32Array(W*H).fill(-99),v=new T.Vector3();let tri=0
 site.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,p=g.attributes.position,idx=g.index,N=idx?idx.count:p.count;tri+=N/3*(o.isInstancedMesh?o.count:1)
  if(o.isInstancedMesh||/ground|water|far/.test(o.name)||p.count<3)return
  for(let i=0;i<p.array.length;i+=997)if(!Number.isFinite(p.array[i])){bad.push(n+':'+o.name);break}
  for(let i=0;i<N;i+=3){
   const t=[0,1,2].map(k=>{v.fromBufferAttribute(p,idx?idx.getX(i+k):i+k);return [v.x,v.y,v.z]})
   const y=Math.max(t[0][1],t[1][1],t[2][1]),L=Math.ceil(Math.max(Math.hypot(t[1][0]-t[0][0],t[1][2]-t[0][2]),Math.hypot(t[2][0]-t[0][0],t[2][2]-t[0][2]))/.9)||1,M=Math.min(L,90)
   for(let a=0;a<=M;a++)for(let b=0;b<=M-a;b++){
    const x=t[0][0]+(t[1][0]-t[0][0])*a/M+(t[2][0]-t[0][0])*b/M,z=t[0][2]+(t[1][2]-t[0][2])*a/M+(t[2][2]-t[0][2])*b/M,q=(Math.floor(z)+H/2)*W+Math.floor(x)+W/2
    if(x>-319&&x<319&&z>-219&&z<219&&y>top[q])top[q]=y
   }
  }
 })
 const board=new T.PerspectiveCamera(13,.5,.015,300);board.position.set(-52,71,97);board.lookAt(0,0,0)
 const base=viewEntry(board,site,{value:0}),c=board.clone(),sw=[]
 for(const e of [base,approach(base)]){
  if(sw.length&&e===base){sw.push(sw[0]);continue}
  const hits=deg=>{
   e.swoop=deg;let bad=0
   for(const aspect of [.5,1.8])for(let i=24;i<=98;i++){
    fly(c,i/100,aspect,e);const x=(c.position.x-site.position.x)/e.scale,y=(c.position.y-site.position.y)/e.scale,z=(c.position.z-site.position.z)/e.scale
    if(Math.abs(x)>316||Math.abs(z)>216)continue
    for(const [a,b] of [[0,0],[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]])if(top[(Math.floor(z+b)+H/2)*W+Math.floor(x+a)+W/2]>y-.4){bad++;break}
   }
   return bad
  }
  let best=[1e9,40];for(let a=34;a<=90&&best[0];a+=4){const h=hits(a);if(h<best[0])best=[h,a]}
  if(best[0])for(let a=-34;a>=-86&&best[0];a-=4){const h=hits(a);if(h<best[0]-4)best=[h,a]}
  sw.push(best[1]);if(best[0]>3)stuck.push(n+item.name+':'+best[0])
 }
 const raw=JSON.parse(fs.readFileSync(file(n)));raw.sw=sw;fs.writeFileSync(file(n),JSON.stringify(raw))
 count++;total+=tri;heavy.push([Math.round(tri/1000),n+item.name]);dispose(site)
 }catch(e){bad.push(n+' '+e.message)}
}
heavy.sort((a,b)=>b[0]-a[0])
console.log(JSON.stringify({count,mean:Math.round(total/count/1000),heavy:heavy.slice(0,8),stuck:stuck.length,list:stuck.slice(0,20),bad}))
