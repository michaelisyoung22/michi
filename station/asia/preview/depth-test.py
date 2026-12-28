"""Real browser test. Defaults to a local station/asia/preview/ server."""
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce',service_workers='block')
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3450/station/asia/preview/')
 t.evaluate("""async()=>{
 const {walk3d,segment}=await import('./walk3d.mjs')
 window.rows=(await Promise.all(['jp','hk'].map(c=>fetch(c+'.json').then(r=>r.json())))).flat()
 document.body.innerHTML='<main></main>'
 window.host=document.querySelector('main')
 window.show=(name,operator,index,pos)=>{
  const r=rows.find(r=>r.en===name&&r.operator===operator)
  const plan=index<0?r:r.routes[index]
  const s={...r,steps:plan.steps,floors:plan.floors}
  const stop=walk3d(host,s,0,1)
  const input=host.querySelector('input')
  input.value=pos
  input.dispatchEvent(new Event('input'))
  if(host.scrollWidth>host.clientWidth+1)throw Error(name+' overflow')
  const kind=host.querySelector('canvas').dataset.segment
  if(kind!==segment(s,Math.floor(pos)).kind)throw Error('wrong segment')
  return kind
 }
 }""")
 for idx,(name,op,plan,pos,kind) in enumerate([
  ('Tokyo','Tokyo Metro',2,.25,'platform'),('Tokyo','Tokyo Metro',2,1.2,'lift'),
  ('Tokyo','Tokyo Metro',2,1.68,'lift'),('Tokyo','Tokyo Metro',2,2.37,'gate'),
  ('Tokyo','Tokyo Metro',2,6.45,'hall'),('Tokyo','Tokyo Metro',2,8.3,'platform'),
  ('Admiralty','MTR',0,1.25,'platform'),('Kyoto','JR West',0,2.4,'escalator'),
  ('Tsuruhashi','Kintetsu',1,8.45,'crossing'),('Kyoto','Kintetsu',1,2.02,'lift'),('Kyoto','Kintetsu',0,2.05,'hall')]):
  assert t.evaluate('args=>show(...args)',[name,op,plan,pos])==kind,(name,pos)
  data=t.locator('canvas').evaluate("el=>el.toDataURL('image/png').split(',')[1]")
  import base64
  open(f'/tmp/michi-depth-{idx}.png','wb').write(base64.b64decode(data))
 assert not errors,errors
 print('Depth scenes OK')
 b.close()
