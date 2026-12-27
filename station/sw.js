const VERSION='michi-station-v13b',ROOT=new URL('./',self.location).href;
const files=['./','index.html','boot.js','style.css','indoor.css','plus.css','michi.svg','icons.js','app.js','plus.js','inventory.js','passages.js','hubs.js','field.js','connect.css','metro9.js','translations.js','data.js','doors.js','areas.js','anchors.js','times.js','routing.js','maps.js','arrivals.js','journey.js','street.js','where.js','model.js','plans.js','shiba0.webp','shiba2.webp','shiba3.webp','manifest.webmanifest','icon192.png','icon512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(files.map(url=>new Request(new URL(url,ROOT),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const n of await caches.keys())if(n.startsWith('michi-station-')&&n!==VERSION)await caches.delete(n);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||!r.url.startsWith(ROOT))return;
 const u=new URL(r.url);u.search='';u.hash='';
 const rel=u.href.slice(ROOT.length);
 if(!rel.startsWith('ocr/')&&!files.includes(rel||'./')&&!/^((areas|maps)\/[a-zA-Z0-9.-]+\.(json|webp)|heights.json|pv.woff2|touch.png)$/.test(rel))return;
 e.respondWith((async()=>{
  const c=await caches.open(VERSION),cached=await c.match(u.href);
  if(cached&&r.mode!=='navigate')return cached;
  try{
   const result=await fetch(r);if(result.ok&&result.type==='basic')await c.put(u.href,result.clone()).catch(()=>{});
   return result
  }catch(err){return cached||Response.error()}
 })())
});
