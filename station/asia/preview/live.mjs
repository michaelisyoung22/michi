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

// Special arrangements in API v1.7 use cur_time (one r). A generic
// status=0 is also possible, including errors without a timestamp.
const specialURL='https://www.mtr.com.hk/alert/alert_title_wap.html'
export function arrangement(json,now=Date.now()){
 if(json?.status!==0||json.url!==specialURL)return null
 const stamp=json.cur_time??json.curr_time
 const at=hkt(stamp)
 if(!(at>now-expiry&&at<=now+10000))return null
 return {updated:stamp.slice(11),until:at+expiry}
}
function externalLink(url,label){
 const a=document.createElement('a')
 a.href=url
 a.target='_blank'
 a.rel='noopener noreferrer'
 a.textContent=label+' ↗'
 a.style.cssText='display:block;padding:12px 0;min-height:44px;line-height:1.45;overflow-wrap:anywhere'
 return a
}
export function remaining(time,now,lang){
 const minutes=Math.ceil((time-now)/60000)
 if(!(minutes>0))return ''
 if(minutes===1)return ['≤ 1 min','1분 이내','1分以内','1分钟内','1分鐘內'][lang]
 return ['~'+minutes+' min','약 '+minutes+'분','約'+minutes+'分','约'+minutes+'分钟','約'+minutes+'分鐘'][lang]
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
  let timer,detach
  button.onclick=async()=>{
   if (Date.now() < (last.get(key)||0)+10000) return
   last.set(key,Date.now())
   button.disabled=true
   setTimeout(()=>{button.disabled=false},10000)
   clearTimeout(timer)
   detach?.()
   output.textContent=t[1]
   const ctrl=new AbortController()
   const timeout=setTimeout(()=>ctrl.abort(),8000)
   try {
    const response=await fetch('https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line='+line+'&sta='+station.code,
      {cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal})
    if (!response.ok) throw Error('MTR')
    const json=await response.json()
    const result=estimates(json,key)
    const notice=arrangement(json)
    const resume=()=>{clearTimeout(timer);show()}
    detach=()=>document.removeEventListener('visibilitychange',resume)
    const show=()=>{
     document.removeEventListener('visibilitychange',resume)
     if (!output.isConnected) return
     const now=Date.now()
     if(notice&&now<notice.until){
      output.textContent='MTR · '+notice.updated+' HKT'
      output.append(externalLink(specialURL,[
       'Special service arrangements · Check MTR notices','운행 변경 안내 · MTR 공지 확인','運行変更のお知らせ · MTRで確認','特别行车安排 · 查看港铁公告','特別車務安排 · 查看港鐵公告'
      ][lang]))
      document.addEventListener('visibilitychange',resume)
      timer=setTimeout(show,notice.until-now)
      return
     }
     const active=result?.items.filter(r=>r.time>now)
     if (!active?.length || now>=result.until) {output.textContent=t[2];return}
     output.textContent='MTR · '+t[3]+' · '+t[8]+' '+result.updated+' HKT'+(result.delay?' · '+t[5]:'')
     for (const row of active) {
      const p=document.createElement('p')
      const type=row.type==='D'?t[7]:row.type==='A'?t[6]:''
      const dest=station.destinations?.[row.dest]
      const via=row.viaRacecourse?['via Racecourse','경마장 경유','競馬場経由','经马场','經馬場'][lang]:''
      p.textContent=[row.clock,type,'('+remaining(row.time,now,lang)+')','→',dest||row.dest,via,'·',t[4],row.platform].filter(Boolean).join(' ')
      output.append(p)
     }
     document.addEventListener('visibilitychange',resume)
     // Recompute relative times locally. No background requests.
     timer=setTimeout(show,Math.min(result.until-now,...active.map(r=>(r.time-now-1)%60000+1)))
    }
    show()
   } catch {output.textContent=t[2]}
   finally {clearTimeout(timeout)}
  }
  const wait=(last.get(key)||0)+10000-Date.now()
  if (wait>0) {button.disabled=true;setTimeout(()=>{button.disabled=false},wait)}
 }
 const credit=document.createElement('small')
 credit.style.cssText='display:block;font-size:14px;line-height:1.5;overflow-wrap:anywhere'
 credit.textContent=['Arrival estimates','열차 예측 정보','列車予測情報','列车预测信息','列車預測資訊'][lang]+
  ' © MTR Corporation Limited · HKSAR Government / DATA.GOV.HK'
 credit.append(externalLink('https://data.gov.hk/en-data/dataset/mtr-data2-nexttrain-data',
  ['Source · MTR','출처 · MTR','出典 · MTR','来源 · 港铁','來源 · 港鐵'][lang]))
 container.append(externalLink('https://www.mtr.com.hk/en/customer/services/service_hours_search.php',
  ['MTR · First and last trains','MTR · 첫차와 막차 조회','MTR · 始発・終電','港铁 · 首班和尾班车','港鐵 · 首班及尾班車'][lang]),credit)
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
  const alerts={
   'JR East':'https://traininfo.jreast.co.jp/train_info/kanto.aspx',
   'JR West':'https://trafficinfo.westjr.co.jp/kinki.html',
   'Osaka Metro':'https://subway.osakametro.co.jp/guide/subway_information.php'
  }
  if(alerts[op])add(op+' · 運行情報',alerts[op])
  if(op==='Tokyo Metro'){
   for(const name of s.line.split(' / ')){
    const slug=name.toLowerCase().replace('hanzomon','hanzoumon')
    add(name+' · 運行情報','https://www.tokyometro.jp/unkou/history/'+slug+'.html')
   }
  }
  break
 }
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
 ['Official travel information'],
 ['공식 교통 정보'],
 ['公式交通情報'],
 ['官方交通信息'],
 ['官方交通資訊'],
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
 for(const [label,url] of links){
  const a=document.createElement('a')
  a.href=url
  a.target='_blank'
  a.rel='noopener noreferrer'
  a.textContent=label+' ↗'
  box.append(a)
 }
 if(s.operator==='Tokyo Metro' && liftURL(s))liftCheck(container,s,lang)
 container.append(box)
 if(s.country.toUpperCase()==='JP' && s.city==='Tokyo' && toei[s.en])attachToei(box,s,lang)
}

// These are separate Toei stations. No connecting path or fare is inferred.
const toei={
 Shinjuku:[['E-27','Oedo'],['S-01','Shinjuku']],
 Asakusa:[['A-18','Asakusa']],Oshiage:[['A-20','Asakusa']],
 Shimbashi:[['A-10','Asakusa']],Roppongi:[['E-23','Oedo']]
}
const statusText=[
 ['Check Toei lines separately','No delays of 15 minutes or more reported.'],
 ['별도 운영사 도에이 운행 조회','15분 이상 지연 보고 없음'],
 ['都営地下鉄の運行情報を確認','現在、１５分以上の遅延はありません。'],
 ['另查都营地铁运行信息','暂无15分钟或以上的延误报告。'],
 ['另查都營地下鐵服務狀況','暫無15分鐘或以上的延誤報告。']
]
export function toeiStatus(data,line,now=Date.now()){
 if(!Array.isArray(data))return null
 const row=data.find(r=>r?.['@type']==='odpt:TrainInformation' &&
  r['odpt:operator']==='odpt.Operator:Toei' && r['odpt:railway']==='odpt.Railway:Toei.'+line)
 const stamp=row?.['dc:date'],valid=row?.['dct:valid'],text=row?.['odpt:trainInformationText']?.ja
 if(typeof text!=='string'||!text.trim()||![stamp,valid].every(t=>/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+09:00$/.test(t)))return null
 const updated=Date.parse(stamp),until=Math.min(updated+300000,Date.parse(valid))
 if(!(updated<=now+10000&&now<until&&until>updated))return null
 return {text,until,time:stamp.slice(11,16)}
}
function attachToei(box,s,lang){
 const btn=document.createElement('button'),result=document.createElement('div')
 btn.type='button'
 btn.className='row'
 btn.textContent=statusText[lang][0]+' · '+toei[s.en].map(r=>r[0]).join(' / ')
 result.setAttribute('role','status')
 const src=document.createElement('a')
 src.href='https://ckan.odpt.org/dataset/r_train_status-toei'
 src.rel='noopener noreferrer'
 src.target='_blank'
 src.textContent='東京都交通局 · ODPT ↗'
 const license=document.createElement('a')
 license.href='https://creativecommons.org/licenses/by/4.0/'
 license.rel='noopener noreferrer'
 license.target='_blank'
 license.textContent='CC BY 4.0 · '+['Adapted','가공 자료','加工済み','经处理','經處理'][lang]+' ↗'
 box.append(btn,result,src,license)
 let timer,refresh
 const t=copy[lang]
 btn.onclick=async()=>{
  const remaining=(last.get('Toei')||0)+10000-Date.now()
  if(remaining>0){
   btn.disabled=true
   result.textContent=t[2]+' · '+Math.ceil(remaining/1000)+' s'
   setTimeout(()=>{btn.disabled=false;result.textContent=''},remaining)
   return
  }
  last.set('Toei',Date.now())
  btn.disabled=true
  setTimeout(()=>{btn.disabled=false},10000)
  clearTimeout(timer)
  if(refresh)document.removeEventListener('visibilitychange',refresh)
  result.textContent=t[1]
  const ctrl=new AbortController()
  const timeout=setTimeout(()=>ctrl.abort(),8000)
  try{
   const response=await fetch('https://api-public.odpt.org/api/v4/odpt:TrainInformation?odpt:operator=odpt.Operator:Toei',
    {cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal})
   if(!response.ok)throw Error('Toei')
   const data=await response.json()
   refresh=()=>{
    document.removeEventListener('visibilitychange',refresh)
    clearTimeout(timer)
    if(!result.isConnected)return
    result.textContent=''
    let expiry=Infinity
    const now=Date.now()
    for(const [code,line] of toei[s.en]){
     const p=document.createElement('p')
     const report=toeiStatus(data,line,now)
     p.textContent='Toei · '+code+' '+line+' · '
     if(report){
      expiry=Math.min(expiry,report.until)
      p.textContent+=t[8]+' '+report.time+' JST · '+(report.text===statusText[2][1]?statusText[lang][1]:report.text)
     }else p.textContent+=t[2]
     result.append(p)
    }
    if(expiry<Infinity){
     timer=setTimeout(refresh,expiry-now)
     document.addEventListener('visibilitychange',refresh)
    }
   }
   refresh()
  }catch{result.textContent=t[2]}
  finally{clearTimeout(timeout)}
 }
}

// Tokyo Metro publishes planned lift closures on the station page. Neither an
// empty table nor a maintenance schedule proves that a lift is operating.
export function liftURL(station){
 if(station.operator!=='Tokyo Metro')return null
 const path=station.source_url?.match(/^https:\/\/www\.tokyometro\.jp\/station\/([a-z-]+)\/(?:accessibility\/)?index\.html$/)
 return path?'https://www.tokyometro.jp/station/'+path[1]+'/index.html#evStopInfo':null
}
const liftText=[
 ['Elevator outages','Check this month and next','Closed all day during the listed period','Temporary stops possible on the inspection date','Floors','Location','Dates','Planned work only. Confirm availability with staff.'],
 ['엘리베이터 운휴 확인','이번 달·다음 달 점검표','표시된 기간 내내 종일 운휴','점검일에 일시 정지 가능','정차 층','설치 위치','운휴 기간·점검일','점검 계획만 제공합니다. 현재 운행 여부는 역무원에게 확인하세요.'],
 ['エレベーター運転停止予定','今月・来月の予定を確認','期間中は終日利用不可','点検日は一時停止の場合あり','停止階','設置場所','休止期間・点検日','予定のみです。現在の運転状況は駅係員にご確認ください。'],
 ['电梯停运计划','查看本月和下月的安排','所示期间全天停运','检查当天可能暂停运行','停靠楼层','位置','停运期间及检查日期','仅供查询计划。请向车站工作人员确认当前状态。'],
 ['升降機停用計劃','查看本月及下月安排','所示期間全日停用','檢查當天可能暫停服務','停靠樓層','位置','停用期間及檢查日期','只供查閱計劃。請向車站職員確認目前狀態。']
]
function liftCheck(container,station,lang){
 const t=liftText[lang]||liftText[0]
 const box=document.createElement('details')
 const title=document.createElement('summary')
 title.textContent=t[0]+' · Tokyo Metro'
 title.style.cssText='cursor:pointer;min-height:44px;padding:12px 0'
 const link=document.createElement('a')
 link.href=liftURL(station)
 link.target='_blank'
 link.rel='noopener noreferrer'
 link.textContent=station.local+' · '+t[1]+' ↗'
 const guide=document.createElement('p')
 guide.style.whiteSpace='pre-line'
 const legends=['休止','点検','停止階','設置場所','休止期間 / 点検日']
 guide.textContent=legends.map((word,i)=>word+' · '+t[i+2]).join('\n')
 const warning=document.createElement('p')
 warning.textContent=t[7]
 const staff=document.createElement('details')
 const request=document.createElement('summary')
 request.style.cssText='cursor:pointer;min-height:44px;padding:12px 0'
 request.textContent=['Show station staff','역무원에게 보여주기','駅係員に見せる','向站务员出示','向車站職員出示'][lang]
 const ja=document.createElement('p')
 ja.lang='ja'
 ja.style.cssText='font-size:1.2rem;line-height:1.6'
 ja.textContent='現在使えるエレベーターはどこですか？ 階段を使わずに行ける経路を教えてください。'
 staff.append(request,ja)
 box.append(title,link,warning,guide,staff)
 container.append(box)
}
