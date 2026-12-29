from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3440/station/asia/preview/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport=dict(width=320,height=568),color_scheme='dark')
 t.set_default_timeout(20000)
 t.add_init_script("Object.defineProperty(navigator,'wakeLock',{value:undefined});Object.defineProperty(navigator,'vibrate',{value:undefined})")
 t.goto(url)
 from entry_test import open_search
 open_search(t)
 def tap(a):t.locator('[data-act="'+a+'"]').first.click()
 tap('lang1')
 for query,lang,term in [('CEN','zh-Hant','升降機')]:
  t.locator('input[type=search]').fill(query)
  t.locator('#results .row').first.click()
  t.locator('.stationInfo > summary').click()
  tap('setup');tap('start')
  assert not t.locator('[data-ride=buzz]').count()
  assert t.locator('[data-ride=wake]').is_disabled()
  t.locator('[data-ride=staff]').click()
  card=t.locator('.staffSheet')
  card.locator('footer button').last.click()
  assert card.locator('section').get_attribute('lang')==lang
  assert term in card.locator('p').inner_text()
  assert card.evaluate('el=>el.scrollWidth<=el.clientWidth')
  card.screenshot(path='/tmp/'+query+'card.png')
  t.keyboard.press('Escape')
  tap('blocked')
  assert t.locator('#halt').is_visible() and not t.locator('[data-act=next]').count()
  t.locator('[data-ride=staff]').click()
  assert term in card.locator('p').inner_text()
  t.keyboard.press('Escape')
  tap('home')
  print(query,'OK',flush=True)
