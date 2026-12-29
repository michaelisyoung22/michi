from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 for lang in range(5):
  t=b.new_page(viewport={'width':320 if lang else 390,'height':812},service_workers='block',color_scheme='dark' if lang%2==0 else 'light')
  t.set_default_timeout(15000)
  def tap(k):t.locator('[data-act="'+k+'"]:visible').first.click()
  t.goto(sys.argv[1])
  from entry_test import open_search
  open_search(t)
  tap('lang'+str(lang))
  t.locator('input[type=search]').fill('M17');t.locator('#results button').first.click()
  tap('transfer')
  assert t.locator('#intent .transferList button').count()==7
  assert 'M10' not in t.locator('main').inner_text() and not t.locator('[data-act=setup]').is_visible()
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if not lang and len(sys.argv)>2:t.screenshot(path=sys.argv[2])
  tap('plan2');tap('start');tap('next')
  assert 'B1F' in t.locator('main').inner_text()
  tap('model')
  t.locator('#scene canvas').wait_for()
  assert 'B1F' in t.locator('.scene-clue').inner_text()
  if lang==1 and len(sys.argv)>2:t.screenshot(path=sys.argv[2]+'.sequence.png')
  tap('model')
  tap('back');tap('back')
  assert t.locator('#intent .transferList').count()==2
  tap('out');assert 'M10' in t.locator('#intent').inner_text()
  tap('lifts');assert t.locator('#intent button').count()>0
  print('M17 OK',lang,flush=True)
  t.close()
