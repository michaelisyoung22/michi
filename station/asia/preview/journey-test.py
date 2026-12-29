from playwright.sync_api import sync_playwright
import sys
from urllib.parse import urlsplit
base=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/asia/preview/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 errors=[]
 external=[]
 def track(request):
  if request.resource_type in ('xhr','fetch') and urlsplit(request.url).netloc!=urlsplit(base).netloc:
   external.append(request.url)
 t.on('request',track)
 t.on('pageerror',lambda err:errors.append(str(err)))
 t.set_default_timeout(9000)
 def tap(a):
  t.locator('[data-act="'+a+'"]').first.click()
 def pick(q):
  t.locator('input[type=search]').fill(q)
  t.locator('#results .row').first.click()
 def photo(k):
  t.wait_for_timeout(360)
  t.screenshot(path='/tmp/asia'+str(k)+'.png')
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),k
 t.goto(base)
 from entry_test import open_search
 open_search(t)
 tap('lang1')
 photo(0)
 pick('M08')
 assert t.locator('#live button').count()==0
 assert t.locator('#live a[href$="#evStopInfo"]').count()==1
 assert t.locator('#live a[href$="/timetable/index.html"]').count()==1
 t.locator('.stationInfo > summary').click()
 tap('model')
 t.wait_for_selector('canvas')
 photo(1)
 tap('lost')
 t.locator('#sign').fill('B12a')
 t.locator('#matches button').click()
 assert 'B12a' in t.locator('h2').inner_text()
 tap('home')
 pick('M16')
 t.locator('.stationInfo > summary').click()
 if not t.locator('details.dest').evaluate('x=>x.open'):t.locator('details.dest summary').click()
 tap('dest0')
 tap('setup')
 tap('start')
 tap('next')
 photo(2)
 tap('home')
 pick('M17')
 photo(3)
 tap('home')
 t.emulate_media(color_scheme='dark')
 t.set_viewport_size(dict(width=320,height=568))
 t.evaluate('document.documentElement.style.fontSize="20px"')
 pick('서울역 9-1번 출구')
 photo(4)
 tap('home')
 t.set_viewport_size(dict(width=812,height=375))
 t.locator('input').fill('신주쿠')
 photo(5)
 t.set_viewport_size(dict(width=1024,height=1366))
 tap('language')
 tap('lang4')
 pick('Central')
 photo(6)
 assert t.locator('#live button').count()==0
 assert t.locator('#live a[href$="service_hours_search.php"]').count()==1
 assert not external,external
 assert not errors,errors
 print('Journey passed',t.url)
