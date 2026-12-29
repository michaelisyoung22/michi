"""Run against a station/ HTTP server with Playwright and Chromium."""
import sys
from playwright.sync_api import sync_playwright
root=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium')
    for prefix in ['', 'asia/']:
        t=browser.new_page(viewport={'width':375,'height':812},service_workers='block',reduced_motion='reduce')
        errors=[]
        t.on('pageerror',lambda e:errors.append(str(e)))
        t.set_default_timeout(35000)
        def tap(k):
            t.locator('#modal [data-act="'+k+'"]').click()
        def start(station,line,dir):
            t.goto(root+prefix+'?station='+station+'&line='+line+'')
            t.evaluate("""direction=>{
              lang=0
              Object.assign(state,{easy:true,dir:direction,door:'1-3',faces:1})
              state.anchorKey=currentKey()
              render(true)
              quickLift()
            }""",dir)
        start('0159','6','0206')
        assert t.evaluate('calcOrigin().target')=='3-3'
        if prefix:t.locator('.quickDoors').screenshot(path='/tmp/kr-door22.png',timeout=5000)
        tap('qconfirm')
        tap('qexclude')
        assert t.evaluate('state.door')=='2-1'
        assert t.evaluate('calcOrigin().target')=='8-4'
        assert '8-4' in t.locator('.liftCues').inner_text()
        assert t.evaluate("facilityDoors(DOOR['0159:6:2638'],'elevator','0159','6','2638')")==['1-1','6-2']
        tap('qexclude')
        assert t.locator('.liftCues [role=alert]').is_visible()
        assert t.locator('[data-act=qconfirm]').count()==0
        tap('qrestore')
        assert t.evaluate('calcOrigin().target')=='3-3'
        if prefix:t.locator('.quickDoors').screenshot(path='/tmp/kr-door22.png',timeout=5000)
        start('0311','6','2616')
        tap('qexclude')
        assert '안내 중지' in t.locator('.liftCues').inner_text()
        assert t.evaluate('calcOrigin().target===undefined')
        tap('quick')
        tap('qlift')
        assert '안내 중지' in t.locator('.liftCues').inner_text()
        tap('qrestore')
        assert '6-2' in t.locator('.liftCues').inner_text()
        assert not errors,errors
        print(prefix,'lift reroute, confirmed start, direction isolation, stop and reset OK')
        t.close()
    browser.close()
