import {timetable} from './haruka.mjs'
// A graph vertex is a stop on a specific service. Same-city text alone never
// joins different operators. A rail interchange does not imply step-free access.
const clean=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[\s·.\-']/g,'')
const codes=r=>(r.code||'').split(/\s*[·/]\s*/).filter(Boolean)
const imports={JP:()=>import('./jp-lines.mjs'),HK:()=>import('./hk-lines.mjs')}
function matches(r,s,line){
 if(r.city!==line.city)return false
 if(r.country==='JP'){
  if(line.operator&&r.operator!==line.operator)return false
  if(!line.operator&&!['Tokyo Metro','Osaka Metro','Fukuoka City Subway','Kyoto Municipal Subway'].includes(r.operator))return
 }
 return codes(r).includes(s.code)||(!r.code&&(r.local===s.local||clean(r.en)===clean(s.en)))
}
export function network(lines,r,rows=[]){
 const stations=new Map(),starts=[]
 const records=rows.filter(a=>a.city===r.city)
 for(const line of lines.filter(l=>l.city===r.city)){
  const stops=line.stops.map((raw,i)=>{
   const [code,en,local,ko]=raw.split('|')
   const key=r.country==='HK'?code:r.country==='JP'?((line.operator|| (line.name==='Yamanote'?'JR':'metro'))+'|'+local):en
   if(!stations.has(key))stations.set(key,{key,en,local,ko,codes:new Set(),aliases:new Set(),nodes:[]})
   const station=stations.get(key)
   if(code)station.codes.add(code)
   const stop={code,en,local,ko,line,i,station}
   for(const a of records.filter(a=>matches(a,stop,line))){
    station.ko ||= a.ko
    for(const text of [a.en,a.ko,a.local,...(a.aliases||[])])if(text)station.aliases.add(text)
   }
   if(matches(r,stop,line))starts.push(stop)
   station.nodes.push(stop)
   return stop
  })
  for(const s of stops)s.route=stops
 }
 const dist=new Map(),prev=new Map(),open=new Set(starts)
 for(const s of starts)dist.set(s,0)
 while(open.size){
  const u=[...open].reduce((a,b)=>dist.get(a)<=dist.get(b)?a:b)
  open.delete(u)
  const offer=(v,cost)=>{
   if(!v)return
   const score=dist.get(u)+cost
   if(score<(dist.get(v)??Infinity)){dist.set(v,score);prev.set(v,u);open.add(v)}
  }
  const n=u.route.length
  for(const dir of [-1,1])offer(u.route[u.line.ring?(u.i+dir+n)%n:u.i+dir],1)
  for(const v of u.station.nodes)if(v!==u)offer(v,8)
 }
 function legs(target){
  const end=target.nodes.filter(x=>dist.has(x)).sort((a,b)=>dist.get(a)-dist.get(b))[0]
  const path=[]
  for(let u=end;u;u=prev.get(u))path.unshift(u)
  const parts=[]
  for(const s of path){
   if(parts.at(-1)?.line!==s.line)parts.push({line:s.line,stops:[]})
   parts.at(-1).stops.push(s)
  }
  return parts.filter(p=>p.stops.length>1)
 }
 const available=[...stations.values()].filter(s=>!starts.some(x=>x.station===s)&&s.nodes.some(x=>dist.has(x)))
 for(const s of available)s.keys=[s.en,s.local,s.ko,...s.codes,...s.aliases].filter(Boolean).map(clean)
 function search(text){
  const q=clean(text.trim().replace(/(駅|역| station)$/i,''))
  const order=s=>!q?0:s.keys.includes(q)?0:s.keys.some(k=>k.startsWith(q))?1:s.keys.some(k=>k.includes(q))?2:3
  return available.map(s=>[order(s),s]).filter(([rank])=>rank<3).sort(([i,a],[j,b])=>i-j||a.en.localeCompare(b.en)).map(x=>x[1])
 }
 return {search,legs,available,starts}
}
const el=(tag,txt,cls)=>{
 const node=document.createElement(tag)
 if(txt)node.textContent=txt
 if(cls)node.className=cls
 return node
}
export async function attachRail(host,r,rows,lang,speak){
 const tr=(...strings)=>strings[lang]
 const title=tr('Which way to my stop?','도착역으로 방면 찾기','降車駅から方面を探す','按目的站查方向','按目的站查方向')
 const link=el('summary',title)
 const box=el('details',null,'railPicker')
 box.append(link);host.append(box)
 timetable(host,r,lang,speak)
 box.ontoggle=async()=>{
  if(!box.open||box.children.length>1)return
  const form=el('form'),input=el('input'),choices=el('div'),info=el('div')
  input.type='search';input.autocomplete='off'
  input.placeholder=tr('Enter a station or code','내릴 역 이름 또는 역 코드','駅名または駅番号','输入站名或站号','輸入站名或站號')
  input.setAttribute('aria-label',input.placeholder)
  info.setAttribute('role','status')
  form.append(input,choices,info);box.append(form);input.focus()
  form.onsubmit=e=>{e.preventDefault();if(choices.childElementCount===1)choices.firstChild.click();else choices.firstChild?.focus()}
  let net
  try{net=network((await imports[r.country]()).lines,r,rows)}
  catch{form.replaceChildren(el('p',tr('Reload to retry','다시 불러와 주세요','再読み込みしてください','请重新加载','請重新載入')));return}
  const missing=tr('No route on file for this service. Check the operator map.','이 노선의 경로 자료가 없습니다. 운영사 노선도를 확인하세요.','経路は未登録です。路線図をご確認ください。','路线未收录，请查看线路图。','路線未收錄，請查看路線圖。')
  if(!net.starts.length){
   form.replaceChildren(el('p',missing))
   if(r.country==='HK'){
    const a=el('a','MTR · High Speed Rail ↗')
    a.href='https://www.highspeed.mtr.com.hk/en/';a.target='_blank';a.rel='noopener noreferrer';form.append(a)
   }
   return
  }
  const name=s=>lang===1&&s.ko?s.ko:lang>=2?s.local:s.en
  function select(s){
   choices.replaceChildren();info.replaceChildren();input.value=name(s)
   const text=[]
   for(const [i,leg] of net.legs(s).entries()){
    const {line,stops}=leg,first=stops[0],next=stops[1],last=stops.at(-1)
    const panel=el('section',null,'railLeg')
    panel.style.setProperty('--rail',line.color)
    const change=tr('Change at','환승','乗り換え','换乘','轉乘'),board=tr('Board','승차','乗車','上车','上車')
    const arrival=tr('Get off','하차','降車','下车','下車')
    const check=tr('Next stop','다음 역','次の駅','下一站','下一站')
    const label=v=>[v.code,name(v.station)].filter(Boolean).join(' · ')
    const heading=el('b',(i?change:board)+' · '+label(first)+'  /  '+line.name)
    const focus=el('strong',lang===1?'다음 역 '+label(next)+' 방면':check+'  '+label(next))
    const end=el('b',arrival+' · '+label(last),'railEnd')
    panel.append(heading,focus)
    if(line.kind){
     const note=line.kind==='through'
      ?tr('Through trains only. Otherwise change at Nishikujo.','직통 열차만 가능합니다. 그 외에는 니시쿠조에서 환승하세요.','直通列車のみ。それ以外は西九条で乗り換え。','仅限直通列车，其他列车请在西九条换乘。','僅限直通列車，其他列車請在西九條轉乘。')
      :tr('Match the exact service on the board. Other trains may skip your stop.','전광판에서 위 열차 종류를 확인하세요. 다른 열차는 정차역이 다를 수 있습니다.','表示と同じ種別にご乗車ください。種別により停車駅が異なります。','请核对列车种类，其他列车停靠站可能不同。','請核對列車種類，其他列車停靠站可能不同。')
     panel.append(el('p',note))
     text.push(note)
    }
    if(name(next.station)!==next.local)panel.append(el('span',next.local))
    const detail=el('details')
    detail.append(el('summary',(stops.length-1)+tr(' stops','개 역','駅','站','站')),el('p',stops.map(v=>name(v.station)).join(' → ')))
    panel.append(detail,end)
    const source=el('a',tr('Line information','노선 자료','路線情報','线路资料','路線資料')+' ↗')
    source.href=line.source;source.target='_blank';source.rel='noopener noreferrer'
    panel.append(source);info.append(panel)
    text.push(heading.textContent,focus.textContent,end.textContent)
   }
   const warning=tr('Check the train destination and stopping pattern. Transfers and step-free access need separate confirmation.','열차 행선지와 정차역을 전광판에서 확인하세요. 환승 통로와 무장애 연결은 별도 확인이 필요합니다.','列車の行先と停車駅をご確認ください。乗換通路や段差のない経路は別途ご確認ください。','请核对列车终点和停靠站。换乘通道及无障碍路线需另行确认。','請核對列車終點及停靠站。轉乘通道及無障礙路線須另行確認。')
   const read=el('button',tr('Listen','음성으로 듣기','読み上げ','朗读','朗讀'),'primary')
   read.type='button'
   read.onclick=()=>speak([...text,warning].join('. '),lang,()=>read.textContent=tr('Voice unavailable','음성 미지원','音声未対応','不支持语音','不支援語音'))
   info.append(el('p',warning),read)
   input.blur()
   const first=info.querySelector('strong')
   if(first){first.tabIndex=-1;first.focus({preventScroll:true})}
   box.scrollIntoView({block:'start'})
  }
  function draw(){
   info.replaceChildren();choices.replaceChildren()
   const found=net.search(input.value)
   for(const s of found.slice(0,10)){
    const item=el('button',[name(s),name(s)!==s.local?s.local:'',[...s.codes].join(' / ')].filter(Boolean).join(' · '),'row')
    item.dataset.hfStation=name(s);item.dataset.hfDetail=[...s.codes].join(" / ")
    item.type='button';item.onclick=()=>select(s);choices.append(item)
   }
   if(!found.length)info.textContent=missing
  }
  input.oninput=draw;draw()
 }
}
