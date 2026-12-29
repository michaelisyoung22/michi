from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/asia/preview/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 for q,card in [('서울역','Tmoney'),('M08','Suica'),('TST','Octopus')]:
  t=b.new_page(viewport={'width':360,'height':800},has_touch=True)
  t.set_default_timeout(9000)
  t.goto(url)
  from entry_test import open_search
  open_search(t)
  t.locator('[data-act=lang1]').tap()
  t.locator('input').fill(q)
  t.locator('#results .row').first.tap()
  if q!='서울역':t.locator('.stationInfo > summary').click()
  s=t.locator('.demo summary')
  assert card in s.inner_text(),s.inner_text()
  s.tap()
  c=t.locator('.demo canvas')
  c.screenshot(path='/tmp/'+card+'.png')
  initial=c.evaluate('x=>x.toDataURL()')
  t.locator('.demo button').tap()
  t.wait_for_function("v=>document.querySelector('.demo canvas').toDataURL()!==v",arg=initial)
  print(card,flush=True)
  t.close()
