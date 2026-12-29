"""Run against the isolated preview. Test actual route selection, seeking and fallback."""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 page=b.new_page(viewport={'width':360,'height':800},is_mobile=True,has_touch=True,reduced_motion='reduce',service_workers='block')
 page.set_default_timeout(18000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 def tap(action):page.locator('[data-act="'+action+'"]:visible').first.tap()
 def pick(name):
  page.locator('input[type=search]').fill(name)
  page.locator('#results button').first.tap()
 page.goto(sys.argv[1])
 from entry_test import open_search
 open_search(page)
 tap('lang1')
 for code,intent,choice,kind in [('M08','out','plan0','projected'),('M17','transfer','plan2','projected'),('M16','out',None,'sequence'),('M20','transfer',None,'sequence'),('Hakata','transfer','plan1','diagram'),('ADM','transfer','plan0','diagram')]:
  pick(code);tap(intent)
  if code=='M20':
   page.locator('.conflict [data-ride=staff]').tap()
   assert '南海なんば駅' in page.locator('.staffSheet').inner_text()
   assert page.locator('.staffSheet button[value="2"]').get_attribute('aria-pressed')=='true'
   page.locator('.staffSheet button').first.tap()
  if choice:tap(choice)
  else:
   groups=page.locator('.platformGroup')
   assert groups.count()==2
   groups.last.locator('summary').tap()
   groups.last.locator('button').last.tap()
  tap('start');tap('model')
  canvas=page.locator('#scene canvas')
  canvas.wait_for()
  assert canvas.get_attribute('data-view')==kind
  def seek(v):page.locator('#scene input').evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("input"))}',v)
  def image():return canvas.evaluate("el=>el.toDataURL()")
  frame=image()
  seek(1.65)
  assert image()!=frame
  if code=='M08':
   seek(3.5)
   assert '프롬나드' in page.locator('.scene-clue').inner_text()
  if code=='M17':
   seek(3.45)
   canvas.screenshot(path='/tmp/michi-corridor.png')
   seek(6.2)
   assert canvas.get_attribute('data-view')=='detail'
  for view in ['path','detail','travel']:
   page.locator('#scene select').select_option(view)
   seek(.25)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  tap('home')
  print(code,'OK',flush=True)
 assert not errors,errors
 b.close()
