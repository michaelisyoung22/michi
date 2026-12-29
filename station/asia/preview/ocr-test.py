from playwright.sync_api import sync_playwright
from PIL import Image,ImageFont,ImageDraw
from io import BytesIO
import sys
def sample(name,index):
 font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',82,index=index)
 img=Image.new('RGB',(int(font.getlength(name))+72,152),'white')
 ImageDraw.Draw(img).text((36,4),name,font=font,fill='black')
 buf=BytesIO()
 img.save(buf,format='PNG')
 return dict(name='test.png',mimeType='image/png',buffer=buf.getvalue())
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport={'width':320,'height':700})
 errors=[]; traffic=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('request',lambda r:traffic.append((r.method,r.url)))
 t.goto(sys.argv[1])
 from entry_test import open_search
 open_search(t)
 t.wait_for_function('!!navigator.serviceWorker.controller')
 def tap(a):t.locator('[data-act="'+a+'"]').first.click()
 tap('lang1');tap('scan')
 assert not any('traineddata' in url for _,url in traffic)
 for script,word,index in [('jpn','新宿',0),('kor','서울역',1),('chi_tra','中環',3),('chi_sim','新宿',2),('eng','M08',0)]:
  t.select_option('#signLanguage',script)
  t.locator('input[type=file]').set_input_files(sample(word,index))
  t.wait_for_function("!document.querySelector('#sign').disabled")
  result=t.locator('#sign').input_value()
  print(script,result,t.locator('#results .row').count(),flush=True)
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert word in result.replace(' ','') and t.locator('#results .row').count()
 assert t.evaluate("Promise.all(['../ocr/worker.min.js','../ocr/tesseract-core-lstm.wasm.js','../ocr/jpn.traineddata.gz'].map(x=>caches.match(x))).then(a=>a.every(Boolean))")
 t.context.set_offline(True)
 t.reload()
 tap('scan')
 t.select_option('#signLanguage','jpn')
 t.locator('input[type=file]').set_input_files(sample('東京',0))
 t.wait_for_function("!document.querySelector('#sign').disabled")
 print('offline',t.locator('#sign').input_value(),errors)
 assert '東京' in t.locator('#sign').input_value().replace(' ','')
 assert not errors and all(method=='GET' for method,url in traffic)
