"""Run in station/ using headless Chromium. Voice APIs are mocked."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import sys
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Quiet)
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    journeys=[('', 'lift'),('asia/preview/','lift'),('','transfer'),('','exit'),('asia/?korea=1','lift')]
    if '--languages' in sys.argv:journeys=[('asia/preview/',i) for i in [1,2,3,4]]
    if '--fallback' in sys.argv:journeys=[('','fallback'),('asia/preview/','fallback')]
    for route,goal in journeys:
        lang=goal if isinstance(goal,int) else 0
        en='preview' in route
        p=browser.new_page(viewport={'width':375,'height':780},reduced_motion='reduce',service_workers='block')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(35000)
        p.add_init_script("""
        window.calls=0;window.spoken=[]
        window.SpeechRecognition=class{
         start(){window.rec=this;calls++;this.onstart?.()}
         abort(){this.onend?.()}
        }
        Object.defineProperty(window,'speechSynthesis',{value:{
         speak(u){spoken.push(u.text);window.u=u},cancel(){window.cut=true}
        }})
        """)
        p.goto(base+route)
        p.locator(f'[data-act=lang{lang}]' if en else f'#pick{lang}').click()
        p.locator('.hf-launch').click()
        assert p.evaluate('calls')==0
        p.locator('.hf button').first.click()
        p.wait_for_timeout(500)
        assert p.evaluate('calls')==0
        p.wait_for_function('calls===1')

        def say(s,stop=False):
            n=p.evaluate('calls')
            print(route,goal,s,p.evaluate("spoken.at(-1)")[:100],flush=True)
            p.evaluate('''s=>{
              const current=rec
              window.cut=false
              current.onresult({results:[Object.assign([{transcript:s}],{isFinal:false})]})
              if(!window.cut)throw Error('speech not cut')
              if(current!==rec)throw Error('acted on interim')
              current.onresult({results:[Object.assign([{transcript:s}],{isFinal:true})]})
            }''',s)
            if not stop:p.wait_for_function('n=>calls>n',arg=n)
            assert not errors,errors
        def pick(css):
            for _ in range(12):
                b=p.locator(css+'[data-hf-number]').first
                if b.count():break
                say('5')
            assert b.count(),css
            say(b.get_attribute('data-hf-number'))
            assert (['confirm','취소','キャンセル','取消','取消'][lang] if en else '취소') in p.evaluate('spoken.at(-1)')
            say('1')
        def shot(name):
            if goal=='lift' and 'korea' not in route:
                p.screenshot(path='/tmp/'+('en' if en else 'ko')+name+'.png')
        if goal=='fallback':
            p.evaluate('''()=>{window.old=rec.onresult;rec.onerror({error:"audio-capture"});u.onend()}''')
            p.wait_for_function('calls===2')
            p.evaluate('''()=>{old({results:[[{transcript:"Umeda"}]]});rec.onerror({error:"not-allowed"})}''')
            assert p.locator('input[type=search]:visible').first.input_value()==''
            assert not p.evaluate("document.documentElement.classList.contains('hf-active')")
            p.close()
            print('fallback OK',route,flush=True)
            continue
        say('Umeda' if en else '서울역')
        n=p.evaluate('calls')
        p.evaluate("rec.onresult({results:[[{transcript:u.text}]]})")
        p.wait_for_function('n=>calls>n',arg=n)
        assert p.locator('#results [data-hf-number]').count()
        if goal=='transfer':
            say('5')
            say('6')
        shot('res')
        say('1')
        shot('check')
        say('2')
        say('1')
        say('1')
        shot('menu')
        if en:
            pick('[data-act=lifts]')
            pick('[data-act^=approach]')
            pick('[data-act=start]')
            assert p.locator('.directions').count()
            pick('[data-act=next]')
        else:
            if goal=='transfer':
                pick('[data-act=qtransfer]');pick('[data-act^="qline:1:0151"]')
            elif goal=='exit':
                pick('[data-act=qexit]');pick('[data-act="qout:1"]')
            else:pick('[data-act=qlift]')
            pick('[data-act="dline:4"]')
            shot('dir')
            pick('[data-act="ddir:0427"]')
            say('사 다시 이');say('1')
            assert p.locator('#dinput').input_value()=='4-2'
            pick('[data-act=dapply]')
            assert p.locator('.liftCues' if goal=='lift' else '.quickGuide').count()
            if goal=='lift':pick('[data-act=qconfirm]')
        say('stop listening',True)
        assert not p.locator('.hf').count()
        p.close()
server.shutdown()
