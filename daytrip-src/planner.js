import {sharedPlace} from './share'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import regions from './regions.json' with {type:'json'}
import atlas from './atlas.json' with {type:'json'}
const MONEY={'대한민국':'KRW','일본':'JPY','홍콩':'HKD','마카오':'MOP','대만':'TWD','중국':'CNY','태국':'THB','싱가포르':'SGD','말레이시아':'MYR','베트남':'VND','영국':'GBP','스위스':'CHF','체코':'CZK','헝가리':'HUF','튀르키예':'TRY','아랍에미리트':'AED','미국':'USD','호주':'AUD','이집트':'EGP','인도':'INR','캐나다':'CAD','러시아':'RUB','프랑스':'EUR','이탈리아':'EUR','스페인':'EUR','포르투갈':'EUR','오스트리아':'EUR','네덜란드':'EUR','독일':'EUR','그리스':'EUR'}
import {cities,distance,googleURL,coords} from './imports'
import './planner.css'

const native=window.DaytripNative, dialog=document.querySelector('#agenda'), $=s=>dialog.querySelector(s)
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
const two=n=>('0'+n).slice(-2),fmt=m=>two(Math.floor(m/60)%24)+':'+two(m%60)
const dateKey=d=>[d.getFullYear(),two(d.getMonth()+1),two(d.getDate())].join('-')
const defaults=[540,690,870,1050,1200]
const locales=['서울','東京都','香港','大阪市','京都市','福岡市']
const rain=[['국립중앙박물관','더현대 서울','별마당 도서관'],['도쿄 돔','도쿄 스카이트리','긴자 식스'],['홍콩 미술관','타이쿤','센트럴'],['가이유칸 수족관','구로몬 시장','우메다 스카이 빌딩'],['교토 철도박물관','니시키 시장','교토 타워'],['후쿠오카시 미술관','캐널시티 하카타','후쿠오카 타워']]
const money=['KRW','JPY','HKD','USD','EUR']
let data={saved:[],days:{},budget:{},expenses:[]},date=dateKey(new Date()),city=0,tab=0,day,map,layer,results,callback,filter='',query='',timer
try{data=JSON.parse(localStorage.daytrip2)||data}catch{}
const status=document.createElement('div');status.id='toast';dialog.append(status)
function notify(msg){clearTimeout(timer);status.textContent=msg;status.hidden=false;timer=setTimeout(()=>status.hidden=true,3500)}
function save(){try{localStorage.daytrip2=JSON.stringify(data)}catch{notify('이 브라우저에서 저장할 수 없습니다. 파일로 저장해 주세요.')}}
const planKey=()=>city+'/'+date
function load(){
 if(!Object.keys(data.days).some(k=>k.startsWith(city+'/')))data.days[planKey()]=regions[city].slice(0,5).map((p,i)=>({...p,time:defaults[i],stay:60}))
 day=data.days[planKey()]??=[];save()
}
const btn=(label,action,i='',cls='')=>'<button type="button" class="'+cls+'" data-action="'+action+'" data-i="'+i+'">'+label+'</button>'
const location=p=>p.lat!=null&&(p.district==='저장한 장소'||p.n>=220)?p.lat+','+p.lng:(locales[city]||cities[city])+' '+p.local
const maps=p=>'<a href="'+esc(googleURL(p.url)||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(location(p)))+'">Google 지도</a>'
const dir=p=>'<a href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(location(p))+'">길찾기</a>'
const isSaved=p=>data.saved.some(s=>s.city===city&&s.name===p.name)
function route(){
 const next=day.find(p=>!p.done)
 let html='<div class="tools">'+btn('＋ 장소 추가','explore','','solid')+btn('가까운 순','sort')+btn('비 오는 날','rain')+btn('일정 공유','share')+'</div>'
 if(!day.length)return html+'<p>아직 일정이 없습니다. 날짜를 바꾸거나 장소를 추가하세요.</p>'+btn('추천 일정 채우기','default')
 html+='<div class="next">'+(next?'다음 목적지 <b>'+esc(next.name)+'</b> '+dir(next):'오늘 일정을 모두 마쳤어요.')+'</div>'
 day.forEach((p,i)=>{
  let prev=day[i-1],km=distance(prev,p),travel=Math.ceil(km*4+10),gap=prev?p.time-prev.time-prev.stay:0
  if(prev)html+='<small class="gap '+(gap<0||gap<travel&&isFinite(km)?'warn':'')+'">'+(gap<0?'시간이 겹칩니다 · ':gap<travel&&isFinite(km)?'이동 시간 부족 · ':'')+(isFinite(km)?km.toFixed(1)+' km · 약 '+travel+'분 이동':'좌표 미확인')+' / 여유 '+gap+'분</small>'
  const spot=regions[city].findIndex(x=>x.name===p.name)
  html+='<div class="stop '+(p.done?'done':'')+'"><div class="flex"><input aria-label="방문 완료" type="checkbox" data-field="done" data-i="'+i+'" '+(p.done?'checked':'')+'><b>'+esc(p.name)+'</b>'+btn('↑','up',i)+btn('↓','down',i)+btn('삭제','remove',i)+'</div><div class="flex"><input aria-label="시작 시간" type="time" value="'+fmt(p.time)+'" data-field="time" data-i="'+i+'"><label>체류 <input type="number" min="5" max="720" value="'+p.stay+'" data-field="stay" data-i="'+i+'"> 분</label></div><div class="tools">'+dir(p)+btn('현지어 복사','copy',i)+(spot>=0?btn('3D 보기','show',i):maps(p))+'</div><details '+(p.ref||p.check?'open':'')+'><summary>예약 · 체크인</summary><div class="flex"><input placeholder="예약 번호 또는 메모" data-field="ref" data-i="'+i+'" value="'+esc(p.ref)+'"><input type="time" aria-label="체크인" data-field="check" data-i="'+i+'" value="'+esc(p.check)+'"></div></details></div>'
 })
 return html+'<p>직선거리와 시속 15km, 환승 여유 10분을 기준으로 한 예상치입니다. 실제 교통편은 길찾기에서 확인하세요.</p>'+btn('일정 파일 저장','file')
}
function explore(){
 const saved=tab===2
 const choices=[...new Set(regions[city].map(p=>p.district))].sort((a,b)=>a.localeCompare(b,'ko'))
 return (saved?'<p>Google 지도에서 장소를 열고 <b>공유 → Daytrip</b>을 선택하세요(안드로이드에 설치한 경우). 아이폰은 링크를 복사해 아래 ‘직접 추가’에 붙여 넣으세요. 좌표가 없는 곳은 ‘좌표 지정’으로 지도에 표시할 수 있어요.</p><div class="tools"><a href="https://www.google.com/maps">Google 지도 열기</a><button type="button" data-action="backup">전체 백업 저장</button><label class="upload">일정·백업 파일 열기<input id="upload" type="file" multiple accept=".json"></label></div><details><summary>직접 추가</summary><form id="manual"><input name="title" required placeholder="장소명"><input name="link" placeholder="Google 지도 링크 또는 위도,경도"><button>저장</button></form></details>':'')+
 '<div class="flex"><input id="search" placeholder="장소명 · 현지어 검색" value="'+esc(query)+'">'+(!saved?'<select id="district"><option value="">전 지역 '+choices.length+'</option>'+choices.map(x=>'<option '+(x===filter?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>':'')+'</div><div id="map"></div><div id="found"></div>'
}
function plot(){
 const saved=tab===2
 const places=data.saved.filter(s=>s.city===city)
 results=(saved?places:[...regions[city],...places.filter(p=>!regions[city].some(r=>r.name===p.name))]).filter(p=>(!filter||p.district===filter)&&[p.name,p.local,p.district].join(' ').toLowerCase().includes(query.toLowerCase()))
 if(!map){
  map=L.map($('#map'),{zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false,attributionControl:false}).setView([regions[city][0].lat,regions[city][0].lng],11)
  L.control.attribution({prefix:false}).addTo(map)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',maxZoom:19}).addTo(map)
  layer=L.layerGroup().addTo(map)
  map.on('click',e=>{
   if(!positioning){
    const {lat,lng}=e.latlng
    const node=document.createElement('div')
    node.textContent=lat.toFixed(5)+' · '+lng.toFixed(5)
    const open=document.createElement('button')
    open.textContent='Google 스트리트 뷰'
    open.onclick=()=>{dialog.close();callback({lat,lng})}
    node.append(open)
    L.popup().setLatLng(e.latlng).setContent(node).openOn(map)
    return
   }
   if(positioning){positioning.lat=e.latlng.lat;positioning.lng=e.latlng.lng
   for(const [key,stops] of Object.entries(data.days))if(key.startsWith(city+'/'))for(const stop of stops)if(stop.name===positioning.name){stop.lat=positioning.lat;stop.lng=positioning.lng}
   positioning=null;save();plot();notify('위치를 지정했습니다.')}})
 }
 layer.clearLayers()
 const points=[]
 const itinerary=day.filter(p=>p.lat!=null)
 if(itinerary.length>1)L.polyline(itinerary.map(p=>[p.lat,p.lng]),{color:'#e48213',dashArray:'4 6',weight:3}).addTo(layer)
 $('#found').innerHTML='<p>'+results.length+'곳 · 노란색은 찜한 장소입니다. 지도의 빈 곳을 누르면 Google 스트리트 뷰를 열 수 있어요.</p>'+results.map((p,i)=>{
  const on=isSaved(p),index=regions[city].findIndex(x=>x.name===p.name)
  if(p.lat!=null){
   const ll=[p.lat,p.lng];points.push(ll)
   const marker=L.circleMarker(ll,{color:'#241f1b',radius:on?9:6,fillOpacity:1,fillColor:on?'#ffbc18':'#fffdf5',weight:2}).addTo(layer)
   marker.bindPopup('<b>'+esc(p.name)+'</b>'+(index>=0?btn('3D 보기','preview',index):'')+btn('일정 추가','add',i),{autoPan:true})
  }
  return '<div class="result"><div class="flex">'+btn(on?'★':'☆','star',i,'star')+'<b>'+esc(p.name)+'</b>'+btn('＋ 일정','add',i,'solid')+'</div><small>'+esc(p.district)+' · '+esc(p.local)+'</small><div class="tools">'+(index>=0?btn('거리 확대','preview',index):p.lat!=null?btn('스트리트 뷰','walk',i):'')+maps(p)+(p.lat!=null?btn('지도 위치','locate',i):btn('좌표 지정','position',i))+btn('복사','copyPlace',i)+(p.unresolved?btn('이름','rename',i):'')+'</div></div>'
 }).join('')
 map.invalidateSize()
 if(points.length)map.fitBounds(points,{padding:[20,20],maxZoom:15,animate:false})
}
let positioning
function costs(){
 const currencies=[MONEY[atlas[city].country]||'USD',...money].filter((x,i,a)=>a.indexOf(x)===i)
 return '<p>선택한 도시의 전체 여행 예산입니다. 서로 다른 통화는 합산하지 않습니다.</p>'+currencies.map((c,i)=>{
  const total=data.expenses.filter(e=>e.city===city&&e.currency===c).reduce((a,e)=>a+e.amount,0),budget=data.budget[city+c]||0
  return '<div class="flex"><b>'+c+'</b><input aria-label="'+c+' 예산" type="number" min="0" placeholder="예산" data-budget="'+c+'" value="'+(budget||'')+'"><span class="'+(budget&&total>budget?'warn':'')+'">'+(budget?'잔액 '+(budget-total).toLocaleString():'지출 '+total.toLocaleString())+'</span></div>'
 }).join('')+'<h3>지출 추가</h3><form id="cost"><input name="what" placeholder="항목" required><div class="flex"><select name="currency">'+currencies.map(c=>'<option>'+c+'</option>').join('')+'</select><input name="amount" type="number" required min=".01" step=".01" placeholder="금액"><button class="solid">등록</button></div></form>'+data.expenses.map((e,i)=>e.city===city?'<div class="flex"><small>'+e.date.slice(5)+'</small><b>'+esc(e.what)+'</b>'+e.amount.toLocaleString()+' '+e.currency+btn('삭제','expense',i)+'</div>':'').join('')
}
function render(){
 const scroll=$('section').scrollTop
 map?.remove();map=null;positioning=null
 $('.bar h2').textContent=cities[city]+' 여행'
 $('section').innerHTML='<div class="date">'+btn('−','yesterday')+'<input type="date" id="date" value="'+date+'">'+btn('＋','tomorrow')+'<select id="days" aria-label="일정 날짜"><option value="">일정일</option>'+Object.keys(data.days).filter(k=>k.startsWith(city+'/')&&data.days[k].length).sort().map(k=>'<option>'+k.split('/')[1]+'</option>').join('')+'</select></div><div id="tabs">'+['내 일정','지역 지도','찜 · 가져오기','경비'].map((t,i)=>btn(t,'tab',i,i===tab?'sel':'')).join('')+'</div>'+(tab===0?route():tab===3?costs():explore())
 if(tab===1||tab===2)plot()
 $('section').scrollTop=scroll
}
function switchTab(i){tab=i;filter=query='';$('section').scrollTop=0;render()}
export function openPlanner(n,select,start=0){city=n;callback=select;load();dialog.showModal();switchTab(start)}
function add(p){
 if(day.some(x=>x.name===p.name)){notify('이미 오늘 일정에 있습니다.');return}
 let last=day.at(-1)
 day.push({...p,time:last?Math.min(1439,last.time+last.stay+45):540,stay:60});notify(date+' · '+p.name+' 추가')
}
function exportDay(file){
 const title=cities[city]+' · '+date
 const list=day.map(({name,local,lat,lng,time,stay,url,district})=>({name,local,lat,lng,time,stay,url,district}))
 const text=title+'\n'+list.map(p=>fmt(p.time)+' '+p.name+' ('+p.local+')').join('\n')
 const json=JSON.stringify({daytrip:1,city,date,places:list})
 if(!file&&native)return native.share(text)
 const blob=new File([json],'Daytrip-'+date+'.json',{type:'application/json'})
 if(!file&&navigator.canShare?.({files:[blob]}))return navigator.share({title,text,files:[blob]}).catch(()=>{})
 if(native)return native.save(json)
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=blob.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
// 모든 도시의 일정, 찜, 예산, 지출을 한 파일로 저장한다. 기기를 바꾸거나 브라우저 자료를 지울 때 쓴다
function backup(){
 const text=JSON.stringify({daytrip:2,data}),blob=new File([text],'Daytrip-backup-'+dateKey(new Date())+'.json',{type:'application/json'})
 if(native)return native.save(text)
 if(/iPhone|iPad/.test(navigator.userAgent)&&navigator.canShare?.({files:[blob]}))return navigator.share({files:[blob]}).catch(()=>{})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=blob.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function restore(from){
 const plain=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>/^\w{1,24}$/.test(k)&&(typeof v==='number'&&Number.isFinite(v)||typeof v==='boolean'||typeof v==='string'&&v.length<2000)))
 const spot=o=>{const v=plain(o);return {...v,name:String(v.name),local:String(v.local||v.name),district:String(v.district||''),...coords(v.lat+','+v.lng),...('url' in v?{url:googleURL(v.url)}:{})}},list=a=>(Array.isArray(a)?a:[]).filter(o=>o&&typeof o.name==='string').map(spot)
 let count=0
 for(const s of list(from.saved))if(regions[s.city]&&!data.saved.some(q=>q.name===s.name)){data.saved.push(s);count++}
 for(const [k,v] of Object.entries(from.days||{}))if(/^\d+\/\d{4}-\d\d-\d\d$/.test(k)&&regions[parseInt(k)]){const l=list(v).map(s=>({...s,time:Math.max(0,Math.min(1439,+s.time||0)),stay:Math.min(720,Math.max(5,+s.stay||60))}));if(l.length){data.days[k]=l;count+=l.length}}
 for(const e of Array.isArray(from.expenses)?from.expenses:[]){const v=plain(e);if(Number.isFinite(v.amount)&&!data.expenses.some(q=>JSON.stringify(q)===JSON.stringify(v)))data.expenses.push(v)}
 data.budget={...plain(from.budget),...data.budget}
 load();return count
}
function copy(p){
 if(native)native.copy(p.local)
 else if(navigator.clipboard)navigator.clipboard.writeText(p.local).catch(()=>window.prompt('복사할 장소명',p.local))
 else window.prompt('복사할 장소명',p.local)
 notify(p.local+' · 복사')
}
dialog.onclick=e=>{
 const b=e.target.closest('button')
 if(e.target===dialog||b?.classList.contains('close'))return dialog.close()
 if(!b?.dataset.action)return
 const i=+b.dataset.i,a=b.dataset.action,p=results?.[i]
 if(a==='tab')return switchTab(i)
 if(a==='explore')return switchTab(1)
 if(a==='backup')return backup()
 if(a==='share'||a==='file')return exportDay(a==='file')
 if(a==='show'){dialog.close();callback(regions[city].findIndex(s=>s.name===day[i].name),day[i].time);return}
 if(a==='walk'){dialog.close();callback(p);return}
 if(a==='preview'){dialog.close();callback(i);return}
 if(a==='copy'||a==='copyPlace')return copy(a==='copy'?day[i]:p)
 if(a==='yesterday'||a==='tomorrow'){const d=new Date(date+'T12:00');d.setDate(d.getDate()+(a==='yesterday'?-1:1));date=dateKey(d);load()}
 if(a==='remove')day.splice(i,1)
 if(a==='expense')data.expenses.splice(i,1)
 if(a==='add'){add(p);save();map?.closePopup();return}
 if(a==='rename'){
  const name=window.prompt('저장할 장소명',p.name)?.trim()
  if(name){
   const before=p.name
   p.name=name.slice(0,130);p.local=p.name;p.unresolved=false
   for(const list of Object.values(data.days))for(const stop of list)if(stop.name===before&&stop.source===p.source){stop.name=p.name;stop.local=p.local}
   save();plot()
  }
  return
 }
 if(a==='locate'||a==='position'){
  $('#map').scrollIntoView({block:'center'})
  if(a==='locate')map.setView([p.lat,p.lng],16,{animate:false})
  else{positioning=p;notify('지도에서 실제 위치를 눌러 주세요.')}
  return
 }
 if(a==='star'){
  if(isSaved(p))data.saved=data.saved.filter(s=>s.city!==city||s.name!==p.name)
  else data.saved.push({...p,city})
  save();plot();return
 }
 if(a==='up'||a==='down'){
  let j=i+(a==='up'?-1:1)
  if(!day[j])return
  ;[day[i].time,day[j].time]=[day[j].time,day[i].time];[day[i],day[j]]=[day[j],day[i]]
 }
 if(a==='sort'&&day.length){
  const slots=day.map(p=>p.time).sort((a,b)=>a-b),left=day.slice(1),order=[day[0]]
  while(left.length){const last=order.at(-1);left.sort((a,b)=>distance(last,a)-distance(last,b));order.push(left.shift())}
  day.splice(0,day.length,...order);day.forEach((p,i)=>p.time=slots[i]);notify('첫 장소를 기준으로 가까운 순서입니다. 예약 시각도 확인하세요.')
 }
 if(a==='rain'||a==='default'){
  const list=a==='default'?regions[city].slice(0,5):(rain[city]||regions[city].filter(p=>/박물관|미술관|갤러|시장|몰$|파라곤|아이콘|백화점|성당|오페라|극장|역$|수족관|센터/.test(p.name)).slice(0,3).map(p=>p.name)).map(n=>regions[city].find(p=>p.name===n||p.local===n)).filter(Boolean)
  if(a==='rain'&&day.length){
   const d=new Date(date+'T12:00')
   do{d.setDate(d.getDate()+1);date=dateKey(d)}while(data.days[planKey()]?.length)
   load();notify('기존 일정은 그대로 두고 다음 빈 날짜에 실내 코스를 넣었습니다.')
  }
  list.forEach((p,j)=>day.push({...p,time:defaults[j],stay:75}))
 }
 save();render()
}
dialog.oninput=e=>{if(e.target.id==='search'){query=e.target.value;plot()}}
dialog.onchange=async e=>{
 const el=e.target,{i,field,budget}=el.dataset
 if(!field&&!budget&&!['upload','date','days','district'].includes(el.id))return
 if(el.id==='district'){filter=el.value;plot();return}
 if(el.id==='date'||el.id==='days'){if(el.value)date=el.value;load()}
 if(field){
  const p=day[i]
  if(field==='time'&&el.value){const [h,m]=el.value.split(':').map(Number);p.time=h*60+m;day.sort((a,b)=>a.time-b.time)}
  else if(field==='stay')p.stay=Math.max(5,Math.min(720,+el.value))
  else if(field==='done')p.done=el.checked
  else if(field!=='time'){p[field]=el.value;save();return}
 }
 if(budget){
  data.budget[city+budget]=Math.max(0,+el.value);save()
  const summary=document.createElement('div');summary.innerHTML=costs()
  el.nextElementSibling.replaceWith(summary.querySelector('[data-budget="'+budget+'"]').nextElementSibling)
  return
 }
 if(el.id==='upload'){
  let count=0,errors=0
  for(const file of el.files)try{
   if(/\.json$/i.test(file.name)&&file.size<2000000){
    const doc=JSON.parse(await file.text())
    if(doc.daytrip===2&&doc.data){if(confirm('백업을 불러옵니다. 날짜가 겹치는 일정은 백업 내용으로 바뀝니다.'))count+=restore(doc.data);continue}
    if(doc.daytrip===1&&regions[doc.city]&&Number.isInteger(doc.city)&&/^\d{4}-\d\d-\d\d$/.test(doc.date)&&Array.isArray(doc.places)){
     if(city!==doc.city){notify(cities[doc.city]+'로 전환하고 다시 불러오세요.');return}
     date=doc.date;load()
     for(const p of doc.places)if(typeof p.name==='string'&&!day.some(s=>s.name===p.name)){
      day.push({name:p.name,local:String(p.local||p.name),...coords(p.lat+','+p.lng),url:googleURL(p.url),time:Math.max(0,Math.min(1439,+p.time||0)),stay:Math.min(720,Math.max(5,+p.stay||60)),district:String(p.district||'')});count++
     }
     day.sort((a,b)=>a.time-b.time);tab=0;continue
    }
   }
   errors++
  }catch{errors++}
  notify('새 장소 '+count+'곳 · '+(errors?errors+'개 파일 오류':'일정을 확인하세요.'))
 }
 save();render()
}
dialog.onsubmit=e=>{
 e.preventDefault()
 const f=Object.fromEntries(new FormData(e.target))
 if(e.target.id==='manual'){
  const name=f.title.trim()
  if(!name||isSaved({name}))return notify('새 장소명을 입력하세요.')
  data.saved.push({name,local:name,city,district:'저장한 장소',url:googleURL(f.link),...coords(f.link)})
 }else data.expenses.push({...f,amount:+f.amount,date,city})
 save();render()
}

export function receiveShared(text,url,active,show){
 const p=sharedPlace(text,url,active)
 if(!p)return
 const old=data.saved.find(s=>s.source===p.source||s.url===p.url||(s.city===p.city&&s.name===p.name&&!p.unresolved))
 if(!old&&p.unresolved)p.name+=' '+(data.saved.length+1)
 if(!old)data.saved.unshift(p)
 if(dialog.open)dialog.close()
 show(old?.city??p.city);save()
 notify(old?'이미 저장된 장소입니다.':p.name+' · '+cities[p.city]+'에 저장했습니다.')
}
