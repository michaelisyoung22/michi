from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport=dict(width=360,height=800),reduced_motion='reduce')
 t.set_default_timeout(20000)
 errors=[]
 t.on('pageerror',lambda err:errors.append(str(err)))
 t.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3440/station/asia/preview/')
 from entry_test import open_search
 open_search(t)
 def tap(a):t.locator('[data-act="'+a+'"]').first.click()
 tap('lang1')
 t.locator('input[type=search]').fill('긴테쓰 교토')
 t.locator('#results button').first.click()
 tap('transfer')
 assert t.locator('#intent button').count()==3
 t.locator('#intent button').first.click()
 tap('start');tap('model')
 t.locator('#scene canvas').wait_for()
 for i in [0,1.5,2.5]:
  t.locator('#scene input').evaluate('(el,i)=>{el.value=i;el.dispatchEvent(new Event("input"))}',i)
  t.locator('#scene canvas').screenshot(path=f'/tmp/bf{i}.png')
 assert '신칸센' in t.locator('#scene').inner_text()
 assert not errors,errors
 print('Kyoto OK')
