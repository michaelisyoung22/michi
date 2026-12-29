"""Mobile browser regression. Speech synthesis is stubbed, not a hardware test."""
from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3479/station/asia/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(9000)
 t.add_init_script('window.logs=[];speechSynthesis.speak=u=>logs.push(u.text)')
 def tap(sel):t.locator(sel+':visible').first.tap()
 def shot(n):
  t.screenshot(path='/tmp/michi24-'+n+'.png')
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
 t.goto(url+'?station=0151&line=2')
 t.wait_for_function("window.michiBuild==='17w'")
 t.evaluate("""()=>{
 lang=0;Object.assign(state,{id:'0151',from:'2',tab:'exits',exit:'5',easy:true,preference:'elevator',streetOnly:false,guiding:true,step:0,voice:false,view:'indoor'})
 simpleMode=false;render(true)
 }""")
 tap('.accessOpen')
 tap('[data-opt="1"]');tap('[data-opt="2"]');tap('.accessClose')
 for i in range(2):tap('[data-act=next]')
 t.wait_for_timeout(400)
 print(t.evaluate('[logs,state.view,buildSteps().map(x=>x.title)]'),errors,flush=True)
 shot('stop')
 assert t.evaluate("state.view==='2d'&&state.exit==='5'&&buildSteps()[state.step].stage==='liftStop'&&logs.at(-1).includes('6번')")
 tap('[data-act=next]');shot('options')
 assert t.locator('[data-act^="liftMap"]').count()==2
 tap('[data-act="liftMap:9"]')
 assert t.evaluate("state.view==='2d'&&state.exit==='5'&&state.guiding&&buildSteps()[state.step].target==='e:9'")
 tap('[data-act=next]');tap('[data-act="help"]')
 assert '5번' in t.locator('.helpko').inner_text()
 t.evaluate('''()=>{
 closeModal();Object.assign(state,{id:'0311',from:'6',exit:'6',dir:'',anchorKey:'',liftReview:null})
 state.step=buildSteps().length-1;guideStep()
 }''')
 assert t.evaluate("buildSteps().at(-1).stage==='streetCheck'")
 tap('[data-act=next]')
 assert t.evaluate("buildSteps().at(-1).stage==='streetCheck'")
 tap('[data-act=onStreet]')
 assert t.evaluate("buildSteps().at(-1).stage==='finish'")
 t.goto(url+'preview/');tap('[data-act=go-JP]');tap('[data-act=language]');tap('[data-act=lang1]')
 t.locator('input[type=search]').fill('M16')
 t.wait_for_timeout(700);shot('search')
 print(t.evaluate('logs'),errors,flush=True)
 assert '우메다' in t.evaluate('logs.at(-1)')
 tap('#results button');shot('station')
 tap('[data-act=lifts]');t.wait_for_timeout(400);shot('lifts')
 tap('.accessOpen');shot('panel')
 assert t.locator('[data-opt="1"]').is_checked()
 tap('.accessRead')
 assert '우메다' in t.evaluate('logs.at(-1)')
 tap('.accessStop');tap('.accessClose')
 assert not errors,errors
 print('OK')
