"""Browser regressions for the Korean lift guide and its Asian counterpart."""
import sys
from playwright.sync_api import sync_playwright

root=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium')
    for prefix in ['', 'asia/']:
        t=browser.new_page(viewport={'width':375,'height':812},service_workers='block',reduced_motion='reduce')
        errors=[]
        t.on('pageerror',lambda e:errors.append(str(e)))
        t.set_default_timeout(8000)
        def tap(action):
            t.locator('#modal [data-act="'+action+'"]').click()
        t.goto(root+prefix+'?station=0311&line=6&exit=6&look=glass')
        t.evaluate("""()=>{
          lang=0
          Object.assign(state,{easy:true,dir:'2616',door:'1-3',faces:1})
          state.anchorKey=currentKey()
          render(true)
          quickBegin()
        }""")
        t.locator('.quickGuide [data-act=qlift]').click()
        tap('qconfirm')
        assert t.evaluate('state.door')=='2-1'
        tap('qprevious')
        assert '마지막 확인 위치 2-1' in t.locator('.liftCues').inner_text()
        assert not t.locator('[data-act=qexclude]').count()
        tap('qconfirm')
        assert t.evaluate('state.door')=='2-1'
        tap('qconfirm')
        assert t.evaluate('state.door')=='3-1'
        tap('qcorrect')
        assert t.locator('#dinput').input_value()=='3-1'
        tap('dapply')
        assert '3-1 → 4-1' in t.locator('.liftCues').inner_text()
        t.evaluate('closeModal();quickBegin();quickLift()')
        tap('qexclude')
        assert t.locator('.liftCues [role=alert]').is_visible()
        tap('close')
        assert t.evaluate('!state.guiding&&!simpleMode')
        assert not t.locator('.quickGuide').count()
        t.evaluate('quickLift()')
        tap('qrestore')
        t.evaluate("state.door='8-4';quickLift()")
        assert '왼쪽' in t.locator('.liftCues').inner_text()
        tap('qconfirm')
        assert t.evaluate('state.door')=='7-4'
        for invalid in ["state.door='10-4'","state.door='6-2';state.dir=''","state.dir='2616';state.preview='lift'"]:
            t.evaluate("()=>{"+invalid+";quickLift()}")
            assert not t.locator('[data-act=qconfirm],[data-act=qexclude]').count()
        assert not errors,errors
        print(prefix,'confirmed progress, review, reverse travel, correction, safe stop and invalid location passed',flush=True)
        t.close()
    browser.close()
