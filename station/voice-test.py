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
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    for n, route in enumerate(['','asia/?korea=1','asia/preview/']):
        p=browser.new_page(viewport={'width':320,'height':568},service_workers='block')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(8000)
        p.add_init_script("""
         window.calls=0;window.spoken=[]
         window.SpeechRecognition=class{
          start(){calls++;window.rec=this;this.onstart()}
          abort(){this.onend?.()}
         }
         Object.defineProperty(window,'speechSynthesis',{value:{
          speak(u){spoken.push(u.text);setTimeout(()=>u.onend?.(),40)},cancel(){}
         }})
         window.say=t=>rec.onresult({results:[[{transcript:t}]]})
        """)
        p.goto(base+route)
        p.locator('[data-act=lang1]' if n==2 else '#pick0').click()
        def control():return p.locator('.voice-entry:visible').last
        def tap(act):p.locator('[data-act="'+act+'"]:visible').last.click()
        def wait(i):p.wait_for_function('i=>calls===i',arg=i)
        control().locator('button').first.click()
        assert p.evaluate('calls')==0
        control().get_by_text('켜기',exact=True).click()
        p.wait_for_timeout(600)
        assert p.evaluate("calls===0 && spoken.some(s=>s.includes('3초'))")
        p.screenshot(path='/tmp/mvoice'+str(n)+'.png')
        wait(1)
        p.evaluate("say('우메다')" if n==2 else "say('서울역')")
        p.locator('#results button').first.click()
        if n==2:
            tap('home')
            wait(2)
            p.evaluate("say('엠 공 팔')")
            assert p.locator('input[type=search]').first.input_value()=='M08'
        else:
            tap('qlift')
            tap('dline:4');tap('ddir:0427')
            wait(2)
            p.evaluate("say('사 다시 이')")
            assert p.locator('#dinput').input_value()=='4-2'
        p.wait_for_timeout(450)
        assert not errors,errors
        control().get_by_text('다시 말하기').click()
        control().get_by_text('중지',exact=True).click()
        p.wait_for_timeout(3200)
        assert p.evaluate('calls')==2
        control().get_by_text('다시 말하기').click()
        wait(3)
        field=p.locator('input[type=search]:visible').first if n==2 else p.locator('#dinput')
        p.evaluate("()=>{window.late=rec.onresult}")
        field.fill('Tokyo' if n==2 else '3-1')
        p.evaluate("late({results:[[{transcript:'4-2'}]]})")
        assert field.input_value()==('Tokyo' if n==2 else '3-1')
        control().get_by_text('다시 말하기').click()
        wait(4)
        p.evaluate("rec.onerror({error:'not-allowed'})")
        assert '권한' in control().inner_text()
        assert p.locator('.voice-entry:visible').last.evaluate('(el)=>el.scrollWidth<=el.clientWidth+1')
        assert not errors,errors
        assert not p.evaluate("sessionStorage.getItem('michi.voice.tab.v1')")
        print(route,'pass',flush=True)
        p.close()
server.shutdown()
