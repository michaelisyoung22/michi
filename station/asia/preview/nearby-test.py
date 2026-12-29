"""Location is simulated. No coordinates are sent off device."""
from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3440/station/asia/preview/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 for point,valid in [((37.541021,126.9713,32),True),((37.541021,126.9713,2500),False),((35.69,139.70,12),False)]:
  t=b.new_page(viewport=dict(width=320,height=568),permissions=['geolocation'],geolocation=dict(zip(('latitude','longitude','accuracy'),point)))
  t.set_default_timeout(18000)
  prompts=[]
  def answer(d):
   prompts.append(d.type)
   d.accept()
  t.on('dialog',answer)
  t.goto(url)
  from entry_test import open_search
  open_search(t)
  t.locator('[data-act=lang1]').click()
  t.locator('[data-act=gps]').click()
  if valid:
   t.wait_for_selector('#results button')
   assert '남영' in t.locator('#results button').first.inner_text()
   assert 'GPS ± 32 m' in t.locator('#results').inner_text()
  else:
   for _ in range(50):
    if len(prompts)>1:break
    t.wait_for_timeout(100)
   assert prompts==['confirm','alert'],prompts
   assert not t.locator('#results button').count()
  t.close()
 print('Nearby, weak signal and outside coverage passed')
