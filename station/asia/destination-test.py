"""Exercise the destination picker in both Korean builds, including door preview."""
from playwright.sync_api import sync_playwright
import sys

base=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3450/station/'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium')
 for suffix in ['', 'asia/?korea=1']:
  t=browser.new_page(viewport=dict(width=320,height=568),has_touch=True,service_workers='block')
  t.set_default_timeout(5500)
  errors=[]
  t.on('pageerror',lambda e: errors.append(str(e)))
  def tap(a):
   t.locator('[data-act="'+a+'"]:visible').last.click()
  t.goto(base+suffix)
  t.locator('#pick0').click()
  t.locator('#query14').fill('연신내')
  t.locator('#results button').first.click()
  tap('qtransfer')
  tap('qdopen:3')
  t.locator('#modal input').fill('고속터미널')
  t.locator('#modal [data-act^="qdshow:"]').first.click()
  print(t.locator('#modal').inner_text(),flush=True)
  assert '불광' in t.locator('#modal').inner_text()
  tap('qdback')
  assert t.locator('#modal input').input_value()=='고속터미널'
  t.locator('#modal input').press('Enter')
  assert t.evaluate('modal.scrollWidth <= modal.clientWidth')
  t.locator('#modal [data-act^="qdgo:"]').first.click()
  assert t.evaluate("state.dest==='0329' && S[rides()[0].ids[1]].n==='불광' && rides()[0].to===state.dest && rides()[0].l==='3'")
  if t.locator('[data-act=qskip]').is_visible():
   tap('qskip')
  # Exercise other directions with the app's own snapshot; the first trip used touch.
  t.evaluate("state.preferLine12='4'")
  assert t.evaluate('MichiDestinations.selected()===null')
  cases=t.evaluate("""() => {
    const checks=[]
    for(lang=0;lang<locales.length;lang++) {
     for(const [line,from,to,n] of [['2','강남','역삼',2],['1','서울역','인천',1],['6','연신내','응암',1],['9','김포공항','고속터미널',1],['2','강남','신정네거리',0]]){
      const id=s=>all.find(a=>a.n===s&&a.l.includes(line)).id
      state.id=id(from)
      dispatch('qdopen:'+line)
      dispatch('qdshow:'+id(to))
      const body=modal.querySelector('.modalbody')
      const count=modal.querySelectorAll('[data-act^="qdgo:"]').length
      if(n!==count || body.scrollWidth>body.clientWidth+1 || /undefined|NaN/.test(body.innerText))
       throw Error([lang,from,to,n,count,body.scrollWidth,body.clientWidth,body.innerText].join(' '))
      checks.push([lang,line])
     }
    }
    return checks.length
  }""")
  print(cases,'language/direction scenarios',flush=True)
  assert not errors,errors
  print(t.url, 'OK',flush=True)
  t.close()
