"""Serve /station/asia/preview before running. No live operator requests."""
from playwright.sync_api import sync_playwright
import sys
base = sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3450/station/asia/preview/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport=dict(width=320,height=568),service_workers='block',reduced_motion='reduce')
 t.goto(base)
 from entry_test import open_search
 open_search(t)
 t.set_default_timeout(15000)
 errors=[]
 t.on('pageerror',lambda e: errors.append(str(e)))
 t.locator('[data-act=lang1]').click()
 t.locator('input[type=search]').fill('JR Shibuya Hachiko')
 t.locator('#results button').first.click()
 def tap(act):t.locator('[data-act="'+act+'"]').first.click()
 t.locator('.stationInfo > summary').click()
 tap('model')
 t.locator('#scene .cue').wait_for()
 assert t.locator('#scene .cue').inner_text()==t.locator('.directions article .cue').inner_text()
 assert 'Yamanote' in t.locator('#scene .cue').inner_text()
 tap('next')
 t.locator('#scene .cue').wait_for()
 assert '2F → 1F' in t.locator('#scene .scene-clue').inner_text()
 assert '2F → 1F' in t.locator('.directions article').inner_text()
 assert '파란 선' in t.locator('.cue-preview').inner_text()
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 print(t.evaluate("""async()=>{
 const {cue,cueBadge,hasScene}=await import('./assist.mjs')
 const {walk3d}=await import('./walk3d.mjs')
 const host=document.createElement('div')
 host.style.width='288px'
 document.body.append(host)
 let routes=0,steps=0,sequences=0
 for(const country of ['jp','hk']){
  for(const r of await (await fetch(country+'.json')).json()){
   for(const p of [r,...r.routes||[]].filter(x=>x.steps?.length)){
    routes++
    const sequenceOnly=!hasScene({...r,country:country.toUpperCase()},p===r?-1:r.routes.indexOf(p))
    if(sequenceOnly)sequences++
    for(let l=0;l<5;l++){
     const stop=walk3d(host,{...r,sequenceOnly,steps:p.steps,floors:p.floors},0,l)
     const input=host.querySelector('input')
     for(let i=0;i<p.steps.length;i++){
      steps++
      const c=cue(r,p,i,l)
      if(!c.raw||!c.title||!c.preview||!c.partial)throw Error(c.raw)
      if(c.arrow&&!/左へ|左折|右へ|右折|直進/.test(c.raw))throw Error(c.raw)
      if(c.raw.includes('EVなし')&&c.kind!=='pass')throw Error(c.raw)
      input.value=i
      input.dispatchEvent(new Event('input'))
      const visible=host.querySelector('.scene-clue .cue')
      if(!visible||visible.dataset.kind!==c.kind||!visible.textContent.includes(c.title))throw Error(c.raw)
     }
     if(host.scrollWidth>host.clientWidth+1)throw Error('overflow '+r.en)
     stop()
    }
   }
  }
 }
 return {routes,steps,sequences}
}"""))
 assert not errors,errors
 b.close()
