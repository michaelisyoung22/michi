from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
from io import BytesIO
import sys
img=Image.new('RGB',(500,180),'white')
ImageDraw.Draw(img).text((60,20),'M08',font=ImageFont.truetype('DejaVuSans-Bold.ttf',100),fill='black')
buf=BytesIO()
img.save(buf,format='PNG')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page()
 t.on('pageerror',lambda e:print('error',e))
 t.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/asia/preview/')
 from entry_test import open_search
 open_search(t)
 t.locator('[data-act=lang1]').click()
 t.locator('[data-act=scan]').click()
 t.locator('input[type=file]').set_input_files({'name':'sign.png','mimeType':'image/png','buffer':buf.getvalue()})
 t.wait_for_function("!document.querySelector('#sign').disabled")
 print(t.locator('#sign').input_value(),t.locator('body').inner_text()[:240])
 assert '신주쿠' in t.locator('#results').inner_text()
