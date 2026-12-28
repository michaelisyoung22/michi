// MTR Next Train API v1.7. All timestamps are local to Hong Kong (UTC+8).
const lines = new Set('AEL TCL TML TKL EAL SIL TWL ISL KTL DRL'.split(' '))
const expiry = 60000
const last = new Map()
const copy = [
 ['Check trains','Checking…','Unavailable','Live estimates','Platform','Delayed','Arr','Dep','Updated'],
 ['열차 조회','확인 중…','정보 없음','실시간 예상 시각','승강장','지연','도착','출발','갱신'],
 ['列車を確認','確認中…','情報なし','リアルタイム予測','番線','遅延','到着','出発','更新'],
 ['查询列车','查询中…','暂无信息','实时预测','站台','延误','到达','出发','更新'],
 ['查詢列車','查詢中…','暫無資訊','即時預測','月台','延誤','到達','開出','更新']
]
function hkt(s) {
 if (!/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(s)) return NaN
 const t = Date.parse(s.replace(' ','T')+'+08:00')
 if (!Number.isFinite(t) || new Date(t+28800000).toISOString().slice(0,19)!==s.replace(' ','T')) return NaN
 return t
}
export function estimates(json,key,now=Date.now()) {
 const entry=json?.data?.[key]
 if (json?.status!==1 || !entry) return null
 const dates=[json.curr_time,json.sys_time,entry.curr_time,entry.sys_time].map(hkt)
 if (!dates.every(t=>t>now-expiry && t<=now+10000)) return null
 const items=[]
 for (const group of [entry.UP,entry.DOWN]) {
  if (!Array.isArray(group)) continue
  for (const row of group) {
   const time=hkt(row?.time)
   if (!(time>now && time<now+86400000) || !/^[A-Z]{3}$/.test(row.dest) ||
       !/^[1-9]\d?[A-Z]?$/.test(row.plat)) continue
   items.push({time,clock:row.time.slice(11,16),dest:row.dest,platform:row.plat,type:row.timetype,viaRacecourse:row.route==='RAC'})
  }
 }
 if (!items.length) return null
 items.sort((a,b)=>a.time-b.time)
 return {items,until:Math.min(...dates)+expiry,updated:entry.curr_time.slice(11),delay:json.isdelay==='Y'}
}

export function live(container,station,lang) {
 if (!container)return
 if (station.country && station.country.toUpperCase()!=='HK')return service(container,station,lang)
 if (station.operator!=='MTR' || !/^[A-Z]{3}$/.test(station.code)) return
 const t=copy[lang]||copy[0]
 const names=station.line.split(' · ')
 for (const [i,line] of station.aliases.filter(s=>lines.has(s)).entries()) {
  const key=line+'-'+station.code
  const button=document.createElement('button')
  const output=document.createElement('div')
  output.setAttribute('role','status')
  button.className='row'
  button.type='button'
  button.textContent=t[0]+' · '+(names[i]||line)+' ('+line+')'
  container.append(button,output)
  let timer
  button.onclick=async()=>{
   if (Date.now() < (last.get(key)||0)+10000) return
   last.set(key,Date.now())
   button.disabled=true
   setTimeout(()=>{button.disabled=false},10000)
   clearTimeout(timer)
   output.textContent=t[1]
   const ctrl=new AbortController()
   const timeout=setTimeout(()=>ctrl.abort(),8000)
   try {
    const response=await fetch('https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line='+line+'&sta='+station.code,
      {cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal})
    if (!response.ok) throw Error('MTR')
    const result=estimates(await response.json(),key)
    const resume=()=>{clearTimeout(timer);show()}
    const show=()=>{
     document.removeEventListener('visibilitychange',resume)
     if (!output.isConnected) return
     const now=Date.now()
     const active=result?.items.filter(r=>r.time>now)
     if (!active?.length || now>=result.until) {output.textContent=t[2];return}
     output.textContent='MTR · '+t[3]+' · '+t[8]+' '+result.updated+' HKT'+(result.delay?' · '+t[5]:'')
     for (const row of active) {
      const p=document.createElement('p')
      const type=row.type==='D'?t[7]:row.type==='A'?t[6]:''
      const dest=station.destinations?.[row.dest]
      const via=row.viaRacecourse?['via Racecourse','경마장 경유','競馬場経由','经马场','經馬場'][lang]:''
      p.textContent=[row.clock,type,'→',dest||row.dest,via,'·',t[4],row.platform].filter(Boolean).join(' ')
      output.append(p)
     }
     document.addEventListener('visibilitychange',resume)
     timer=setTimeout(show,Math.min(active[0].time,result.until)-now)
    }
    show()
   } catch {output.textContent=t[2]}
   finally {clearTimeout(timeout)}
  }
  const wait=(last.get(key)||0)+10000-Date.now()
  if (wait>0) {button.disabled=true;setTimeout(()=>{button.disabled=false},wait)}
 }
}

// External links are opened only by the passenger. Nothing is fetched on render.
export function official(s){
 const links=[]
 const add=(label,url)=>links.push([label,url])
 const {operator:op,source_url:url,code}=s
 switch(s.country.toUpperCase()){
 case 'JP': {
  const id=url.match(/StationCd=(\d+)/)?.[1]
  const west={Kyoto:'0610116',Osaka:'0610130','Shin-Osaka':'0610155'}[s.en]
  if(op==='Tokyo Metro')add(op,url.replace(/(?:accessibility\/)?index\.html$/,'timetable/index.html'))
  else if(op==='JR East'&&id)add(op,'https://timetables.jreast.co.jp/timetable/list'+id.padStart(4,'0')+'.html')
  else if(op==='JR West')add(op,west?'https://eki.jr-odekake.net/top?id='+west:'https://www.jr-odekake.net/railroad/')
  else add(op,url)
  break
 }
 case 'SG':
  if(code==='CG2')add('Changi Airport',s.rail_source)
  if(op.includes('SMRT'))add('SMRT','https://www.smrt.com.sg/public-transport/train-information/train-service-updates/')
  if(op.includes('SBS Transit'))add('SBS Transit','https://www.sbstransit.com.sg/Service/TrainService')
  break
 case 'KR': {
  const groups=s.line.split(' · ')
  if(groups.some(line=>/^[1-8]$/.test(line)))add('Seoul Metro · 1–8','https://smss.seoulmetro.co.kr/traininfo/traininfoUserView.do')
  if(groups.includes('A'))add('AREX','https://www.arex.or.kr/')
  if(groups.some(line=>['1','3','4','B','K','G','KK','S'].includes(line)))add('KORAIL','https://www.letskorail.com/')
  if(!links.length)add('Seoul Metro · Cyber Station','https://www.seoulmetro.co.kr/kr/cyberStation.do')
  break
 }
 }
 return links
}
const titles=[
 ['Official travel information','Scheduled · Singapore time','First train','Mon–Sat','Sun & holidays','Last connection','Daily'],
 ['공식 교통 정보','시간표 · 싱가포르 현지 시각','첫차','월~토','일·공휴일','막차 환승','매일'],
 ['公式交通情報','時刻表 · シンガポール時間','始発','月〜土','日・祝','最終接続','毎日'],
 ['官方交通信息','时刻表 · 新加坡时间','首班车','周一至周六','周日及公共假期','末班换乘','每日'],
 ['官方交通資訊','時間表 · 新加坡時間','首班車','星期一至六','星期日及公眾假期','尾班轉乘','每日']
]
function service(container,s,lang){
 const words=titles[lang]||titles[0]
 const links=official(s)
 if(!links.length)return
 const box=document.createElement('details')
 const summary=document.createElement('summary')
 summary.style.cssText='cursor:pointer;padding:12px 0;min-height:44px'
 summary.textContent=words[0]+' ↗'
 box.append(summary)
 if(s.country.toUpperCase()==='SG'&&s.code==='CG2'){
  const p=document.createElement('p')
  p.style.whiteSpace='pre-line'
  p.textContent=[
   words[1],'CG2 → Tanah Merah EW4',words[2],
   words[3]+' 05:31',words[4]+' 05:59',
   words[5]+' · '+words[6],
   'Tuas Link 23:18','Pasir Ris 00:06'
  ].join('\n')
  box.append(p)
 }
 for(const [label,url] of links){
  const a=document.createElement('a')
  a.href=url
  a.target='_blank'
  a.rel='noopener noreferrer'
  a.textContent=label+' ↗'
  box.append(a)
 }
 container.append(box)
}
