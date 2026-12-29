"""Check preview isolation, offline search, and previously viewed plans."""
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000/asia/preview/'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url)
    from entry_test import open_search
    open_search(page)
    page.wait_for_function('navigator.serviceWorker.controller?.scriptURL === new URL("sw.js",location.href).href')
    assert page.evaluate('(async()=> (await navigator.serviceWorker.ready).scope)()') == url
    assert not page.evaluate('navigator.serviceWorker.getRegistration("../").then(Boolean)')
    assert page.evaluate("Promise.all(['directions','jp-lines','hk-lines'].map(n=>caches.match(n+'.mjs'))).then(a=>a.every(Boolean))")
    assert all(key.startswith('michi-preview:' + url + ':') for key in page.evaluate('caches.keys()'))
    assert page.evaluate('caches.match("signs.mjs").then(Boolean)')
    page.locator('[data-act=lang0]').click()

    def open_seoul():
        page.locator('input[type=search]').fill('X106')
        page.locator('#results .row').first.click()
        page.wait_for_function('''() => {
            const plans = [...document.querySelectorAll('.map img')]
            return plans.length === 2 && plans.every(img => img.naturalWidth > 0)
        }''')

    open_seoul()
    page.context.set_offline(True)
    assert page.reload().from_service_worker
    for query in ['M08', 'Central']:
        page.locator('input[type=search]').fill(query)
        page.locator('#results .row').first.wait_for()
    open_seoul()
    page.locator('[data-act=setup]').click()
    page.locator('#door').fill('4-2')
    page.locator('[data-act=start]').click()
    page.locator('[data-act=next]').wait_for()
    assert not errors, errors
    print('Offline preview, isolated scope, 3 searches, 2 station plans and route start passed.')
    browser.close()
