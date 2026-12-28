import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 page=b.new_page(viewport={'width':390,'height':844})
 page.set_default_timeout(10000)
 page.goto(sys.argv[1]+'?korea=1')
 page.wait_for_function('navigator.serviceWorker.controller !== null')
 print(page.evaluate('caches.keys()'),flush=True)
 page.context.set_offline(True)
 page.reload()
 page.locator("#pick1").click()
 page.locator("input:visible").first.wait_for()
 print(page.locator('body').inner_text()[:180])
