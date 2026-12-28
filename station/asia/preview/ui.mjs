import {index,search,seoul,route} from './engine.mjs'
import {languages,words} from './words.mjs'
const main=document.querySelector('main'),$=q=>main.querySelector(q)
let lang=Number(localStorage.michiPreviewLang)||0,screen=localStorage.michiPreviewLang?'home':'language',previous='home'
let city='',q='',station,step=0,door='',lift=false,theme=location.hash.slice(1),near=null
if(!['A','B','C'].includes(theme))theme='C'
const t=n=>words[n][lang],name=r=>lang===1?r.ko:lang===0?r.en:r.local
const icon=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">'+ICONS[k]+'</svg>'
const button=(a,s,c='')=>`<button class="${c}" data-act="${a}">${s}</button>`
const logo='<img src="../michi.svg" alt="" width="34">Michi'
const countries=['KR','JP','HK','SG'],rows=[],failed=[]
async function load(country){
 try{
 const res=await fetch(country.toLowerCase()+'.json')
 const batch=await res.json()
 rows.push(...batch.map(r=>index({...r,country})))
 }catch{failed.push(country)}
}
function results(){
 const found=search(rows,q,city)
 if(near)found.sort((a,b)=>near(a)-near(b))
 const out=$('#results')
 out.innerHTML=''
 if(!q&&!city&&!near)return
 if(!found.length)out.textContent=t(17)
 let i=0
 function more(){
 for(const r of found.slice(i,i+25)){
 const label=name(r)
 out.insertAdjacentHTML('beforeend',button('row'+rows.indexOf(r),
 `<span><b>${label}</b> ${label===r.local?r.en:r.local}<small>${[r.country,r.city,r.operator,r.line,r.code].filter(Boolean).join(' · ')}</small></span> ›`,'row'))
 }
 i+=25
 if(i<found.length){
 const next=document.createElement('button')
 next.textContent='+ 25'
 next.onclick=()=>{next.remove();more()}
 out.append(next)
 }
 }
 more()
}
function guide(){
 if(station.id==='0150')return seoul(lift).map(e=>[e.floor,t(e.from==='hall'?26:({lift:25,escalator:22,gate:24,platform:21,underground:23})[e.type])])
 const signs=station.steps||[]
 if(!signs.length)return []
 const edges=signs.slice(1).map((label,i)=>({from:i,to:i+1,label,source:station.source_url,status:'partial'}))
 const path=route(edges,0,signs.length-1)
 return path?[signs[0],...path.map(e=>e.label)].map(s=>[station.code,s]):[]
}
function draw(){
 document.body.dataset.theme=theme
 document.documentElement.lang=['en','ko','ja','zh-Hans','zh-Hant'][lang]
 const home=screen==='home',r=station
 let html=`<nav>${['A','B','C'].map((a,i)=>button(a,a+' <span>'+['Minimal','Urban','Signature'][i]+'</span>',theme===a?'on':'')).join('')}</nav>
 <header>${!home?button('back','‹','back'):''}${button('home',logo,'brand')}<button data-act="language" aria-label="${t(31)}">${icon('globe')}${['EN','KO','JA','简','繁'][lang]}</button></header>`
 if(home||screen==='language'){
 html+=`<section class="hero"><div class="art"></div><div class="copy"><strong>ASIA &nbsp; / &nbsp; TRANSIT</strong><h1>${t(home?0:31)}</h1></div>${theme==='C'?'<img src="../shiba0.webp" alt="">':''}</section>`
 if(home)html+=`<section class="panel"><div class="tools">${button('cities',(city||t(2))+' ⌄')}${button('gps',t(3))}</div><label>${icon('search')}<input type="search" aria-label="${t(1)}" placeholder="${t(1)}"></label>${failed.length?button('retry',failed.join(', ')+' '+t(32)):''}<div id="results"></div></section>`
 else html+='<section class="panel">'+languages.map((s,i)=>button('lang'+i,s+' <span>→</span>','row')).join('')+'</section>'
 }else if(screen==='cities'){
 html+='<h1>'+t(19)+'</h1>'+button('all',t(2),'row')+[...new Set(rows.map(r=>r.city))].map(c=>button('city'+c,rows.find(r=>r.city===c).country+' · '+c+' <span>→</span>','row')).join('')
 }else{
 const list=guide(),kr=r.country==='KR',isSeoul=r.id==='0150'
 html+=`<small>${r.country} / ${r.city} · ${r.operator||''} ${r.code||''}</small><h1>${name(r)}</h1><p>${name(r)===r.local?r.en:r.local} · ${r.line}</p>`
 if(screen==='station'){
 if(r.maps?.length)html+=r.maps.map(([line,file])=>`<a class="map" href="../maps/${file}"><img src="../maps/${file}" alt="${t(6)} ${line}">${t(6)} · ${line} ↗</a>`).join('')
 if(list.length)html+=`<article><b>${isSeoul?t(7)+' · GTX-A → '+t(21):r.steps?.length?t(29):t(7)}</b><p>${list.map(x=>x[1]).join(' → ')}</p>${button('setup',t(30),'primary')}</article>`
 else if(!kr)html+='<p>'+t(18)+'</p>'
 if(r.rail_steps)html+=`<article>${t(7)}<p>${r.rail_steps.join(' → ')}</p><a href="${r.rail_source}">${t(16)} ↗</a></article>`
 if(kr)html+=`<a class="primary" href="../?station=${r.id}">${t(15)} ↗</a>`
 html+=`<a href="${r.source_url}">${t(16)} ↗</a>`
 }else if(screen==='setup'){
 html+=`<article>${t(13)}<h2>${isSeoul?'X106 · GTX-A · B3':list[0][1]}</h2>`
 if(isSeoul)html+=`<label>${t(8)}<input id="door" maxlength="3" placeholder="4-2" value="${door}"></label><small>${t(20)}</small>${button('lift',(lift?'✓ ':'')+t(25),'row')}`
 html+=`<p>${t(27)}</p>${button('start',t(9),'primary')}</article>`
 }else if(screen==='walk'){
 html+=`<article>${t(13)}<p>${door} · ${step+1} / ${list.length}</p><strong>${list[step][0]}</strong><h2>${list[step][1]}</h2><ol>${list.map((x,i)=>'<li class="'+(step===i?'active':'')+'">'+button('point'+i,x.join(' · '))+'</li>').join('')}</ol>${button('next',t(step+1===list.length?11:10),'primary')}${button('setup',t(14))}</article>`
 }else html+='<article>✓ '+t(11)+'<h2>'+list.at(-1)[1]+'</h2>'+t(13)+button('home',t(12),'primary')+'</article>'
 }
 main.innerHTML=html
 if(home){
 const input=$('input')
 input.value=q
 input.oninput=()=>{q=input.value;near=null;results()}
 results()
 }
 if($('#door'))$('#door').oninput=e=>{e.target.setCustomValidity('');door=e.target.value.replace(/[^0-9-]/g,'');e.target.value=door}
 window.scrollTo(0,0)
}
main.onclick=e=>{
 const a=e.target.closest('[data-act]')?.dataset.act
 if(!a)return
 if(a==='retry')return location.reload()
 if(a.length===1){theme=a;history.replaceState(null,'','#'+a)}
 else if(a==='language'){if(screen!=='language')previous=screen;screen=a}
 else if(a.startsWith('lang')){lang=+a.slice(4);localStorage.michiPreviewLang=lang;screen=previous}
 else if(a==='back')screen=screen==='language'?previous:({walk:'setup',setup:'station',done:'station'})[screen]||'home'
 else if(a==='all'||a.startsWith('city')){city=a.slice(4);q='';near=null;screen='home'}
 else if(a.startsWith('row')){station=rows[+a.slice(3)];door='';lift=false;screen='station'}
 else if(a.startsWith('point'))step=+a.slice(5)
 else if(a==='lift')lift=!lift
 else if(a==='start'){if(door&&!/^[1-8]-[1-3]$/.test(door)){ $('#door').setCustomValidity('1-1 … 8-3');$('#door').reportValidity();return }step=0;screen='walk'}
 else if(a==='next'){if(++step>=guide().length)screen='done'}
 else if(a==='gps'){
 if(!confirm(t(4)))return
 const fail=()=>alert(t(5))
 if(!navigator.geolocation)return fail()
 navigator.geolocation.getCurrentPosition(({coords:c})=>{
 if(screen!=='home')return
 city='Seoul Metro Area';q=''
 near=r=>Math.hypot(r.p[0]-c.latitude,(r.p[1]-c.longitude)*Math.cos(c.latitude*Math.PI/180))
 draw()
 },fail,{timeout:8000});return
 }else screen=a
 draw()
}
await Promise.all(countries.map(load))
rows.sort((a,b)=>countries.indexOf(a.country)-countries.indexOf(b.country))
draw()
