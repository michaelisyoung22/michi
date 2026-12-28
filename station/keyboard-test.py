"""Playwright keyboard + accessibility tree checks. Requires a station/ HTTP server."""
import sys
from playwright.sync_api import sync_playwright

root = sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium')
    for prefix in ['', 'asia/']:
        t = browser.new_page(viewport={'width': 375, 'height':812}, service_workers='block', reduced_motion='reduce')
        errors = []
        t.on('pageerror', lambda e: errors.append(str(e)))
        t.set_default_timeout(8000)
        t.goto(root+prefix+'?station=0311&line=6&exit=6&look=glass')
        t.evaluate('lang=0;render()')
        def active(selector):
            t.wait_for_function('(q)=>document.activeElement.matches(q)',arg=selector,timeout=5000)
        def enter(act):
            button=t.locator('[data-act="'+act+'"]:visible').last
            button.focus()
            t.keyboard.press('Enter')
        enter('quick')
        active('#modalTitle')
        enter('qeasy')
        active('[data-act=qeasy]')
        enter('qlift')
        active('#modalTitle')
        t.locator('[data-act^="ddir:"]').first.press('Enter')
        t.locator('#dinput').focus()
        t.keyboard.type('13')
        t.keyboard.press('Enter')
        active('.liftCues section')
        assert '2-1' in t.locator('.liftCues h3').inner_text()
        assert '1-4' in t.locator('.liftCues').aria_snapshot()
        t.keyboard.press('Tab')
        active('[data-act=qconfirm]')
        t.keyboard.press('Space')
        active('.liftCues section')
        assert '3-1' in t.locator('.liftCues h3').inner_text()
        enter('qexclude')
        active('[role=alert]')
        enter('qrestore')
        active('.liftCues section')
        enter('qcorrect')
        active('#modalTitle')
        t.keyboard.press('Escape')
        t.wait_for_selector('#modal',state='hidden')
        active('#panel [data-act=quick]')
        enter('quick')
        enter('qexit')
        enter('qout:6')
        active('.quickGuide section')
        enter('next')
        active('.quickGuide section')
        enter('stop')
        active('#panel [data-act=quick]')
        assert not errors, errors
        print(prefix, 'keyboard, focus and ARIA snapshot passed',flush=True)
        t.close()
    browser.close()
