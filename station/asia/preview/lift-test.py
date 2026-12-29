from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport={'width':375,'height':812},service_workers='block',reduced_motion='reduce',is_mobile=True,has_touch=True)
 t.set_default_timeout(16000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 def tap(a): t.locator('[data-act="'+a+'"]:visible').first.tap()
 t.goto(sys.argv[1])
 from entry_test import open_search
 open_search(t)
 tap('lang1')
 for code in ['M17','M08','CEN','M16','ADM','DIS']:
  t.locator('input[type=search]').fill(code)
  t.locator('#results button').first.tap()
  tap('lifts')
  if code=='DIS':
   assert '차단선' in t.locator('#intent').inner_text()
   tap('home');continue
  t.locator('#intent [data-act^=approach]').first.tap()
  assert '승강기 앞' in t.locator('main').inner_text()
  tap('save');tap('start');tap('model')
  canvas=t.locator('#scene canvas')
  canvas.wait_for()
  assert canvas.get_attribute('data-mode')=='path'
  if code in ['M17','CEN']:canvas.screenshot(path='/tmp/'+code+'-map22.png')
  t.locator('#scene select').select_option('travel')
  t.locator('#scene input').evaluate('e=>{e.value=e.max;e.dispatchEvent(new Event("input"))}')
  assert canvas.get_attribute('data-segment')=='entrance'
  if code=='M17':canvas.screenshot(path='/tmp/M17-door22.png')
  tap('next')
  assert '승강기 앞' in t.locator('.directions article').inner_text()
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  tap('next');tap('home');tap('library')
  t.locator('[data-act^=saved]').first.tap()
  tap('save');tap('start');tap('next');tap('blocked')
  t.locator('#halt').wait_for()
  tap('station');tap('home')
  assert not errors,errors
  print(code,'OK',flush=True)
