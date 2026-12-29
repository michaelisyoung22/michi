"""Verify the shared install link, switching between cached guides, and original URL isolation."""
from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page(viewport={'width':360,'height':800},locale='ko-KR',reduced_motion='reduce')
    p.set_default_timeout(35000)
    err=[]
    p.on('pageerror',lambda e:err.append(str(e)))
    def tap(a):p.locator('[data-act="'+a+'"]').first.click()
    p.goto(url+'?install=1',wait_until='domcontentloaded')
    p.locator('.install a[href="./"]').wait_for()
    p.wait_for_function('navigator.serviceWorker.controller?.scriptURL===new URL("sw.js",location.href).href')
    p.locator('.install a[href="./"]').click()
    p.locator('[data-act=go-KR]').wait_for()
    p.wait_for_function('navigator.serviceWorker.controller?.scriptURL===new URL("sw.js",location.href).href')
    assert p.evaluate('caches.match("country.mjs").then(Boolean)')
    assert p.evaluate("fetch('../manifest.webmanifest').then(r=>r.json()).then(m=>m.start_url==='./preview/' && m.scope==='./')")
    tap('language');tap('lang1')
    p.context.set_offline(True)
    p.reload()
    tap('go-KR')
    p.locator('#query14').fill('서울역')
    p.locator('#results .stationrow').first.click()
    p.locator('[data-act=qlift]').first.wait_for()
    p.goto(url+'preview/')
    for code,key in [('JP','M16'),('HK','CEN')]:
        tap('go-'+code)
        p.locator('input[type=search]').first.fill(key)
        p.locator('#results .row').first.click()
        p.locator('.intents').wait_for()
        tap('home');tap('countries')
    assert not err,err
    print('Install and offline KR JP HK OK')
