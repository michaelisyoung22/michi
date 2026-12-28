"""Exercise manual recovery and saved routes on a touch viewport."""
from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/asia/preview/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium')
    t=b.new_page(viewport={'width':375,'height':812},has_touch=True,is_mobile=True)
    t.set_default_timeout(4000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.goto(url)
    t.wait_for_function('navigator.serviceWorker.controller')
    def tap(name):
        t.locator(f'[data-act="{name}"]').first.tap()
    tap('lang1')
    t.locator('input').fill('신주쿠 B12a')
    t.locator('#results .row').first.tap()
    tap('setup')
    tap('save')
    tap('start')
    tap('lost')
    tap('point2')
    assert '東改札' in t.locator('h2').inner_text()
    assert '동쪽 개찰구' in t.locator('h2').inner_text()
    t.screenshot(path='/tmp/mwalk.png')
    tap('language')
    tap('lang0')
    assert 'East gate' in t.locator('h2').inner_text()
    tap('lost')
    tap('outside')
    assert not t.locator('[data-act=next]').count()
    tap('reset')
    t.locator('input').fill('Seoul Station Exit 9-1')
    t.locator('#results .row').first.tap()
    assert 'exit=9-1' in t.locator('a.primary').get_attribute('href')
    tap('exit4')
    assert 'exit=4' in t.locator('a.primary').get_attribute('href')
    with t.expect_popup() as popup:
        t.locator('a.primary').evaluate('el=>{el.target="_blank";el.click()}')
    child=popup.value
    child.wait_for_function('window.michiBuild==="16b"')
    assert child.evaluate('state.id==="0150" && state.exit==="4"')
    child.close()
    tap('home')
    t.context.set_offline(True)
    t.reload()
    tap('library')
    t.locator('.row').first.tap()
    tap('start')
    tap('save')
    tap('home')
    assert not t.locator('[data-act=library]').count()
    assert not errors,errors
    print('Touch, recovery, language, offline save and removal passed.')
