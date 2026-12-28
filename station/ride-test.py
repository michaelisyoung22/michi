"""Run with a station/ URL. Browser power and vibration APIs are simulated."""
from playwright.sync_api import sync_playwright
import sys
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3440/station/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 for n,site in enumerate(['','asia/?korea=1','asia/preview/']):
  t=b.new_page(viewport={'width':360,'height':800},has_touch=True,service_workers='block')
  t.set_default_timeout(20000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.add_init_script("""window.signals=[];window.locks=0;
   Object.defineProperty(navigator,'vibrate',{value:n=>{signals.push(n);return true}})
   Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{
     locks++;let s=new EventTarget();s.release=async()=>{locks--;s.dispatchEvent(new Event('release'))};return s
   }}})""")
  def tap(key):t.locator('[data-act="'+key+'"]:visible').last.click()
  def tool(key):t.locator('[data-ride="'+key+'"]:visible').last.click()
  t.goto(base+site)
  if n==2:
   tap('lang1')
   t.locator('input[type=search]').fill('M08')
   t.locator('#results button').first.click()
   tap('setup');tap('start')
  else:
   t.locator('#pick0').click()
   t.locator('#query14').fill('연신내')
   t.locator('#results button').first.click()
   tap('qdoor')
   t.locator('[data-act^="ddir:"]').first.click()
   t.locator('#dinput').fill('4-2')
   tap('dapply');tap('qexit');tap('qout:6')
  assert t.evaluate('!signals.length && !locks')
  tool('staff')
  sheet=t.locator('.staffSheet')
  assert ('B12a' if n==2 else '6번 출구') in sheet.inner_text(),sheet.inner_text()
  sheet.locator('footer button').last.click()
  assert ('エレベーター' if n==2 else '엘리베이터') in sheet.locator('p').inner_text()
  sheet.screenshot(path=f'/tmp/staff{n}.png')
  sheet.locator('button').first.click()
  tool('wake');tool('buzz');tap('next')
  t.wait_for_function('signals.length===2 && locks===1')
  t.wait_for_selector('.rideChanged')
  t.screenshot(path=f'/tmp/ride{n}.png')
  tap('lost' if n==2 else 'stop')
  t.wait_for_function('locks===0')
  assert not errors,errors
  print(site,'OK',flush=True)
  t.close()
