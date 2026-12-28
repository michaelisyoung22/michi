"""Run with a static server serving station/ on port 3000."""
from playwright.sync_api import sync_playwright
import sys
url = sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/asia/preview/'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium')
    t=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce',service_workers='block')
    errors=[]
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.goto(url)
    t.evaluate("""async()=>{
      document.body.innerHTML='<main></main>'
      window.host=document.querySelector('main')
      window.show=(await import('./walk3d.mjs')).walk3d
      window.routes=(await Promise.all(['jp','hk','sg'].map(c=>fetch(c+'.json').then(r=>r.json())))).flat().filter(r=>r.steps?.length)
      window.seek=n=>{
        const s=host.querySelector('input')
        s.value=n;s.dispatchEvent(new Event('input'))
      }
      for(const row of routes) for(let l=0;l<5;l++){
        show(host,row,0,l)
        for(let i=0;i<row.steps.length;i++){
          seek(i+.5)
          if(!host.innerText.includes((i+1)+' / '))throw Error(row.code)
        }
      }
      if(host.scrollWidth>host.clientWidth)throw Error('overflow')
    }""")
    print(t.evaluate('routes.length'),'routes')
    t.evaluate("""async()=>{
      const jp=await fetch('jp.json').then(r=>r.json())
      window.sample=(name,index)=>{
        const r=jp.find(s=>s.en===name&&s.routes?.length)
        show(host,{...r,...r.routes[index]},0,1)
      }
    }""")
    for name,idx,pos in [('Kyoto',0,2.5),('Shibuya',0,1.7),('Shibuya',1,1.7)]:
        t.evaluate('([name,i,n])=>{sample(name,i);seek(n)}',[name,idx,pos])
        t.locator('canvas').screenshot(path=f'/tmp/{name}{idx}.png')
    for code in ['M08','M16']:
        t.evaluate("code=>show(host,routes.find(r=>r.code===code),0,1) && true",code)
        for pos in [.1,1.4,1.74,2.55,4.15]:
            t.evaluate('n=>seek(n)',pos)
            t.locator('canvas').screenshot(path='/tmp/'+code+str(pos)+'.png')
    t.evaluate("seek(0)")
    t.wait_for_timeout(120)
    assert t.locator('input').input_value()=='0'
    t.locator('button').click()
    t.wait_for_function("document.querySelector('input').valueAsNumber>0.02")
    t.evaluate('window.saved=host.querySelector("input");host.remove()')
    t.wait_for_timeout(100)
    frozen=t.evaluate('saved.value')
    t.wait_for_timeout(200)
    assert t.evaluate('saved.value')==frozen
    assert not errors, errors
    print('Reduced motion, play, seek and removal OK')
    browser.close()
