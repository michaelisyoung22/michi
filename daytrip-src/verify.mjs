// 682곳 전부를 실제 렌더 코드로 세워 보고 자료와 경로를 검사한다. node verify.mjs (네 갈래로 나눠 약 1분)
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {fork} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import * as T from 'three'
import {place,dispose,slots} from './places.js'
import {load,setReader} from './store.js'
import {setCaster} from './figures.js'
import {readFileSync as readBin} from 'node:fs'
import {fly,viewEntry} from './flight.js'
import {streetscape,layout,slice} from './streetscape.js'
import {heightField} from './courtyard.js'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8'),regions=JSON.parse(read('regions.json')),PARTS=4
setReader(async n=>JSON.parse(read('public/d/'+n+'.json')))
setCaster(async k=>{const b=readBin(new URL('./public/m/'+k+'.bin',import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)})
if(!process.send){
 const atlas=JSON.parse(read('atlas.json')),all=regions.flat(),names=new Set(all.map(p=>p.name))
 assert.equal(regions.length,atlas.length);assert.equal(all.length,682);assert.equal(new Set(all.map(p=>p.n)).size,682)
 for(const list of regions)assert(list.length>=5)
 for(const p of all)assert(Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180&&p.name&&p.local&&p.district,p.name)
 assert.equal(readdirSync(new URL('public/d/',import.meta.url)).filter(f=>f.endsWith('.json')).length,682)
 for(const m of read('landmarks.js').matchAll(/^M\['(.+?)'\]=\[/gm))assert(names.has(m[1]),'목록에 없는 랜드마크 '+m[1])
 for(const s of ['OpenStreetMap','PLATEAU','국가유산','ODbL'])assert(read('index.html').includes(s),'출처 표기 누락 '+s)
 const {sharedPlace}=await import('./share.js'),city=n=>atlas.findIndex(a=>a.name===n)
 assert.equal(sharedPlace('서울숲 · 서울 https://maps.app.goo.gl/A','',2).city,city('서울'))
 assert.equal(sharedPlace('https://maps.app.goo.gl/test','https://www.google.com/maps/place/京都タワー/!3d34.987!4d135.759',1).city,city('교토'))
 assert.equal(sharedPlace('https://evil.example/maps?q=37,127','',0),null)
 assert.equal(sharedPlace('https://www.google.com/maps/search/?api=1&query=35.689%2C139.691','',0).city,city('도쿄'))
 const done=await Promise.all([...Array(PARTS).keys()].map(k=>new Promise((ok,no)=>{const c=fork(fileURLToPath(import.meta.url),[k]);let r;c.on('message',m=>r=m);c.on('exit',e=>e||!r?no(Error('검사 '+k+' 실패')):ok(r))})))
 const sum=k=>done.reduce((s,d)=>s+d[k],0),bad=done.flatMap(d=>d.bad)
 if(bad.length){console.error(bad.length+'건\n'+bad.slice(0,30).join('\n'));process.exit(1)}
 console.log(`지점 ${sum('count')}곳, 도시·지역 ${regions.length}곳, 건물 ${sum('buildings').toLocaleString()}동, 평균 삼각형 ${Math.round(sum('tri')/sum('count')/1000)}k, 최대 ${Math.max(...done.map(d=>d.most))}k 통과`)
}else{
 const part=+process.argv[2],bad=[];let count=0,buildings=0,tri=0,most=0
 for(const [city,list] of regions.entries())for(const [i,p] of list.entries()){
  if(p.n%PARTS!==part)continue
  const check=(ok,text)=>{if(!ok)bad.push(p.n+' '+p.name+': '+text)}
  try{
   const d=await load(p.n),slot=i<5?i:(i+city)%5,site=place(city,i,p,{value:0},{value:0},slot),[x,z,fx,fz,back]=d.route
   check(d.name===p.name,'자료 이름이 다름 '+d.name)
   check(Math.abs(x)<300&&Math.abs(z)<200,'도착점이 타일 밖');check(Math.abs(Math.hypot(fx,fz)-1)<.02,'시선 벡터');check(back>=0&&back<=25,'진입 거리')
   check(d.sw?.length===2&&d.sw.every(Number.isFinite),'하강 각도 없음')
   let t=0;site.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,a=g.attributes.position.array;t+=(g.index?.count??g.attributes.position.count)/3*(o.count??1);for(let k=0;k<a.length;k+=211)if(!Number.isFinite(a[k])){check(false,'좌표 오류 '+o.name);break}})
   site.position.set(slots[slot][0],.004,slots[slot][1])
   const board=new T.PerspectiveCamera(13,.5,.015,300);board.position.set(-52,71,97);board.lookAt(0,0,0)
   const e=viewEntry(board,site,{value:0}),c=board.clone();let last=1e9
   for(let k=0;k<=50;k++){fly(c,k/50,.5,e);const y=(c.position.y-site.position.y)/e.scale;check(Number.isFinite(y),'경로 오류');if(k>14&&p.n!==604)check(y<last+2.5,'하강 중 다시 떠오름 '+k);last=y}
   const eye=last-e.ground(x,z);check(eye>1.2&&eye<2.4,'도착 눈높이 '+eye.toFixed(2))
   const walls=site.userData.walls(),field=heightField(walls,x,z),life=layout(e,site.userData,d.r,field.userData.grid,slice(walls,x,z,e.ground))
   check(Array.isArray(life.items),'거리 배치 실패');field.dispose()
   check(t<1.0e6,'삼각형 '+Math.round(t/1000)+'k');most=Math.max(most,Math.round(t/1000));tri+=t;buildings+=d.b.length;count++;dispose(site)
  }catch(e){check(false,e.message)}
 }
 process.send({count,buildings,tri,most,bad},()=>process.exit(0))
}
