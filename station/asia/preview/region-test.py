import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport={'width':320,'height':700})
 t.set_default_timeout(20000)
 t.goto(sys.argv[1])
 from entry_test import open_search
 open_search(t)
 t.locator('[data-act=lang1]').click()
 field=t.locator('input[type=search]')
 for query in ['Singapore','Changi Airport','CG2','Marina Bay Sands']:
  field.fill(query)
  assert not t.locator('#results button.row').count()
 field.fill('Kansai Airport')
 t.locator('#results button.row').first.click()
 t.locator('.railPicker summary').last.click()
 sel=t.locator('.railPicker select')
 sel.select_option('12')
 assert '히네노' in t.locator('.railPicker [role=status]').inner_text()
 sel.select_option('14')
 assert '히네노' not in t.locator('.railPicker [role=status]').inner_text()
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 print('Regional search and HARUKA OK')
