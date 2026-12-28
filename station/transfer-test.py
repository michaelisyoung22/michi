"""Test the Seoul transfer affected by the repeated corridor regression."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
base=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3450/station/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 for suffix,w,h in [('',390,844),('asia/',320,568)]:
  t=b.new_page(viewport=dict(width=w,height=h),service_workers='block',color_scheme='dark',has_touch=True,reduced_motion='reduce')
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.goto(base+suffix+'?station=0150&line=4&to=0151&run=1')
  t.wait_for_function("window.michiBuild")
  t.evaluate("""()=>{lang=0;closeModal();Object.assign(state,{dir:'0425',preferLine12:'1',guiding:true,step:0,view:'indoor',easy:true,expanded:false});render(true)}""")
  def check(condition):
   assert t.evaluate(condition),condition
  for dest,wrong in [('0151','1002'),('1002','0151')]:
   t.evaluate('d=>state.dest=d',dest)
   for role in ['hall','passage','lobby','lift','boarding']:
    t.evaluate("""r=>{const steps=buildSteps();state.step=steps.findIndex((s,i)=>interchangeView(steps,i,calcOrigin())?.role===r&&(r!=='lift'||s.to==='B2'));guideStep()}""",role)
    t.wait_for_timeout(320)
    assert t.evaluate('space.transfer?.role')==role
    check('space.transfer.dir===state.dest && space.transfer.color===L["1"][2]')
    check("document.documentElement.scrollWidth<=innerWidth")
    check("getComputedStyle(document.querySelector('.guidehead')).color!==getComputedStyle(document.querySelector('#panel')).backgroundColor")
    check("document.querySelector('.stepbuttons').getBoundingClientRect().bottom<=innerHeight+1")
    if len(sys.argv)>2 and dest=='0151':t.screenshot(path=str(Path(sys.argv[2])/f'{w}-{role}.png'))
   check("document.querySelector('.steptext').innerText.includes(nm(S[state.dest]))")
   t.locator('.directionCheck').tap()
   for answer in [wrong,dest]:
    t.locator('[data-act="compare:0:'+answer+'"]').tap()
    assert ('다른 방향' if answer==wrong else '맞아요') in t.locator('.verifyAnswer').inner_text()
    check("document.activeElement.classList.contains('verifyAnswer')")
   t.evaluate('closeModal()')
  assert not errors,errors
  print(suffix,w,'Seoul transfer OK',flush=True)
  t.close()
