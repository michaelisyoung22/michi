from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 for lang in [1,0,2,3,4]:
  t=b.new_page(viewport={'width':320 if lang!=1 else 390,'height':844},service_workers='block')
  t.set_default_timeout(18000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  def tap(a):t.locator('[data-act="'+a+'"]:visible').first.click()
  t.goto(sys.argv[1])
  from entry_test import open_search
  open_search(t)
  tap('lang'+str(lang))
  t.locator('input[type=search]').fill('M17');t.locator('#results button').first.click()
  tap('transfer');tap('plan2');tap('start')
  t.locator('#district summary').click()
  layer=t.locator('#district .projected canvas+canvas')
  layer.wait_for()
  assert t.locator('.anchorSteps button').count()==5
  before=layer.screenshot()
  t.locator(".insetToggle").click()
  assert layer.screenshot()!=before
  t.locator(".insetToggle").click()
  tap('next');layer.wait_for()
  assert layer.screenshot()!=before
  t.locator('.anchorSteps [data-act=point3]').click()
  layer.wait_for()
  assert t.locator('.anchorSteps [aria-current=step]').get_attribute('data-act')=='point3'
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth') and not errors
  if lang==1:t.locator('#district').screenshot(path='/tmp/m17.png')
  tap('model');t.locator('#scene canvas').wait_for()
  assert not t.locator('#district').count()
  print('M17',lang,'OK',flush=True)
  t.close()
