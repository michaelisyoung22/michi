import {sign} from './signs.mjs'
import {index,search,seoul,route,exitNumber} from './engine.mjs'
import {languages,words} from './words.mjs'
const main=document.querySelector('main'),$=q=>main.querySelector(q)
function read(key){
 try{return localStorage.getItem(key)}catch{return null}
}
const language=read('michiPreviewLang')
let lang=Number(language)||0,screen=language?'home':'language',previous='home'
const savedKey='michiAsia.routes.v1'
let saved=[]
try{saved=JSON.parse(read(savedKey)||'[]').filter(x=>typeof x==='string')}catch{}
const key=(r,lift)=>[r.country,r.city,r.operator,r.id||r.code,r.en,lift?'lift':'default'].join('|')
const describe=raw=>{
 const label=sign(raw,lang)
 return label===raw?raw:label+'<small class="original">'+raw+'</small>'
}
function changeSaved(){
 const id=key(station,lift)
 const updated=saved.includes(id)?saved.filter(k=>k!==id):[id,...saved]
 try{localStorage.setItem(savedKey,JSON.stringify(updated));saved=updated}
 catch{alert(t(39))}
}
function library(){
 const choices=[]
 for(const r of rows){
  for(const byLift of r.id==='0150'?[false,true]:[false]){
   if(!saved.includes(key(r,byLift)))continue
   const end=r.id==='0150'?t(byLift?25:22):sign(r.steps.at(-1),lang)
   choices.push(button('saved'+rows.indexOf(r)+(byLift?'L':'D'),
    `<span>${name(r)}<small>${r.code||'X106'} · ${end}</small></span> ›`,'row'))
  }
 }
 return '<h1>'+t(38)+'</h1>'+(choices.join('')||t(45))
}
let selectedExit='',city='',q='',station,step=0,door='',lift=false,theme=location.hash.slice(1),near=null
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
 if(!q.trim()&&!city&&!near)return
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
 <header>${!home?`<button class="back" data-act="back" aria-label="${t(28)}">‹</button>`:''}${button('home',logo,'brand')}<button data-act="language" aria-label="${t(31)}">${icon('globe')}${['EN','KO','JA','简','繁'][lang]}</button></header>`
 if(home||screen==='language'){
 html+=`<section class="hero"><div class="art"></div><div class="copy"><strong>ASIA &nbsp; / &nbsp; TRANSIT</strong><h1>${t(home?0:31)}</h1></div>${theme==='C'?'<img src="../shiba0.webp" alt="">':''}</section>`
 if(home)html+=`<section class="panel"><div class="tools">${button('cities',(city||t(2))+' ⌄')}${button('gps',t(3))}</div><label>${icon('search')}<input type="search" aria-label="${t(1)}" placeholder="${t(1)}"></label>${failed.length?button('retry',failed.join(', ')+' '+t(32)):''}<div id="results" aria-live="polite"></div>${saved.length?button("library","★ "+t(38),"savedLink"):""}</section>`
 else html+='<section class="panel">'+languages.map((s,i)=>button('lang'+i,s+' <span>→</span>','row')).join('')+'</section>'
 }else if(screen==='library')html+=library()
 else if(screen==='cities'){
 html+='<h1>'+t(19)+'</h1>'+button('all',t(2),'row')+[...new Set(rows.map(r=>r.city))].map(c=>button('city'+c,rows.find(r=>r.city===c).country+' · '+c+' <span>→</span>','row')).join('')
 }else{
 const list=guide(),kr=r.country==='KR',isSeoul=r.id==='0150'
 const save=button('save',saved.includes(key(r,lift))?'★ '+t(37):'☆ '+t(36),'save')
 const point=i=>describe(list[i][1])
 const timeline=()=>'<ol>'+list.map(([floor],i)=>
  `<li class="${step===i?'active':''}">${button('point'+i,`<span><small>${i+1} / ${list.length} · ${floor}</small>${point(i)}</span>` )}</li>`).join('')+'</ol>'
 if(['walk','lost','outside'].includes(screen))html+=`<div class="location"><b>${name(r)} · ${r.code||'X106'}</b><small>${t(13)}</small></div>`
 else html+=`<small>${r.country} / ${r.city} · ${r.operator||''} ${r.code||''}</small><h1>${name(r)}</h1><p>${name(r)===r.local?r.en:r.local} · ${r.line}</p>`
 if(screen==='station'){
 if(kr){
 const exits=r.aliases.filter(x=>/^Exit [0-9-]+$/.test(x)).map(x=>x.slice(5))
 if(exits.length)html+=`<details class="exits" ${selectedExit?'open':''}><summary>${t(47)} · ${exits.length}</summary><div>${exits.map(n=>button('exit'+n,n,selectedExit===n?'on':'')).join('')}</div></details>`
 }
 const plans=r.maps?.length?r.maps.map(([line,file])=>`<a class="map" href="../maps/${file}"><img src="../maps/${file}" alt="${t(6)} ${line}">${t(6)} · ${line} ↗</a>`).join(''):''
 if(list.length)html+=`<article><b>${isSeoul?t(7)+' · GTX-A → '+t(21):r.steps?.length?t(29):t(7)}</b><p>${list.map(x=>sign(x[1],lang)).join(' → ')}</p>${button('setup',t(30),'primary')}</article>`
 else if(!kr)html+='<p>'+t(18)+'</p>'
 if(r.rail_steps)html+=`<article>${t(7)}<p>${r.rail_steps.map(x=>sign(x,lang)).join(' → ')}</p><a href="${r.rail_source}">${t(16)} ↗</a></article>`
 if(kr)html+=`<a class="primary" href="../?station=${r.id}${selectedExit?'&amp;exit='+selectedExit:''}">${t(15)} ${selectedExit} ↗</a>`
 html+=plans
 html+=`<a href="${r.source_url}">${t(16)} ↗</a>`
 }else if(screen==='setup'){
 html+=`<article>${t(13)}<h2>${isSeoul?'X106 · GTX-A · B3':point(0)}</h2>`
 if(isSeoul)html+=`<label>${t(8)}<input id="door" maxlength="3" placeholder="4-2" value="${door}"></label><small>${t(20)}</small>${button('lift',(lift?'✓ ':'')+t(25),'row')}`
 html+=`<p>${t(27)}</p>${button('start',t(9),'primary')}${save}</article>`
 }else if(screen==='walk'){
 const last=step+1===list.length
 html+=`<section class="directions">
 <progress max="${list.length}" value="${step+1}" aria-label="${t(42)}"></progress>
 <article aria-live="polite"><strong>${step+1} / ${list.length} · ${list[step][0]}</strong>
 <h2>${point(step)}</h2>${door?'<small>'+t(8)+' · '+door+'</small>':''}</article>
 ${last?'':'<section class="upcoming"><small>'+t(43)+' · '+list[step+1][0]+'</small>'+point(step+1)+'</section>'}
 <details><summary>${t(42)}</summary>${timeline()}</details>
 <div class="controls">${button('lost',t(14))}${save}</div>
 <footer>${button('next',t(last?11:10),'primary')}</footer></section>`
 }else if(screen==='lost'){
 html+=`<h2>${t(33)}</h2><p>${t(34)}</p>${button('outside',t(40),'row')}${timeline()}${button('setup',t(35),'primary')}`
 }else if(screen==='outside'){
 html+=`<article><h2>${t(41)}</h2><a href="${r.source_url}">${t(16)} ↗</a></article>${button('station',t(35),'row')}${button('reset',t(46),'primary')}`
 }else html+='<article>✓ '+t(44)+'<h2>'+point(list.length-1)+'</h2>'+t(13)+button('home',t(12),'primary')+'</article>'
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
 else if(a.startsWith('lang')){lang=+a.slice(4);try{localStorage.michiPreviewLang=lang}catch{};screen=previous}
 else if(a==='back')screen=screen==='language'?previous:({outside:'lost',lost:'walk',walk:'setup',setup:'station',done:'station'})[screen]||'home'
 else if(a==='all'||a.startsWith('city')){city=a.slice(4);q='';near=null;screen='home'}
 else if(a.startsWith('row')){station=rows[+a.slice(3)]
 const requested=exitNumber(q)
 selectedExit=station.aliases.includes('Exit '+requested)?requested:''
 door='';lift=false;screen='station'}
 else if(a.startsWith('exit')){
 selectedExit=a.slice(4)
 for(const el of main.querySelectorAll('.exits button'))el.classList.toggle('on',el===e.target)
 const link=$('a.primary')
 link.href='../?station='+station.id+'&exit='+selectedExit
 link.textContent=t(15)+' '+selectedExit+' ↗'
 return
 }
 else if(a.startsWith('point')){step=+a.slice(5);screen='walk'}
 else if(a==='save')changeSaved()
 else if(a.startsWith('saved')){selectedExit='';station=rows[+a.slice(5,-1)];lift=a.endsWith('L');door='';screen='setup'}
 else if(a==='reset'){city='';q='';near=null;screen='home'}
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
