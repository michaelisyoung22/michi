// 앱 뼈대는 네트워크 우선, 해시가 붙은 파일과 장소 자료는 저장본 우선
const APP='daytrip-app-6791bbeb235ed223',DATA='daytrip-data-bdb81427b6'
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(['./','./manifest.webmanifest','./icons/192.png','./t/asphalt_02.webp',"./assets/anton-latin-400-normal-BN8C3kLj.woff2","./assets/index--Zk5Q--1.css","./assets/index-C95a9q0I.js","./assets/inter-latin-wght-normal-CYcOjjCb.woff2"])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('daytrip-')&&n!==APP&&n!==DATA).map(n=>caches.delete(n)))).then(()=>self.clients.claim())))
const keep=async(name,req,res)=>{if(res.ok&&res.status===200)try{const c=await caches.open(name);await c.put(req,res.clone())}catch{}return res}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return
 if(e.request.mode==='navigate')return e.respondWith(fetch(e.request).then(r=>keep(APP,'./',r)).catch(async()=>await caches.match('./')||Response.error()))
 const name=/\/[dm]\//.test(u.pathname)?DATA:APP
 e.respondWith(caches.open(name).then(c=>c.match(e.request)).then(r=>r||fetch(e.request).then(r=>keep(name,e.request,r))))
})
