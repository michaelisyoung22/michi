"""Run against the repository static server."""
from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3100/station/asia/preview/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(reduced_motion='reduce')
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(4000)
 t.goto(url)
 from entry_test import open_search
 open_search(t, choose_language=False)
 def tap(a):
  t.locator('[data-act="'+a+'"]').first.evaluate('(el)=>el.click()')
 def check():
  assert not errors,errors
  assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"),(w,l,theme,t.locator('body').inner_text())
 for w,h in [(390,844),(320,568),(360,800),(375,812),(412,915),(430,932),(768,1024),(1024,1366),(1440,900)]:
  t.set_viewport_size(dict(width=w,height=h))
  for l in range(5):
   tap('language')
   tap('lang'+str(l))
   for theme in 'ABC':
    tap(theme)
    check()
    if w==390 and l==0:t.screenshot(path='/tmp/'+theme+'.png')
    t.locator('input').fill('X106')
    check()
    t.locator('.row').first.evaluate('(el)=>el.click()')
    check()
    tap('setup')
    t.locator('#door').fill('4-2')
    if theme=='B':tap('lift')
    tap('start')
    check()
    for _ in range(4):tap('next')
    check()
    tap('home')
  print(w,flush=True)
 for key in ['M08','M16','M20','Central']:
  t.locator('input').fill(key)
  t.locator('.row').first.evaluate('(el)=>el.click()')
  t.locator('.stationInfo > summary').click()
  tap('setup')
  tap('start')
  check()
  while t.locator('[data-act=next]').count():tap('next')
  tap('home')
 t.reload()
 t.wait_for_selector('input')
 assert t.locator('html').get_attribute('lang')=='zh-Hant'
 print('OK',errors)
