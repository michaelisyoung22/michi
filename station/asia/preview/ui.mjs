import {picker,preferredLanguage,regionName,changeName} from './country.mjs'
import {layout} from "./hk-lifts.mjs"
import {stopPlan,approaches,stopNote,stopName} from './lift.mjs'
let liftOnly=false
import {complex,routeLabel,platformGroups} from './options.mjs'
import {district,mountArea} from './district.mjs'
import {alignment} from './align.mjs'
let releaseArea
import {attachRail} from './directions.mjs'
import {rings,speak,purpose,cue,cueBadge,hasScene} from './assist.mjs'
import {demo} from './fare.mjs'
import {pedometer} from './steps.mjs'
let stopCounting,voice=!!MichiAccess.auto?.()
document.addEventListener('michiNarration',e=>{
 voice=e.detail
 const b=document.querySelector('[data-act="speak"]')
 if(b){
  b.setAttribute('aria-pressed',voice)
  b.textContent=t(74)+(voice?' ●':' ○')
  document.querySelector('.directions article[aria-live]')?.setAttribute('aria-live',voice?'off':'polite')
 }
})
import {alternateStarts,signCandidates,nearby,readPhoto,rotation} from './scan.mjs'
import {live} from './live.mjs'
let stopRotation
let destination=-1,model=false,stopModel
const canModel=r=>liftOnly||hasScene(r,destination)
function selected(r){
 const path=r.routes?.[destination]||r
 return liftOnly?stopPlan(r,destination):path
}
function setKoreanLocale(){
 try{localStorage.setItem('michi-asia-language',JSON.stringify(['en','ko','ja','zh','zh-Hant'][lang]))}catch{}
}
import {sign} from './signs.mjs'
import {index,search,seoul,walkingGraph,checkpoints,exitNumber} from './engine.mjs'
import {languages,words} from './words.mjs'
const main=document.querySelector('main'),$=q=>main.querySelector(q)
function read(key){
 try{return localStorage.getItem(key)}catch{return null}
}
let language=read('michiPreviewLang')
if(language===null){
 try{
  const id=['en','ko','ja','zh','zh-Hant'].indexOf(JSON.parse(read('michi-asia-language')||read('michi-station-language')))
  if(id>=0)language=String(id)
 }catch{}
}
const entryCode=new URLSearchParams(location.search).get('country')
let region=['JP','HK','all'].includes(entryCode)?entryCode:''
let lang=preferredLanguage(language),screen=region?'home':'country',previous=screen
const remember=()=>{try{localStorage.michiPreviewLang=String(lang)}catch{};setKoreanLocale()}
function chooseRegion(code){
 if(!['KR','JP','HK','all'].includes(code))return
 remember()
 if(code==='KR'){
  location.assign('../?korea=1&ui='+lang)
  return
 }
 const url=new URL(location.href)
 url.searchParams.set('country',code)
 history.pushState(null,'',url)
 region=code
 screen='home';city='';q='';near=null
 draw()
 prepare(code)
}
addEventListener('popstate',()=>{
 if((new URLSearchParams(location.search).get('country')||'')!==region)location.reload()
})
const savedKey='michiAsia.routes.v1'
let saved=[]
try{saved=JSON.parse(read(savedKey)||'[]').filter(x=>typeof x==='string')}catch{}
if(saved.some(x=>x.startsWith('SG|'))){saved=saved.filter(x=>!x.startsWith('SG|'));try{localStorage.setItem(savedKey,JSON.stringify(saved))}catch{}}
const liftHint=(p,l)=>p.via?' · '+['Toward ','방면 표지 · ','方面表示 · ','方向 · ','方向 · '][l]+sign(p.via,l):''
const stopId=p=>JSON.stringify([p.steps,p.via])
const key=(r,lift,d=destination,stop=liftOnly)=>[r.country,r.city,r.operator,r.id||r.code,r.en,stop?'approach:'+stopId(stopPlan(r,d)):lift?'lift':d<0?'default':r.routes[d].steps.join('>')].join('|')
const describe=raw=>{
 const label=sign(raw,lang)
 return label===raw?raw:raw+'<small class="original">'+label+'</small>'
}
// Preserve saved Hakata plans after replacing the generic second lift label.
saved=saved.map(id=>id.endsWith('|空港線 ホーム B3F>エレベーター>中央改札口 B2F>エレベーター>JRコンコース 1F')?
 id.replace('B2F>エレベーター>JR','B2F>エレベーターで 1F JR総合案内所付近へ>JR'):id)
function changeSaved(){
 const id=key(station,lift)
 const updated=saved.includes(id)?saved.filter(k=>k!==id):[id,...saved]
 try{localStorage.setItem(savedKey,JSON.stringify(updated));saved=updated}
 catch{alert(t(39))}
}
function library(){
 const choices=[]
 for(const r of rows){
  if(region!=='all'&&region!==r.country)continue
  for(const {d,plan} of approaches(r)){
   if(saved.includes(key(r,false,d,true)))
    choices.push(button('saved'+rows.indexOf(r)+':'+d+'P',name(r)+' · '+plan.steps.map(x=>sign(x,lang)).join(' → ')+liftHint(plan,lang),'row'))
  }
  for(const d of [-1,...(r.routes||[]).keys()])for(const byLift of r.id==='0150'?[false,true]:[false]){
   if(!saved.includes(key(r,byLift,d,false)))continue
   const end=r.id==='0150'?t(byLift?25:22):complex(r)?routeLabel(r.routes?.[d]||r,lang):sign((r.routes?.[d]||r).steps.at(-1),lang)
   choices.push(button('saved'+rows.indexOf(r)+':'+d+(byLift?'L':'D'),
    `<span>${name(r)}<small>${r.code||r.operator||(r.id==='0150'?'X106':'')} · ${end}</small></span> ${rings(r)} ›`,'row'))
  }
 }
 return '<h1>'+t(38)+'</h1>'+(choices.join('')||t(45))
}
let selectedExit='',city='',q='',station,step=0,door='',lift=false,theme=location.hash.slice(1),near=null
if(!['A','B','C'].includes(theme))theme='A'
const t=n=>words[n][lang],name=r=>lang===1?r.ko:lang===0?r.en:r.local
const icon=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">'+ICONS[k]+'</svg>'
const button=(a,s,c='')=>`<button class="${c}" data-act="${a}">${s}</button>`
const logo='<img src="../michi.svg" alt="" width="34">Michi'
const countries=['KR','JP','HK'],rows=[],failed=[]
async function load(country){
 try{
 const res=await fetch(country.toLowerCase()+'.json')
 const batch=await res.json()
 rows.push(...batch.map(r=>index({...r,country})))
 }catch{failed.push(country)}
}
function results(){
 let found=search(region==='all'?rows:rows.filter(r=>r.country===region),q,city)
 if(near)found=found.filter(r=>near(r)<=3000+near.error).sort((a,b)=>near(a)-near(b))
 const out=$('#results')
 out.innerHTML=''
 if(!q.trim()&&!city&&!near)return
 if(near){
  const msg=document.createElement('p')
  msg.setAttribute('role','status')
  msg.textContent='GPS ± '+near.error+' m · '+[
   'Approximate station distances. Check the platform signs.',
   '역까지의 직선거리예요. 승강장은 현장 표지로 확인하세요.',
   '駅までの直線距離です。ホームは案内表示で確認してください。',
   '到车站的直线距离。请核对站台标志。','到車站的直線距離。請核對月台標誌。'][lang]
  out.append(msg)
 }
 if(!found.length)out.append(document.createTextNode(t(17)))
 let i=0
 function more(){
 for(const r of found.slice(i,i+25)){
 const label=name(r)
 out.insertAdjacentHTML('beforeend',button('row'+rows.indexOf(r),
 `<span><b>${label}</b> ${label===r.local?r.en:r.local}<small>${[near?'≈ '+near(r)+' m':null,r.country,r.city,r.operator,r.line].filter(Boolean).join(' · ')}</small></span> ${rings(r)} ›`,'row'))
 out.lastElementChild.dataset.hfDetail=lang===2?({"JR East":"JR東日本","Tokyo Metro":"東京メトロ","Osaka Metro":"大阪メトロ"}[r.operator]||r.operator||r.code||""):(r.operator||r.code||"")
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
function guide(start=0){
 if(station.id==='0150')return seoul(lift).map(e=>[e.floor,t(e.from==='hall'?26:({lift:25,escalator:22,gate:24,platform:21,underground:23})[e.type])])
 const path=liftOnly?checkpoints(walkingGraph(selected(station)),-1,start):checkpoints(walkingGraph(station),destination,start)
 return path.map((s,i)=>[selected(station).floors?.[i+start]||station.code||station.operator,s])
}
function caution(r){
 if(liftOnly)return stopNote[lang]
 if(selected(r).transfer_to)return [
 'Ends at the transfer signs. Exit numbers mark directions. Check fares before leaving the gate.',
 '환승 표지까지 안내해요. 출구 번호는 방향을 찾는 기준이에요. 개찰구를 나가기 전에 운임을 확인하세요.',
 '乗り換え案内表示までです。出口番号は方向の目印です。改札を出る前に運賃をご確認ください。',
 '仅引导至换乘标志。出口编号仅指方向。出闸前请确认票价。',
 '只引導至轉乘指示牌。出口編號僅指方向。出閘前請確認車費。'][lang]
 if(selected(r).destination_operator)return ['Check the JR ticket and departure board before entering. Lift operation and step-free access are unverified.','입장 전에 JR 승차권과 출발 전광판을 확인하세요. 승강기 운행과 무장애 연결은 미확인입니다.','入場前にJRの乗車券と発車案内をご確認ください。エレベーターの稼働と段差のない経路は未確認です。','进站前请核对JR车票和发车信息。电梯运行和无障碍通行情况尚未确认。','入閘前請核對JR車票和發車資訊。升降機運作及無障礙通行情況尚未確認。'][lang]
 const text=selected(r).limitations||''
 const specific=['Inside the paid','Walk starts','Walking estimate','Separate rail','JR East mobility','Airport Line only']
 const i=specific.findIndex(k=>text.startsWith(k))
 return t(i<0?62:63+i)
}
function scanUI(){
 const local=screen==='lost'?({JP:'jpn',HK:'chi_tra',KR:'kor'})[station?.country]:'eng'
 const label=['Sign language','표지판 언어','標識の言語','标志语言','標誌語言'][lang]
 const options=Object.entries({eng:'ABC · M08',kor:'한국어',jpn:'日本語',chi_tra:'繁體中文',chi_sim:'简体中文'}).map(([key,name])=>`<option value="${key}" ${key===local?'selected':''}>${name}</option>`).join('')
 return `<section class="scan"><label class="signLanguage">${label}<select id="signLanguage">${options}</select></label><label class="photo">${t(50)}<input type="file" accept="image/*" capture="environment"></label>
 <label><input id="sign" aria-label="${t(51)}" placeholder="${t(51)}"></label>
 <small role="status">${t(52)}</small><div id="matches"></div></section>`
}
function bindScan(){
 const field=$('#sign'),file=$('.photo input'),status=$('.scan small')
 field.oninput=()=>{
  if(screen==='scan'){
   q=field.value.trim();city='';near=null
   status.textContent=t(52)
   results()
   return
  }
  const entries=guide()
  const matches=signCandidates(field.value,entries.map(([floor,raw])=>[station.id?floor:'',raw,sign(raw,lang)]))
  const isStation=[station.local,station.en,station.code,station.ko].filter(Boolean).some(x=>field.value.trim().toUpperCase()===x.toUpperCase())
  if(isStation){
   status.textContent=name(station)+' · '+t(52)
   $('#matches').textContent=t(33)
   return
  }
  const other=liftOnly?[]:alternateStarts(station,destination,field.value,s=>sign(s,lang))
  status.textContent=other.length?['Confirm your new platform. Destination unchanged.','내린 승강장을 다시 확인하세요. 목적지는 유지됩니다.','降りたホームを確認してください。目的地は変わりません。','请确认下车站台，目的地不变。','請確認下車月台，目的地不變。'][lang]:matches.length||!field.value?t(52):t(61)
  $('#matches').innerHTML=matches.map(i=>button('point'+i,(i+1)+' · '+describe(entries[i][1]),'row')).join('')+other.map(d=>{
   const p=station.routes[d]
   return button('reroute'+d,sign(p.steps[0],lang)+' → '+sign(p.steps.at(-1),lang),'row')
  }).join('')
 }
 file.onchange=async()=>{
  if(!file.files.length)return
  file.disabled=true;field.disabled=true
  status.textContent=t(53)
  try{
   const script=$('#signLanguage')
   script.disabled=true
   let value
   try{ value=await readPhoto(file.files[0],script.value) }
   finally{ script.disabled=false }
   if(!field.isConnected)return
   field.value=value
   if(value)field.oninput()
   else status.textContent=t(54)
  }catch{status.textContent=t(54)}
  finally{file.value='';file.disabled=false;field.disabled=false}
 }
}
function sayStep(){
 MichiAccess.cancelPending?.()
 const [place,raw]=guide()[step]||[]
 if(!raw)return
 const c=station.country==='KR'?null:cue(station,selected(station),step,lang)
 const plan=selected(station),last=step===guide().length-1
 const label=sign(raw,lang)
 const [from,to]=c?.floor?.split(' → ')||[]
 const ride=c?.kind==='lift'&&!!to&&!liftOnly
 const general=ride&&/^エレベーターで B?\d+F へ$/.test(raw)
 const spoken=c?[!ride&&c.floor&&!label.includes(c.floor)&&c.floor,!general&&label].filter(Boolean).join('. '):place+' · '+label
 const message=MichiAccess.instruction(lang,{index:step,total:guide().length,
  title:step===0?name(station):'',lift:ride,from,to,body:spoken,uncertain:!liftOnly&&last,
  stop:liftOnly&&last?liftHint(plan,lang)+' '+stopNote[lang]:''})
 speak(message,lang,()=>{if($('#voiceStatus'))$('#voiceStatus').textContent=t(76)})
}
let intentForStation=''
function showChoices(intent){
 intentForStation=intent
 for(const picker of main.querySelectorAll('.railPicker,.stationInfo'))picker.open=false
 const r=station
 // Never leave another destination's start controls under a filtered result.
 $('#unfiltered').hidden=true
 const choices=[...(r.steps?.length?[-1]:[]),...(r.routes||[]).keys()]
 const matches=[]
 const byTarget=new Map(), operators=new Map(),groups=new Map()
 if(intent==='lifts'){
  if(r.country==='HK'&&r.code){
   const note=r.code==='DIS'?['Exit A · Lift replacement marked on layout. Stay outside barriers and ask staff.','A 출구 · 도면에 승강기 교체 공사가 표시돼요. 차단선 밖에서 직원에게 문의하세요.','出口A・図面に交換工事の記載あり。柵の外で駅員に確認。','A出口 · 图示电梯更换。请在围栏外询问工作人员。','A出口 · 圖示升降機更換。請在圍欄外詢問職員。'][lang]+rideTools(lang,'HK',r.local,'A',false,true):
   ['Match the platform or landmark on the layout. Exact walking path unknown.','도면에서 승강장 번호나 주변 시설과 승강기 기호를 대조하세요. 실제 보행 동선은 미확인입니다.','図面のホーム番号や目印と照合してください。歩行経路は未確認です。','请对照站台或地标与电梯图标。步行路线未核实。','請對照月台或地標與升降機圖示。步行路線未核實。'][lang]
   matches.push('<article>'+note+'<br><a href="'+layout(r.code)+'">MTR · '+t(16)+' ↗</a></article>')
  }
  for(const {d,plan} of approaches(r)){
   const label=plan.steps.map(x=>sign(x,lang)).join(' → ')+liftHint(plan,lang)
   matches.push(button('approach'+d,label,'row'))
  }
 }else for(const d of choices){
  const path=r.routes?.[d]||r
  if(purpose(path)!==intent)continue
  if(intent==='transfer'&&path.destination_operator){
   const operator=r.transfers?.find(x=>x.operator===path.destination_operator)
   const label=operator?sign(operator.local,lang):path.destination_operator
   operators.set(label,(operators.get(label)||'')+button('plan'+d,sign(path.steps.at(-1),lang),'row'))
   continue
  }
  if(intent==='transfer'&&path.transfer_to){
   const label=sign(path.steps.at(-1),lang)
   byTarget.set(label,(byTarget.get(label)||'')+button('plan'+d,sign(path.steps[0],lang)))
   continue
  }
  if(complex(r)){
   const platform=sign(path.steps[0],lang)
   if(!groups.has(platform))groups.set(platform,[])
   groups.get(platform).push(button('plan'+d,routeLabel(path,lang),'row'))
   continue
  }
  const info=[path.steps[0],path.steps.at(-1)]
  const label=[...new Set(info)].map(x=>sign(x,lang)).join(' → ')
  matches.push(button('plan'+d,label,'row'))
 }
 if(groups.size)matches.push(platformGroups(groups))
 for(const [label,options] of operators)matches.push('<section class="transferList" role="group" aria-label="'+label+'"><strong>'+label+'</strong>'+options+'</section>')
 for(const [target,platforms] of byTarget){
  matches.push('<div class="interchange" role="group" aria-label="'+target+'"><b>'+target+'</b><div>'+platforms+'</div></div>')
 }
 if(byTarget.size)matches.unshift('<p>'+['Choose your arrival platform','내린 승강장을 선택하세요','降りたホームを選択','选择下车站台','選擇下車月台'][lang]+'</p>')
 for(const b of main.querySelectorAll('.intents button'))b.setAttribute('aria-pressed',String(b.dataset.act===intent))
 const links=intent==='transfer'?(r.transfers||[]).filter(x=>!x.mapped):[]
 const note=['Transfer available. The walking route is not mapped yet. Ask staff before leaving the gates.','환승할 수 있어요. 세부 동선은 확인 중입니다. 개찰구를 나가기 전에 직원에게 문의하세요.','乗り換え可能です。経路は確認中です。改札を出る前に駅係員にご相談ください。','可以换乘。步行路线待确认，出闸前请咨询工作人员。','可以轉乘。步行路線待確認，出閘前請向職員查詢。'][lang]
 const empty=['We haven’t mapped this route yet. Check the station map or ask staff.','세부 경로를 확인 중이에요. 역 안내도나 직원에게 확인하세요.','経路は確認中です。構内図や駅係員にご確認ください。','路线待核实。请查看车站地图或咨询工作人员。','路線待核實。請查閱車站地圖或向職員查詢。'][lang]
 const results=$('#intent')
 const review=r.interchange_review
 if(review?.status==='conflicting'&&intent!=='out'){
  const warning=['Nankai Namba · The operator lists different lifts on its website and map. Ask staff before leaving the gates.','난카이 난바 환승 · 운영사 웹 안내와 도면의 승강기 위치가 다릅니다. 개찰구를 나가기 전에 역무원에게 확인하세요.','南海なんば駅への乗換えはウェブ案内と構内図でエレベーターが異なります。改札を出る前に駅係員にご確認ください。','换乘南海难波站时，官网与车站图所示电梯不同。出闸前请询问站务员。','轉乘南海難波站時，官網與車站圖所示升降機不同。出閘前請詢問站務員。'][lang]
  matches.unshift('<article class="conflict">'+warning+'<p><a href="'+r.source_url+'">Osaka Metro ↗</a> · <a href="'+review.source_url+'">PDF ↗</a></p>'+rideTools(lang,r.country,r.local,review.local,false,true)+'</article>')
 }
 const staffFor=target=>rideTools(lang,r.country,r.local,target,false,intent==='lifts')
 results.innerHTML=(matches.length?(intent==='lifts'?'<p>'+stopNote[lang]+'</p>':'')+matches.join(''):'')+
  (links.length?'<p>'+note+'</p>'+links.map(link=>'<section class="operatorHelp"><strong>'+sign(link.local,lang)+'</strong><small lang="ja">'+link.local+'</small>'+staffFor(link.local)+'</section>').join('')+'<a href="'+links[0].source_url+'">'+t(16)+' ↗</a>':
  matches.length?'':'<p>'+(intent==='lifts'?t(78)+' · ':'')+empty+'</p>'+staffFor(''))
 results.scrollIntoView({block:'nearest'})
}
function draw(){
 if(['station','home','library'].includes(screen)&&liftOnly){liftOnly=false;destination=station.steps?.length||!station.routes?.length?-1:0}
 stopCounting?.()
 stopCounting=null
 window.speechSynthesis?.cancel()
 stopRotation?.()
 stopModel?.()
 const keepArea=screen==='walk'&&!!document.querySelector('.directions #district[open]')
 let anchors=[]
 releaseArea?.();releaseArea=null
 stopModel=null
 if(screen!=='walk')model=false

 document.body.dataset.theme=theme
 document.documentElement.lang=['en','ko','ja','zh-Hans','zh-Hant'][lang]
 const home=screen==='home',r=station,choosing=screen==='country'
 let html=`<nav>${['A','B','C'].map((a,i)=>button(a,a+' <span>'+['Minimal','Urban','Signature'][i]+'</span>',theme===a?'on':'')).join('')}</nav>
 <header>${!home&&!choosing?`<button class="back" data-act="back" aria-label="${t(28)}">‹</button>`:''}${button('home',logo,'brand')}<small class=beta>${t(48)}</small><button data-act="language" aria-label="${t(31)}">${icon('globe')}${['EN','KO','JA','简','繁'][lang]}</button></header>`
 if(choosing)html+=picker(lang)
 else if(screen==='scan')html+='<h1>'+t(49)+'</h1>'+scanUI()+'<div id="results"></div>'
 else if(home||screen==='language'){
 html+=`<section class="hero"><div class="art"></div><div class="copy"><strong>ASIA &nbsp; / &nbsp; TRANSIT</strong><h1>${t(home?0:31)}</h1></div>${theme==='C'?'<img src="../shiba0.webp" alt="">':''}</section>`
 if(home)html+=`<section class="panel"><div class="tools">${button('countries',(region==='all'?changeName(lang):regionName(region,lang))+' ⌄')}${region!=='HK'?button('cities',(city||t(2))+' ⌄'):''}${region==='all'?button('gps',t(3)):''}</div><label>${icon('search')}<input type="search" aria-label="${t(1)}" placeholder="${t(1)}"></label>${failed.length?button('retry',failed.join(', ')+' '+t(32)):''}<div id="results" aria-live="polite"></div>${region==='all'?MichiAccess.visitor(lang):''}<div class="tools secondary">${button("scan",t(49))}</div>${saved.length?button("library","★ "+t(38),"savedLink"):""}</section>`
 else html+='<section class="panel">'+languages.map((s,i)=>button('lang'+i,s+' <span>→</span>','row')).join('')+'</section>'
 }else if(screen==='library')html+=library()
 else if(screen==='cities'){
 html+='<h1>'+t(19)+'</h1>'+button('all',t(2),'row')+[...new Set(rows.filter(r=>region==='all'||r.country===region).map(r=>r.city))].map(c=>button('city'+c,rows.find(r=>r.city===c).country+' · '+c+' <span>→</span>','row')).join('')
 }else{
 const list=guide(),kr=r.country==='KR',isSeoul=r.id==='0150'
 const save=button('save',saved.includes(key(r,lift))?'★ '+t(37):'☆ '+t(36),'save')
 const sequenceOnly=!kr&&!canModel(r)&&list.length>0
 const modelButton=()=>canModel(r)||sequenceOnly?button('model',model?t(59):sequenceOnly?['3D sign sequence','3D 표지 순서','3Dで目印の順序を見る','3D 路标顺序','3D 路標次序'][lang]:t(58),'model'):''
 const target=liftOnly?selected(r).steps.at(-1)+(selected(r).via?' · '+selected(r).via:''):kr?(isSeoul?'1호선':selectedExit?selectedExit+'번 출구':''):complex(r)?routeLabel(selected(r),2):selected(r).steps?.at(-1)||''
 const blockedLabel=liftOnly?['I can’t reach the lift','승강기까지 갈 수 없어요','エレベーターまで行けない','无法到达电梯','未能到達升降機'][lang]:['Path blocked or lift out of service','통로가 막혔거나 승강기가 멈췄어요','通行止め・エレベーター休止','通道封闭或电梯停运','通道封閉或升降機停用'][lang]
 const safety=['Stop in a safe place. No accessible detour verified. Ask staff before continuing.','안전한 곳에서 멈추세요. 이용 가능한 우회로가 확인되지 않았습니다. 아래 카드를 역무원에게 보여 주세요.','安全な場所で立ち止まってください。バリアフリーの迂回路は未確認です。駅員にカードを見せてください。','请在安全处停下。尚未确认无障碍绕行路线，请向站务员出示下方卡片。','請在安全處停下。尚未確認無障礙繞行路線，請向職員出示下方卡片。'][lang]
 const staff=()=>rideTools(lang,r.country,r.local,target,screen==='walk',liftOnly||screen==='blocked')
 const boundary=selected(r).transfer_to
 const finish=liftOnly?stopName[lang]:boundary?['Transfer signs','환승 표지 확인','乗り換え表示を確認','确认换乘标志','確認轉乘指示'][lang]:t(44)
 const clue=i=>cue(r,selected(r),i,lang)
 const badge=i=>kr?'':cueBadge(clue(i))
 const point=i=>describe(list[i][1])+(liftOnly&&i===list.length-1?liftHint(selected(r),lang)+'<small>'+stopNote[lang]+'</small>':'')
 const position=i=>[i+1+' / '+list.length,kr?list[i][0]:clue(i).floor].filter(Boolean).join(' · ')
 const timeline=()=>'<ol>'+list.map(([floor],i)=>
  `<li class="${step===i?'active':''}">${button('point'+i,`<span><small>${position(i)}</small>${badge(i)}${point(i)}</span>` )}</li>`).join('')+'</ol>'
 if(['walk','lost','outside'].includes(screen))html+=`<div class="location"><b>${name(r)} · ${r.code||r.operator||(r.id==='0150'?'X106':'')}</b><small>${!kr&&list.length?clue(0).partial:t(13)}</small></div>`
 else if(screen==='station'&&!kr){
  const codes=rings(r)
  html+=`<div class="stationBand">${codes?'<div class="stationCodes">'+codes+'</div>':''}<div><small>${r.city} · ${r.operator}</small><h1>${name(r)}</h1><div>${name(r)===r.local?r.en:r.local} · ${r.line}</div></div></div>`
 }
 else html+=`<small>${r.country} / ${r.city} · ${r.operator||''}</small><h1>${rings(r)} ${name(r)}</h1><p>${name(r)===r.local?r.en:r.local} · ${r.line}</p>`
 if(screen==='station'){
 if(kr)html+=district(r,lang)
 if(kr)html+=`<a class="fast" href="../?station=${r.id}&amp;quick=1">${t(73)} · ${t(81)} / ${t(82)} / ${t(77)}</a>`
 else {
  const info=['Station info and maps','역 정보와 안내도','駅情報と構内図','车站信息与地图','車站資訊及地圖'][lang]
  html+=`<div class="intents">${button('lifts',icon('lift')+t(77))}${button('transfer',icon('arrow-right-left')+t(81))}${button('out',icon('exit')+t(82))}</div>
   <div id="railDirections"></div><div role="status" id="intent"></div>
   <details class="stationInfo"><summary>${info}</summary>${district(r,lang)}`
 }
 if(kr)html+=MichiAccess.visitor(lang,r.local)
 html+='<div id="unfiltered">'
 if(r.routes?.length&&((r.steps?.length?1:0)+r.routes.length)>1){
 const choices=[...(r.steps?.length?[-1]:[]),...r.routes.keys()]
 html+=`<details class="dest" ${choices.length<4?'open':''}><summary>${t(55)} · ${sign(selected(r).steps.at(-1),lang)}</summary>${choices.map(d=>{
 const path=(r.routes[d]||r).steps
 const last=path.at(-1)
 const duplicate=choices.some(k=>k!==d&&(r.routes[k]||r).steps.at(-1)===last)
 const via=duplicate?path.find((x,i)=>choices.some(k=>k!==d&&(r.routes[k]||r).steps.at(-1)===last&&(r.routes[k]||r).steps[i]!==x)) :null
 return button('dest'+d,(d===destination?'✓ ':'')+(complex(r)?routeLabel(r.routes[d]||r,lang):sign(last,lang))+(via&&!complex(r)?'<small>'+sign(via,lang)+'</small>':''),d===destination?'row selected':'row')
 }).join('')}</details>`
 }

 if(kr){
 const exits=r.aliases.filter(x=>/^Exit [0-9-]+$/.test(x)).map(x=>x.slice(5))
 if(exits.length)html+=`<details class="exits" ${selectedExit?'open':''}><summary>${t(47)} · ${exits.length}</summary><div>${exits.map(n=>button('exit'+n,n,selectedExit===n?'on':'')).join('')}</div></details>`
 }
 const plans=r.maps?.length?r.maps.map(([line,file])=>`<a class="map" href="../maps/${file}"><img src="../maps/${file}" alt="${t(6)} ${line}">${t(6)} · ${line} ↗</a>`).join(''):''
 if(list.length)html+=`<article><b>${isSeoul?t(7)+' · GTX-A → '+t(21):clue(0).partial}</b>${badge(0)}<p>${list.map(x=>sign(x[1],lang)).join(' → ')}</p>${button('setup',t(30),'primary')}${modelButton()}</article>`
 else if(!kr)html+='<p>'+t(18)+'</p>'
 if(r.rail_steps)html+=`<article>${t(7)}<p>${r.rail_steps.map(x=>sign(x,lang)).join(' → ')}</p><a href="${r.rail_source}">${t(16)} ↗</a></article>`
 if(kr)html+=`<a class="primary" href="../?station=${r.id}${selectedExit?'&amp;exit='+selectedExit:''}">${t(15)} ${selectedExit} ↗</a>`
 if(!kr&&list.length)html+='<small>'+caution(r)+'</small>'
 html+='</div>'
 html+=`<div id="live" ></div><details class="demo"><summary>${t(79)} · ${({JP:'Suica',HK:'Octopus',KR:'Tmoney'})[r.country]}</summary><canvas width="640" height="400"></canvas><button>${t(80)}</button></details>`
 html+=plans
 html+=`<a href="${selected(r).source_url}">${t(16)} ↗</a>`
 if(!kr)html+='</details>'
 }else if(screen==='setup'){
 html+=`<article>${liftOnly?'<b>'+stopName[lang]+' · '+sign(selected(r).steps.at(-1),lang)+liftHint(selected(r),lang)+'</b><br>':complex(r)?'<b>'+routeLabel(selected(r),lang)+'</b><br>':''}${(boundary||selected(r).destination_operator)?'<b>'+sign(selected(r).steps.at(-1),lang)+'</b><br>':''}${t(60)}${badge(0)}<h2>${isSeoul?'X106 · GTX-A · B3':point(0)}</h2>`
 if(isSeoul)html+=`<label>${t(8)}<input id="door" maxlength="3" placeholder="4-2" value="${door}"></label><small>${t(20)}</small>${button('lift',(lift?'✓ ':'')+t(25),'row')}`
 html+=`<p>${kr?t(27):caution(r)}</p>${liftOnly?'<a href="'+selected(r).source_url+'">'+t(16)+' ↗</a>':''}${!kr||selected(r).destination_operator?staff():''}${button('start',t(9),'primary')}${save}</article>`
 if(!kr&&!liftOnly){
  // Only offer a stop before the first lift on this exact origin path.
  const first=stopPlan(r,destination)
  if(first&&r.country==='JP'&&approaches(r).some(x=>x.d===destination)){
   html+=button('approach'+destination,stopName[lang]+' · '+sign(first.steps[0],lang),'row')
  }
 }
 }else if(screen==='walk'){
 if(!model)anchors=alignment(r,selected(r))
 const last=step+1===list.length
 const page=selected(r).photo_pages?.[step]
 const photo=Number.isInteger(page)&&page>0?
  `<a class="referencePhoto" target="_blank" rel="noopener noreferrer" href="${selected(r).source_url}#page=${page}">${['Compare official photo','공식 사진과 비교','公式写真と照合','查看官方照片','查看官方相片'][lang]} · PDF p.${page} ↗</a>`:''

 html+=`<section class="directions">
 ${anchors.length?district(r,lang,anchors,step,keepArea):''}
 ${modelButton()}
 ${model?'<div id="scene"></div>'+photo:''}
 <div class="controls"><button data-act="speak" aria-pressed="${voice}">${t(74)} ${voice?'●':'○'}</button>${button('repeat',t(75))}</div><small id="voiceStatus" role="status"></small>
 <progress max="${list.length}" value="${step+1}" aria-label="${t(42)}"></progress>
 <article aria-live="${voice?'off':'polite'}" aria-atomic="true"><span class="cue-count">${position(step)}</span>${badge(step)}
 <h2>${point(step)}</h2>${!model?photo:''}${door?'<small>'+t(8)+' · '+door+'</small>':''}</article>
 ${button('blocked',blockedLabel,'row')}
 ${last?'':'<section class="upcoming"><small>'+[t(43),kr?list[step+1][0]:clue(step+1).floor].filter(Boolean).join(' · ')+'</small>'+badge(step+1)+point(step+1)+'</section>'}
 <details><summary>${t(42)}</summary>${timeline()}</details>
 ${staff()}<div class="controls">${button('lost',t(14))}${save}</div>
 <footer>${button('next',last&&boundary?finish:t(last?11:10),'primary')}</footer></section>`
 }else if(screen==='blocked'){
 html+='<article><h2 tabindex="-1" id="halt" role="alert">'+safety+'</h2>'+staff()+button('station',t(35),'row')+'<a href="'+selected(r).source_url+'">'+t(16)+' ↗</a></article>'
 }else if(screen==='lost'){
 html+=`<h2>${t(33)}</h2><p>${t(34)}</p>${staff()}${scanUI()}<button id="rotation">${t(69)}</button><output id="angle"></output><div id="count"></div>${button('outside',t(40),'row')}${timeline()}${button('setup',t(35),'primary')}`
 }else if(screen==='outside'){
 html+=`<article><h2>${t(41)}</h2><a href="${selected(r).source_url}">${t(16)} ↗</a></article>${button('station',t(35),'row')}${button('reset',t(46),'primary')}`
 }else html+='<article>✓ '+finish+badge(list.length-1)+'<h2>'+point(list.length-1)+'</h2>'+(boundary?caution(r)+'<a href="'+selected(r).destination_source+'">'+selected(r).destination_provider+' ↗</a>':t(13))+button('home',t(12),'primary')+'</article>'
 }
 main.classList.toggle('typing',home&&!!q)
 main.dataset.screen=screen
 main.innerHTML=html
 if($("#district"))releaseArea=mountArea($("#district"),lang,anchors,step)
 if(screen==='blocked'){
  window.speechSynthesis?.cancel()
  $('#halt').focus()
  if(voice)speak($('#halt').textContent,lang,()=>{})
 }
 const look=document.documentElement.dataset.look
 if(look){
  for(const a of main.querySelectorAll('a[href^="../?"]')){
   const u=new URL(a.href)
   u.searchParams.set('look',look)
   a.href=u.href
  }
 }
 if($('#count'))stopCounting=pedometer($('#count'),lang)
 if($('.demo canvas'))demo($('.demo canvas'),r.country)
 if($('#railDirections')){
  const host=$('#railDirections'),info=$('.stationInfo')
  attachRail(host,r,rows,lang,speak)
  host.querySelector('summary').insertAdjacentHTML('afterbegin',icon('train-front'))
  const pickers=[...host.querySelectorAll('.railPicker'),info]
  for(const item of pickers)item.addEventListener('toggle',()=>{
   if(!item.open)return
   for(const other of pickers)if(other!==item)other.open=false
   intentForStation=item===info?'info':''
   $('#intent').replaceChildren()
   $('#unfiltered').hidden=false
   for(const b of main.querySelectorAll('.intents button'))b.setAttribute('aria-pressed','false')
  })
  if(intentForStation==='info')info.open=true
 }
 if($('#live'))live($('#live'),r,lang)
 if($('#sign'))bindScan()
 if($('#rotation'))stopRotation=rotation($('#rotation'),$('#angle'),t)
 const scene=$('#scene')
 if(scene)import('./walk3d.mjs').then(({walk3d})=>{
  if(scene.isConnected)stopModel=walk3d(scene,{...r,stopAtLift:liftOnly,sequenceOnly:!canModel(r),steps:selected(r).steps,floors:selected(r).floors,photo_pages:selected(r).photo_pages,source_url:selected(r).source_url},step,lang)
 }).catch(()=>{scene.textContent=t(32)})

 if(home){
 const input=$('input')
 input.value=q
 input.oninput=()=>{q=input.value;near=null;results()}
 input.addEventListener('focus',()=>main.classList.add('typing'))
 input.addEventListener('blur',()=>{if(!input.value)main.classList.remove('typing')})
 results()
 }
 if($('#door'))$('#door').oninput=e=>{e.target.setCustomValidity('');door=e.target.value.replace(/[^0-9-]/g,'');e.target.value=door}
 if(screen==='walk'&&(voice)){MichiAccess.cancelPending?.();sayStep()}
 window.scrollTo(0,0)
 if(screen==='station'&&intentForStation&&intentForStation!=='info'&&$('#intent'))showChoices(intentForStation)
}
main.onclick=e=>{
 if(e.target.closest('a[href^="../?"]'))setKoreanLocale()
 const a=e.target.closest('[data-act]')?.dataset.act
 if(!a)return
 if(e.target.closest('.stationInfo'))intentForStation='info'
 if(['transfer','out','lifts'].includes(a)){showChoices(a);return}
 if(a==='repeat'){sayStep();return}
 if(a==='speak'){
  voice=!voice
  e.target.setAttribute('aria-pressed',voice)
  e.target.textContent=t(74)+(voice?' ●':' ○')
  $('.directions article[aria-live]')?.setAttribute('aria-live',voice?'off':'polite')
  if(voice)sayStep()
  else window.speechSynthesis?.cancel()
  return
 }
 if(a.startsWith('go-'))return chooseRegion(a.slice(3))
 if(a==='countries'||(a==='home'&&!region)){location.assign('./');return}
 if(a==='retry')return location.reload()
 if(a.length===1){theme=a;history.replaceState(null,'','#'+a)}
 else if(a==='language'){if(screen!=='language')previous=screen;screen=a}
 else if(a.startsWith('lang')){lang=+a.slice(4);remember();screen=previous}
 else if(a==='back')screen=screen==='language'?previous:({blocked:'station',outside:'lost',lost:'walk',walk:'setup',setup:'station',done:'station'})[screen]||'home'
 else if(a==='all'||a.startsWith('city')){city=a.slice(4);q='';near=null;screen='home'}
 else if(a==='model'){
  if(screen==='station'){step=0;screen='walk'}
  model=!model
 }
 else if(a.startsWith('approach')){destination=+a.slice(8);liftOnly=true;screen='setup'}
 else if(a.startsWith('plan')){destination=+a.slice(4);screen='setup'}
 else if(a.startsWith('dest'))destination=+a.slice(4)
 else if(a.startsWith('row')){intentForStation='';station=rows[+a.slice(3)]
 destination=station.steps?.length||!station.routes?.length?-1:0
 const match=station.routes?.findIndex(p=>p.steps.at(-1).toLowerCase()===q.trim().toLowerCase())
 if(match>=0)destination=match
 const requested=exitNumber(q)
 selectedExit=station.aliases.includes('Exit '+requested)?requested:''
 door='';lift=false;screen='station'}
 else if(a.startsWith('exit')){
 selectedExit=a.slice(4)
 for(const el of main.querySelectorAll('.exits button'))el.classList.toggle('on',el===e.target)
 const link=$('a.primary')
 link.href='../?station='+station.id+'&exit='+selectedExit+(document.documentElement.dataset.look?'&look='+document.documentElement.dataset.look:'')
 link.textContent=t(15)+' '+selectedExit+' ↗'
 return
 }
 else if(a.startsWith('reroute')){
  const d=Number(a.slice(7))
  if(!alternateStarts(station,destination,$('#sign').value,s=>sign(s,lang)).includes(d))return
  if(!checkpoints(walkingGraph(station),d,0).length)return
  destination=d;step=0;screen='walk'
 }
 else if(a.startsWith('point')){const i=+a.slice(5);if(guide(i).length){step=i;screen='walk'}}
 else if(a==='save')changeSaved()
 else if(a.startsWith('saved')){intentForStation='';selectedExit='';const [id,d]=a.slice(5,-1).split(':');station=rows[+id];destination=+d;liftOnly=a.endsWith('P');lift=a.endsWith('L');door='';screen='setup'}
 else if(a==='reset'){city='';q='';near=null;screen='home'}
 else if(a==='lift')lift=!lift
 else if(a==='start'){if(door&&!/^[1-8]-[1-3]$/.test(door)){ $('#door').setCustomValidity('1-1 … 8-3');$('#door').reportValidity();return }step=0;screen='walk'}
 else if(a==='next'){if(++step>=guide().length)screen='done'}
 else if(a==='gps'){
 if(!confirm(t(4)))return
 const fail=()=>alert(t(5))
 if(!navigator.geolocation)return fail()
 const gpsInput=$('input'),initial=q
 navigator.geolocation.getCurrentPosition(({coords:c})=>{
 if(screen!=='home'||!gpsInput.isConnected||initial!==q)return
 const distance=nearby(c)
 if(!distance||!rows.some(r=>distance(r)<=3000+distance.error))return fail()
 city='Seoul Metro Area';q=''
 near=distance
 draw()
 },fail,{timeout:8000});return
 }else screen=a
 draw()
}
async function prepare(code){
 await Promise.all((code==='all'?countries:[code]).map(load))
 rows.sort((a,b)=>countries.indexOf(a.country)-countries.indexOf(b.country))
 if(!main.dataset.screen)return
 if(failed.length)draw()
 else if(screen==='home')results()
}
if(region)await prepare(region)
draw()

addEventListener('hashchange',()=>{
 const next=location.hash.slice(1)
 if(['A','B','C'].includes(next)){theme=next;draw()}
})
