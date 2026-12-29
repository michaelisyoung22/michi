import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport={'width':320,'height':700},service_workers='block',reduced_motion='reduce')
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(16000)
 def tap(a):t.locator('[data-act="'+a+'"]:visible').first.click()
 t.goto(sys.argv[1])
 from entry_test import open_search
 open_search(t)
 tap('lang1')
 t.locator('input[type=search]').fill('오사카난바')
 t.locator('#results button').filter(has_text='Kintetsu').first.click()
 tap('transfer')
 assert t.locator('#intent [data-act^=plan]').count()==6
 tap('plan2');tap('start');tap('model')
 for i,page in enumerate([1,1,2,2,3,3,3,4,4,4,5,5]):
  if i:tap('next')
  t.locator('#scene canvas').wait_for()
  assert t.locator('.referencePhoto').get_attribute('href').endswith('BF_03.pdf#page='+str(page))
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if i==3:t.screenshot(path='/tmp/namba-check.png')
  assert not errors,errors
 t.locator("#scene input").evaluate("el=>{el.value=1;el.dispatchEvent(new Event('input'))}")
 assert t.locator(".referencePhoto").get_attribute("href").endswith("#page=1")
 print('Namba transfer choices, all Nankai checkpoints and references OK')
