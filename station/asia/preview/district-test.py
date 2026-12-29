from playwright.sync_api import sync_playwright
from PIL import Image
import sys,io
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':375,'height':850})
 t.set_default_timeout(15000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(sys.argv[1])
 from entry_test import open_search
 open_search(t)
 def tap(a):t.locator('[data-act="'+a+'"]').first.click()
 tap('lang1')
 for code in ['M08','M17','G01','M25']:
  t.locator('input[type=search]').fill(code)
  t.locator('#results button').first.click()
  t.locator('.stationInfo > summary').click()
  t.locator('#district summary').click()
  canvas=t.locator('#district canvas')
  canvas.wait_for()
  before=canvas.screenshot(path='/tmp/access/'+code+'.png')
  pixels=Image.open(io.BytesIO(before)).convert('RGB')
  print(code,len(pixels.getcolors(1000000)),flush=True)
  assert len(pixels.getcolors(1000000))>12 and not errors
  t.locator('.districtKeys button').nth(1).click()
  assert canvas.screenshot()!=before
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  tap('home')
