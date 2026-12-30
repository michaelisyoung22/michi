// 빌드한 앱을 실제 배포 주소와 같은 하위 폴더(/michi/daytrip/)에 올려 브라우저로 확인한다. node verify-app.mjs [주소]
import {createRequire} from 'node:module'
import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {extname} from 'node:path'
import assert from 'node:assert/strict'
const {chromium}=createRequire('/')('playwright'),root=new URL('./dist/',import.meta.url).pathname,shots=process.env.SHOTS
const TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.jpg':'image/jpeg'}
let url=process.argv[2],server
if(!url){
 server=createServer(async(q,r)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(!p.startsWith('/michi/daytrip/'))return r.writeHead(404).end()
  const f=root+(p.slice(15)||'index.html');try{const b=await readFile(f);r.writeHead(200,{'content-type':TYPE[extname(f)]||'application/octet-stream'}).end(b)}catch{r.writeHead(404).end()}})
 await new Promise(k=>server.listen(0,'127.0.0.1',k));url='http://127.0.0.1:'+server.address().port+'/michi/daytrip/'
}
const args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],T=Date.now(),say=(...a)=>console.log(((Date.now()-T)/1000).toFixed(0)+'s',...a)
if(shots)await mkdir(shots,{recursive:true})
async function open(options){
 const b=await chromium.launch({args}),x=await b.newContext(options),p=await x.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()))
 const calm=()=>p.waitForFunction(()=>!document.body.classList.contains('loading')&&!document.body.classList.contains('flying')&&document.querySelector('h1').textContent,null,{timeout:45000})
 await p.goto(url,{waitUntil:'load'});await calm()
 return {b,x,p,errors,calm,shot:n=>shots&&p.screenshot({path:shots+'/'+n+'.png'})}
}
const phone={viewport:{width:390,height:780},isMobile:true,hasTouch:true}
async function travel(){
 const {b,p,errors,calm,shot}=await open(phone);await shot('home')
 const list=await p.$$eval('#country option',o=>o.map(x=>x.textContent));assert(list.length>=30,'나라 '+list.length)
 for(const c of ['이탈리아','미국']){await p.selectOption('#country',{label:c});await p.waitForTimeout(200);await calm()}
 const title=await p.textContent('h1');assert(title);await shot('usa')
 await p.click('#streetEntry',{force:true});await p.waitForTimeout(300);await calm();assert(await p.evaluate(()=>document.body.classList.contains('walking')));await shot('street')
 const n=await p.$$eval('#walkPlace option',o=>o.length).catch(()=>0);if(n>6){await p.selectOption('#walkPlace',{index:6});await p.waitForTimeout(300);await calm();await shot('street6')}
 await p.goBack();await p.waitForTimeout(400);await calm();assert(!await p.evaluate(()=>document.body.classList.contains('walking')),'뒤로가기')
 await p.reload({waitUntil:'load'});await calm();assert.equal(await p.textContent('h1'),title,'마지막 도시 기억')
 assert.deepEqual(errors,[]);await b.close();say('도시 이동, 거리, 뒤로가기, 마지막 도시 기억 통과')
}
async function plan(){
 const {b,p,errors,calm,shot}=await open(phone)
 await p.click('#list',{force:true});await p.waitForTimeout(700);await shot('plan')
 const tabs=await p.$$eval('#tabs button',t=>t.map(x=>x.textContent.trim()));assert(tabs.length>=4,'탭 '+tabs)
 for(const t of tabs){await p.locator('#tabs button').filter({hasText:t}).first().click({force:true});await p.waitForTimeout(500);await shot('tab-'+tabs.indexOf(t))}
 const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(over<=1,'가로 넘침 '+over)
 await p.locator('#tabs button').nth(2).click({force:true});p.on('dialog',d=>d.accept())
 const doc={daytrip:2,data:{saved:[{name:'<b>시험</b> 장소',local:'x',lat:37.5,lng:127,city:0,district:'저장한 장소'}],days:{'1/2027-01-02':[{name:'도쿄역',local:'東京駅',lat:35.68,lng:139.76,time:600,stay:60}]},budget:{'0KRW':5000},expenses:[]}}
 await p.setInputFiles('#upload',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});await p.waitForTimeout(500)
 const back=await p.evaluate(()=>JSON.parse(localStorage.daytrip2));assert(back.saved.some(s=>s.name.includes('시험'))&&back.days['1/2027-01-02'][0].name==='도쿄역'&&back.budget['0KRW']===5000,'백업 복원');assert(!await p.$('#agenda b:text-is("시험")'),'HTML 이스케이프')
 const [file]=await Promise.all([p.waitForEvent('download'),p.click('[data-action=backup]',{force:true})]);assert(/backup/.test(file.suggestedFilename()))
 const keep=await p.evaluate(()=>Object.keys(localStorage));say('저장 항목',keep.join(', '))
 assert.deepEqual(errors.filter(e=>!/ERR_|Failed to load resource/.test(e)),[]);await b.close();say('일정, 지도, 가져오기, 경비 통과')
}
async function offline(){
 const {b,x,p,errors,calm}=await open(phone)
 const m=await p.evaluate(async()=>{const l=document.querySelector('link[rel=manifest]').href,j=await(await fetch(l)).json();const icons=await Promise.all(j.icons.map(async i=>(await fetch(new URL(i.src,l))).ok));return {scope:new URL(j.scope,l).pathname,start:new URL(j.start_url,l).pathname,display:j.display,icons,touch:(await fetch(document.querySelector('link[rel=apple-touch-icon]').href)).ok}})
 assert.equal(m.display,'standalone');assert(m.icons.every(Boolean)&&m.touch,'아이콘');assert(m.scope.endsWith('/daytrip/')&&m.start.endsWith('/daytrip/'),m.scope)
 assert(await p.evaluate(async()=>(await(await fetch(document.querySelector('link[rel=manifest]').href)).json()).share_target.method==='GET'))
 await p.goto(url+'?title=%EC%84%9C%EC%9A%B8%EC%88%B2&text=https%3A%2F%2Fwww.google.com%2Fmaps%2Fsearch%2F%3Fapi%3D1%26query%3D37.5444%252C127.0374');await calm();await p.waitForTimeout(900);assert(await p.evaluate(()=>document.querySelector('#agenda').open&&document.querySelector('#agenda').textContent.includes('서울숲')),'공유 받기');await p.goto(url);await calm()
 await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(1500);await p.reload({waitUntil:'load'});await calm();await p.waitForTimeout(800)
 await x.setOffline(true);await p.reload({waitUntil:'load'});await calm();assert(await p.textContent('h1'));errors.length=0
 await p.selectOption('#country',{label:'프랑스'});await p.waitForTimeout(1500);assert(/받지 못했습니다/.test(await p.textContent('#loading')),'오프라인 안내')
 await b.close();say('설치 정보, 오프라인 재실행, 미수신 도시 안내 통과')
}
const r=await Promise.allSettled([travel(),plan(),offline()]);server?.close()
for(const q of r)if(q.status==='rejected')console.error('실패',q.reason.message.slice(0,500))
process.exit(r.some(q=>q.status==='rejected')?1:0)
