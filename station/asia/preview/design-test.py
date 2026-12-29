from playwright.sync_api import sync_playwright
import sys
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3280/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 for look,w in [('glass',375),('wallet',320),('drive',390)]:
  for asia in [False,True]:
   t=b.new_page(viewport=dict(width=w,height=780),has_touch=True,color_scheme='dark' if look=='wallet' else 'light',service_workers='block')
   t.set_default_timeout(12000)
   errs=[]
   t.on('pageerror',lambda e:errs.append(str(e)))
   t.goto(base+('asia/preview/' if asia else '') + ('' if look=='glass' else '?look='+look))
   from entry_test import open_search
   if asia: open_search(t)
   assert t.locator('html').get_attribute('data-look')==look
   t.locator('[data-act=lang1]' if asia else '#pick0').click()
   def shot(n):
    t.wait_for_timeout(370)
    t.screenshot(path='/tmp/'+look+n+'.png')
    assert not errs,errs
    assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
   t.locator('.welcome-mic').wait_for()
   shot('international' if asia else 'home')
   t.locator('input[type=search]:visible').first.fill('M16' if asia else '연신내')
   t.locator('#results button').first.click()
   if asia:
    t.locator('[data-act=transfer]').click()
    shot('m16')
    assert t.locator('#intent .interchange').count()==5 and t.locator('#intent button').count()==10
    print(look,t.locator('#intent').inner_text()[:130],flush=True)
    t.locator('#intent button').first.click()
    t.locator('[data-act=start]').click()
    shot('walk')
    t.locator('[data-act=lost]').click()
    t.locator('#sign').fill('Platform 2')
    choice=t.locator('[data-act^=reroute]')
    assert '한큐' in choice.inner_text()
    choice.click()
    assert '2번 승강장' in t.locator('h2').inner_text()
    assert '한큐' in t.locator('ol').text_content()
   else:
    shot('station')
    t.locator('#modal [data-act=close]').last.click()
    t.locator('.compactPlan').wait_for()
    shot('map')
   t.close()
