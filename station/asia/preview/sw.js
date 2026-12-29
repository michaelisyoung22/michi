// Increment for every change to the preview bundle or its station data.
// Let old sessions finish before replacing a complete, compatible bundle.
const root = self.registration.scope
const prefix = 'michi-preview:' + root + ':'
const version = prefix + '30'
const shell = new Set([
  'index.html','../access.js','../access.css','ride.js','ride.css','../hands.js','../voice.js','welcome.js','welcome.css','looks.css', 'ui.css', 'ui.mjs','country.mjs', 'engine.mjs', 'words.mjs', 'signs.mjs', 'live.mjs', 'scan.mjs', 'walk3d.mjs','lift.mjs','hk-lifts.mjs','relief.mjs','journey3d.mjs','floor-links.mjs','options.mjs','fare.mjs','assist.mjs','steps.mjs','PEDOMETER-LICENSE.txt',
  'ocr-worker.js','district.mjs','align.mjs','anchors.mjs','haruka.mjs','lines.svg','directions.mjs','jp-lines.mjs','hk-lines.mjs', '../icons.js', '../michi.svg', '../shiba0.webp',
  'kr.json', 'jp.json', 'hk.json'
].map(file => new URL(file, root).href))
const ocrFiles=new Set(['tesseract.min.js','worker.min.js','tesseract-core-lstm.wasm.js',...['eng','jpn','chi_tra','chi_sim','kor'].map(l=>l+'.traineddata.gz')].map(f=>new URL('../ocr/'+f,root).href))
const maps = new URL('../maps/', root).href

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(version)
  await cache.addAll([...shell].map(url => new Request(url, {cache: 'reload'})))
})()))

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== version) await caches.delete(key)
  }
  await self.clients.claim()
})()))

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (request.mode === 'navigate') {
    url.search = ''
    url.hash = ''
    if (url.href === root) url.pathname += 'index.html'
    if (url.href !== root + 'index.html') return
  }
  // Shared read-only assets are for preview clients only. Never handle
  // navigation to the original app, arbitrary paths, or external links.
  const map = request.destination === 'image' && url.href.startsWith(maps) &&
    /^[\w-]+\.webp$/.test(url.href.slice(maps.length))
  const optional=ocrFiles.has(url.href)||['13101','13104','13113','13116'].some(code=>url.href===root+'geometry/'+code+'.bin')
  if (!shell.has(url.href) && !map && !optional) return
  event.respondWith((async () => {
    const cache = await caches.open(version)
    const saved = await cache.match(url.href)
    if (saved) return saved
    const result = await fetch(request)
    if ((map||optional) && result.status === 200 && !result.redirected &&
        (map ? result.headers.get('Content-Type')?.startsWith('image/webp') : !result.headers.get('Content-Type')?.includes('text/html'))) {
      await cache.put(url.href, result.clone()).catch(() => {})
    }
    return result
  })())
})
