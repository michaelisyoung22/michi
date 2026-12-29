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
    for route,goal in [('', '환승'),('', '출구'),('', 'lift'),('asia/preview/', 'lift'),('asia/?korea=1', 'lift')]:
        en='preview' in route
        p=browser.new_page(viewport={'width':360,'height':800},reduced_motion='reduce',service_workers='block')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(6500)
        p.add_init_script("""
        window.calls=0;window.spoken=[]
        window.SpeechRecognition=class{
         start(){window.rec=this;calls++;this.onstart?.()}
         abort(){this.onend?.()}
        }
        Object.defineProperty(window,'speechSynthesis',{value:{
         speak(u){spoken.push(u.text);setTimeout(()=>u.onend?.(),25)},cancel(){}
        }})
        """)
        p.goto(base+route)
        p.locator('[data-act=lang0]' if en else '#pick0').click()
        p.locator('.hf-launch').click()
        assert p.evaluate('calls')==0
        p.locator('.hf button').first.click()
        p.wait_for_timeout(500)
        assert p.evaluate('calls')==0
        p.wait_for_function('calls===1')
        def say(s,stop=False):
            print(route,s,p.evaluate('spoken.at(-1)')[:105],flush=True)
            old=p.evaluate('calls')
            p.evaluate("s=>rec.onresult({results:[[{transcript:s,isFinal:true}]]})",s)
            if not stop:p.wait_for_function('n=>calls>n',arg=old)
            assert not errors,errors
        def choose(s):
            say(s)
            assert ('confirm' if en else '취소') in p.evaluate('spoken.at(-1)'),p.evaluate('spoken.at(-1)')
            say('confirm' if en else '확인')
        say('Umeda' if en else '서울역')
        say('select one' if en else '선택 일')
        say('cancel' if en else '취소')
        assert p.locator('#results button').count()
        choose('select one' if en else '첫 번째')
        if goal!='lift':
            choose(goal)
            choose('1호선 시청 방면' if goal=='환승' else '1번 출구')
            choose('4호선');choose('숙대입구');choose('사 다시 이');choose('위치 설정')
            say('다시 듣기')
            assert p.locator('.quickGuide').count(),p.locator('body').inner_text()[-450:]
            assert ('시청' if goal=='환승' else '1번 출구') in p.locator('.quickGuide').inner_text()
            say('핸즈프리 종료',True)
            p.close()
            continue
        choose('find a lift' if en else '승강기')
        if en:
            choose('select one');choose('start')
            assert p.locator('.directions').count()
            say('repeat')
            choose('next')
        else:
            choose('4호선');choose('숙대입구')
            choose('사 다시 이')
            assert p.locator('#dinput').input_value()=='4-2'
            choose('위치 설정')
            assert p.locator('.liftCues').count()
            say('다시 듣기')
            choose('다음')
        say('stop listening' if en else '핸즈프리 종료',True)
        assert not p.locator('.hf').count()
        p.close()
server.shutdown()
