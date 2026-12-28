"""Run in station/ using headless Chromium. Voice APIs are mocked."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Quiet)
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for n, route in enumerate(['', 'asia/?korea=1', 'asia/preview/']):
        page = browser.new_page(viewport={'width':320, 'height':568}, service_workers='block')
        page.set_default_timeout(5000)
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.add_init_script("""
          window.started=0
          window.SpeechRecognition=class{
            start(){window.started++;window.sessionTest=this}
            abort(){this.onend()}
          }
          Object.defineProperty(window,'speechSynthesis',{value:{
             speak(u){window.readTest=u;u.onend()},cancel(){}
          }})
        """)
        page.goto(base+route)
        page.locator('[data-act=lang1]' if n==2 else '#pick0').click()
        def tap(cls):
            page.locator('.welcome-'+cls).click()
        tap('speak')
        assert page.evaluate("readTest.lang")== 'ko-KR'
        tap('mic')
        assert page.evaluate('started')==0
        tap('deny')
        tap('mic')
        tap('allow')
        assert page.evaluate('started')==1
        page.evaluate("sessionTest.onresult({results:[[{transcript:'서울역'}]]})")
        assert page.locator('input[type=search]:visible').first.input_value()=='서울역'
        page.locator('#results button').first.wait_for()
        tap('mic')
        tap('allow')
        page.evaluate("sessionTest.onerror({error:'not-allowed'})")
        assert '직접 입력' in page.locator('.welcome-status').inner_text()
        assert not errors,errors
        assert page.locator('.michi-welcome').evaluate('(el)=>el.scrollWidth<=el.clientWidth+1')
        languages=['ko-KR','en-US','ja-JP','zh-CN','zh-HK']
        if n==0: languages=languages[:4]
        if n==2: languages[:2]=['en-US','ko-KR']
        for i,tag in enumerate(languages):
            page.locator('[data-act=language]' if n==2 else '#change15').click()
            page.locator(f'[data-act=lang{i}]' if n==2 else f'#pick{i}').click()
            tap('speak')
            assert page.evaluate('readTest.lang')==tag
            assert page.locator('.michi-welcome').count()==1
            assert page.locator('.michi-welcome').evaluate('(el)=>el.scrollWidth<=el.clientWidth+1')
        page.evaluate('window.SpeechRecognition=window.webkitSpeechRecognition=undefined')
        page.locator('[data-act=language]' if n==2 else '#change15').click()
        page.locator('[data-act=lang1]' if n==2 else '#pick0').click()
        tap('mic')
        assert page.locator('.welcome-consent').is_hidden()
        assert '직접 입력' in page.locator('.welcome-status').inner_text()
        assert not errors,errors
        print('Voice mock OK',route,len(languages),'languages',flush=True)
        page.close()
    browser.close()
server.shutdown()
