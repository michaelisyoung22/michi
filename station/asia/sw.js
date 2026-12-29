const RELEASE='17w',VERSION='michi-asia-v'+RELEASE,ROOT=new URL('./',self.location).href;
const files=['access.js','access.css','tour.mjs','preview/relief.mjs','preview/signs.mjs','index.html','ride.js','ride.css','hands.js','voice.js','welcome.js','welcome.css','looks.css','compact.css','boot.js','style.css','indoor.css','plus.css','michi.svg','icons.js','destinations.js','app.js','plus.js','inventory.js','passages.js','hubs.js','field.js','connect.css','metro9.js','translations.js','data.js','doors.js','areas.js','anchors.js','times.js','routing.js','maps.js','arrivals.js','journey.js','street.js','where.js','model.js','plans.js','shiba0.webp','shiba2.webp','shiba3.webp','manifest.webmanifest','icon192.png','icon512.png'];
// Install the shell, scripts, data and styles for one release atomically.
const key=name=>new URL(name+'?v='+RELEASE,ROOT).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(VERSION);
 await c.addAll(files.map(f=>new Request(key(f),{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const n of await caches.keys())if(n.startsWith('michi-asia-')&&n!==VERSION)await caches.delete(n);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||!r.url.startsWith(ROOT))return;
 const u=new URL(r.url);u.search='';u.hash='';
 const rel=u.href.slice(ROOT.length)||'index.html',core=files.includes(rel);
 if(!core&&!rel.startsWith('ocr/')&&!/^((areas|maps)\/[a-zA-Z0-9.-]+\.(json|webp)|heights.json|pv.woff2|touch.png)$/.test(rel))return;
 e.respondWith((async()=>{
  const c=await caches.open(VERSION),cached=await c.match(key(rel));
  if(cached)return cached;
  const result=await fetch(key(rel));
  if(result.ok&&result.type==='basic')await c.put(key(rel),result.clone()).catch(()=>{});
  return result
 })())
});
