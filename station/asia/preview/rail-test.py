from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 for lang,key,q,next_code in [(1,'M17','신주쿠역','M16'),(0,'M17','M08','M16'),(2,'M16','なんば','M17'),(3,'Central','TST','ADM'),(4,'M17','M08','M16')]:
  t=b.new_page(viewport={'width':320 if lang!=1 else 390,'height':844},service_workers='block',color_scheme='dark' if lang%2==0 else 'light')
  t.set_default_timeout(12000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.goto(sys.argv[1])
  from entry_test import open_search
  open_search(t)
  t.locator('[data-act=lang'+str(lang)+']').click()
  t.locator('input[type=search]').fill(key)
  t.locator('#results button').first.click()
  t.locator('.railPicker summary').first.click()
  t.locator('.railPicker input').fill(q)
  t.locator('.railPicker button.row').first.click()
  text=t.locator('.railLeg strong').first.inner_text()
  print(lang,key,text,errors,flush=True)
  assert next_code in text and not errors and t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if len(sys.argv)>2:t.screenshot(path=sys.argv[2]+str(lang)+'.png')
  t.close()
