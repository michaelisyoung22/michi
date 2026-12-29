"""B station actions, disclosures and return to route selection."""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport={'width':375,'height':812},service_workers='block',is_mobile=True,has_touch=True,reduced_motion='reduce')
 t.set_default_timeout(10000)
 errors=[]
 t.on('pageerror',lambda e: errors.append(str(e)))
 t.goto(sys.argv[1])
 from entry_test import open_search
 open_search(t)
 def tap(key):t.locator('[data-act="'+key+'"]:visible').first.tap()
 for lang,code,w in [(1,'M16',375),(0,'M17',320),(4,'CEN',360),(2,'M08',412),(3,'ADM',768)]:
  if lang!=1:tap('language')
  tap('lang'+str(lang))
  t.set_viewport_size(dict(width=w,height=812))
  t.emulate_media(color_scheme='dark' if lang in [0,4] else 'light')
  t.locator('input[type=search]').fill(code)
  t.locator('#results button').first.tap()
  assert t.locator('.intents button').evaluate_all('els=>els.map(x=>x.dataset.act)')==['lifts','transfer','out']
  assert not t.locator('.stationInfo').evaluate('el=>el.open')
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  t.screenshot(path='/tmp/michi-B-'+code+'.png')
  tap('lifts')
  t.locator('#intent [data-act^=approach]').first.wait_for()
  tap('transfer')
  assert t.locator('#intent').inner_text()
  tap('out')
  assert t.locator('#intent').inner_text()
  t.locator('.railPicker summary').first.tap()
  t.locator('.railPicker input').wait_for()
  t.locator('.stationInfo > summary').tap()
  t.locator('#unfiltered').wait_for(state='attached')
  assert not t.locator('#intent').inner_text()
  assert not t.locator('.railPicker[open]').count()
  if code=='M16':
   if not t.locator('details.dest').evaluate('e=>e.open'):t.locator('details.dest summary').tap()
   tap('dest0')
   t.locator('[data-act=setup]').wait_for()
  tap('home')
  print(code,'OK',flush=True)
 assert not errors,errors
