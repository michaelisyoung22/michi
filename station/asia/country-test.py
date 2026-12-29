"""Start a local server at repository root and pass the station/asia/ URL."""
from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 errors=[]
 for idx,(language,width,height) in enumerate([('ko-KR',390,844),('en-US',320,568),('ja-JP',375,812),('zh-CN',412,915),('zh-HK',768,1024)]):
  p=b.new_page(viewport={'width':width,'height':height},locale=language,service_workers='block',reduced_motion='reduce')
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(16000)
  def tap(a): p.locator('[data-act="'+a+'"]').first.click()
  def shot(k):
   p.wait_for_timeout(220)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.screenshot(path=f'/tmp/selection{idx}{k}.png')
  def home():
   p.locator('[data-act=go-KR]').wait_for()
   assert p.locator('.places button').count()==3
   assert p.locator('.hf-launch').count()
  p.goto(url)
  home()
  shot('home')
  if idx==0:
   p.evaluate("localStorage.setItem('michi-station-saved',JSON.stringify(['0150']))")
  tap('go-KR')
  p.locator('#query14').wait_for()
  if idx==0:
   assert p.evaluate("state.saved.includes('0150')")
  p.locator('#query14').fill('서울')
  p.locator('#results .stationrow').first.wait_for()
  shot('kr')
  p.locator('.regionSwitch').click()
  home()
  for code,term,exclude in [('JP','M16','中環'),('HK','CEN','新宿')]:
   tap('go-'+code)
   field=p.locator('input[type=search]').first
   field.fill(term)
   p.locator('#results .row').first.wait_for()
   assert all(code+' ·' in s for s in p.locator('#results .row small').all_inner_texts())
   shot(code)
   if idx==0:
    p.reload()
    field.fill(term)
    p.locator('#results .row').first.click()
    p.locator('.intents').wait_for()
    tap('home')
   field.fill(exclude)
   assert p.locator('#results .row').count()==0
   tap('countries')
   home()
  tap('go-all')
  p.locator('input[type=search]').first.fill('Shinjuku')
  p.locator('#results .row').first.wait_for()
  print(language,'OK',errors,flush=True)
  p.close()
 assert not errors,errors
