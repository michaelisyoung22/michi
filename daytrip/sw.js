// 앱 뼈대는 네트워크 우선, 해시가 붙은 파일과 장소 자료는 저장본 우선
const PICS='daytrip-pics-2',APP='daytrip-app-1fc5d77a9babec7f',DATA='daytrip-data-fc3f654a0c'
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(['./','./manifest.webmanifest','./icons/192.png','./t/skin.webp','./t/bump.webp','./w/world.json',"./assets/anton-latin-400-normal-BN8C3kLj.woff2","./assets/index-CSgSPH36.js","./assets/index-CWwDZT-4.css","./assets/inter-latin-wght-normal-CYcOjjCb.woff2"])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('daytrip-')&&n!==APP&&n!==DATA&&n!==PICS).map(n=>caches.delete(n)))).then(()=>self.clients.claim())))
const keep=async(name,req,res)=>{if(res.ok&&res.status===200)try{const c=await caches.open(name);await c.put(req,res.clone())}catch{}return res}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return
 if(e.request.mode==='navigate')return e.respondWith(fetch(e.request).then(r=>keep(APP,'./',r)).catch(async()=>await caches.match('./')||Response.error()))
 const name=/\/p\/\d/.test(u.pathname)?PICS:/\/[dm]\//.test(u.pathname)?DATA:APP
 if(/\/p\/index\.json$/.test(u.pathname))return e.respondWith(fetch(e.request).then(r=>keep(PICS,e.request,r)).catch(async()=>await caches.match(e.request)||Response.error()))
 e.respondWith(caches.open(name).then(c=>c.match(e.request)).then(r=>r||fetch(e.request).then(r=>keep(name,e.request,r))))
})
