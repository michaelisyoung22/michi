// A destination is a station on the chosen service, not necessarily the platform sign.
// Keep the selected leg in memory only. The host owns routing and door confirmation.
globalThis.MichiDestinations = (() => {
 'use strict'
 let active=null,chosen=null
 const name=id=>nm(S[id],true)
 const valid=(from,line)=>!!S[from]?.l.includes(line)
 const label=()=>tr('도착역으로 방면 찾기','Find direction by destination','降車駅から方面を探す','按目的站查找方向','按目的站尋找方向')
 const button=line=>bt('qdopen:'+line,icon('search',18)+esc(label()),'qoption',lineName(line)+' · '+label())
 // Existing outgoing edges already encode the one-way loop, branches and ring.
 // Never stitch services together: some same-line destinations require a change.
 function directions(from,line,to){
  if(!valid(from,line)||!valid(to,line)||from===to)return []
  const choices=new Map()
  for(const leg of outgoing[from]||[]){
   if(leg.l!==line||leg.to!==to||leg.ids[0]!==from||leg.ids.at(-1)!==to)continue
   const next=leg.ids[1]
   if(!neighbours[from]?.[line]?.has(next)||new Set(leg.ids).size!==leg.ids.length)continue
   if(!choices.has(next)||choices.get(next).count>leg.count)choices.set(next,leg)
  }
  return [...choices.values()].sort((a,b)=>a.count-b.count)
 }
 function selected(){
  if(!chosen)return null
  const {id,dest,tab,preferLine12}=state
  if(id!==chosen.from||dest!==chosen.to||tab!=='transfer'||preferLine12!==chosen.l||
     !outgoing[id]?.includes(chosen)||!neighbours[id]?.[chosen.l]?.has(chosen.ids[1])){
   chosen=null
  }
  return chosen
 }
 function branch(leg){
  // Only show forks that occur before the chosen stop, never a guessed terminus.
  const points=[]
  for(let i=0;i<leg.count;i++){
   const prev=leg.ids[i-1],here=leg.ids[i],via=leg.ids[i+1]
   const options=[...(neighbours[here]?.[leg.l]||[])].filter(id=>id!==prev)
   if(options.length>(i?1:2))points.push(name(here)+' → '+name(via))
  }
  return points.join(' · ')
 }
 function open(line,query=''){
  if(!valid(state.id,line))return
  const from=state.id
  const list=all.filter(a=>a.id!==from&&a.l.includes(line)).map(a=>{
   const paths=directions(from,line,a.id)
   const keys=[a.n,a.en,...a.alias,a.zh,nm(a)].filter(Boolean).map(normalize)
   return {id:a.id,keys,paths}
  })
  active={from,line,query}
  show('qdsearch',esc(lineName(line)+' · '+t('dest')),
   '<label class="searchbox">'+icon('search',20)+'<input type="search" id="searchInput" autocomplete="off" enterkeyhint="search" aria-label="'+esc(t('dest'))+'" placeholder="'+esc(t('dest'))+'"></label>'+
   bt('qtransfer',icon('chevron-left',16)+esc(t('prev')),'rowopt')+
   '<div id="results" aria-live="polite"></div>','searchmodal')
  const input=modal.querySelector('#searchInput'),results=modal.querySelector('#results')
  input.value=query
  function draw(){
   const q=normalize(input.value)
   active.query=input.value
   const score=a=>!q?0:a.keys.some(k=>k===q)?0:a.keys.some(k=>k.startsWith(q))?1:a.keys.some(k=>k.includes(q))?2:3
   const rows=list.map(a=>[score(a),a]).filter(([s])=>s<3)
    .sort(([i,a],[j,b])=>i-j||(a.paths[0]?.count??Infinity)-(b.paths[0]?.count??Infinity)||name(a.id).localeCompare(name(b.id)))
   results.innerHTML=rows.map(([,a])=>{
    const next=a.paths[0]?.ids[1]
    const detail=next?t('nextstop')+' · '+name(next):tr('직통 경로 미확인','No direct route on file','直通経路未確認','未确认直达路线','未確認直達路線')
    return bt('qdshow:'+a.id,'<span class="grow"><b>'+esc(name(a.id))+'</b><small>'+esc(detail)+'</small></span>'+icon('chevron-right',16),'rowopt')
   }).join('')||hint(t('none'))
   results.scrollTop=0
  }
  input.oninput=draw
  input.onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing){
    e.preventDefault()
    results.querySelector('button')?.click()
   }
  }
  draw()
  input.focus()
 }
 function confirm(to){
  const {from,line}=active
  if(to===from||!valid(to,line))return
  const paths=directions(from,line,to)
  active.to=to
  const warning=tr('일반열차 기준입니다. 급행·직통열차는 다음 역이 다를 수 있어요. 전광판에서 도착역 정차 여부를 확인하세요.',
   'Local stops only. Express trains may skip stations. Check that the train stops at your destination.',
   '各駅停車の順です。急行や直通列車は次の駅が異なる場合があります。目的地に停まるか表示で確認してください。',
   '按普通列车站序显示。快车或直达车可能跳站，请确认列车停靠目的站。',
   '按普通列車站序顯示。快車或直達車可能跳站，請確認列車停靠目的站。')
  const cards=paths.map((leg,i)=>{
   const next=leg.ids[1],fork=branch(leg)
   const count=leg.count+t('stops')
   const heading=t('nextstop')+' · '+name(next)
   const buttonName=tr('이 방면으로 안내','Use this direction','この方面で案内','按此方向导航','按此方向導航')
   return '<section class="checkfrom"><div><b>'+esc(heading)+'</b><p class="explain">'+esc(count+' → '+name(to))+'</p>'+
    (fork?'<p class="explain">'+esc(tr('분기','Branch','分岐','分支','分支')+' · '+fork)+'</p>':'')+
    bt('qdgo:'+next,esc(buttonName),'primary',buttonName+' · '+name(next))+'</div></section>'
  }).join('')
  const missing=tr('이 노선에서 한 번에 가는 경로를 확인할 수 없어요. 전체 경로를 검색하세요.','No direct ride on this line is recorded. Search all routes.','この路線の直通経路は未確認です。全路線で検索してください。','未确认本线可直达，请搜索所有路线。','未確認本線可直達，請搜尋所有路線。')
  show('qdconfirm',esc(lineName(line)+' · '+name(to)),
   bt('qdback',icon('chevron-left',16)+esc(t('prev')),'rowopt')+
   (paths.length?hint(esc(warning))+cards:hint(esc(missing))+bt('dest',esc(t('dest')),'primary')))
  const heading=modal.querySelector('#modalTitle')
  heading.tabIndex=-1
  heading.focus({preventScroll:true})
 }
 function handle(action){
  const [k,value]=action.split(':')
  if(['qline','select','fixTour','destHub','gtx','exit','qout','rerail','tab'].includes(k))chosen=null
  if(k==='qdopen'){open(value);return true}
  if(!['qdshow','qdback','qdgo'].includes(k))return false
  if(!active||state.id!==active.from||!modal.open)return true
  if(k==='qdshow'&&currentModal==='qdsearch')confirm(value)
  else if(k==='qdback'&&currentModal==='qdconfirm')open(active.line,active.query)
  else if(k==='qdgo'&&currentModal==='qdconfirm'){
   const {from,line,to}=active
   const leg=directions(from,line,to).find(r=>r.ids[1]===value)
   if(leg){
    active=null
    chosen=leg
    quickAction('qline',line,to)
   }
  }
  return true
 }
 return {button,handle,directions,selected}
})()
