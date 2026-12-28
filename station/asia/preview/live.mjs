function externalLink(url,label){
 const a=document.createElement('a')
 a.href=url
 a.target='_blank'
 a.rel='noopener noreferrer'
 a.textContent=label+' ↗'
 a.style.cssText='display:block;padding:12px 0;min-height:44px;line-height:1.45;overflow-wrap:anywhere'
 return a
}
// External links are opened only by the passenger. Nothing is fetched on render.
const firstLast=['MTR · First and last trains','MTR · 첫차와 막차 조회','MTR · 始発・終電','港铁 · 首班和尾班车','港鐵 · 首班及尾班車']
export function official(s,lang=0){
 const links=[]
 const add=(label,url)=>links.push([label,url])
 const {operator:op,source_url:url,code}=s
 switch(s.country.toUpperCase()){
 case 'HK': {
  // West Kowloon high speed rail is not in the urban MTR service hours lookup.
  if(op==='MTR'&&/^[A-Z]{3}$/.test(code||''))add(firstLast[lang]||firstLast[0],'https://www.mtr.com.hk/en/customer/services/service_hours_search.php')
  break
 }
 case 'JP': {
  const id=url.match(/StationCd=(\d+)/)?.[1]
  const west={Kyoto:'0610116',Osaka:'0610130','Shin-Osaka':'0610155'}[s.en]
  if(op==='Tokyo Metro')add(op,url.replace(/(?:accessibility\/)?index\.html$/,'timetable/index.html'))
  else if(op==='JR East'&&id)add(op,'https://timetables.jreast.co.jp/timetable/list'+id.padStart(4,'0')+'.html')
  else if(op==='JR West')add(op,west?'https://eki.jr-odekake.net/top?id='+west:'https://www.jr-odekake.net/railroad/')
  else add(op,url)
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
const titles=['Official travel information','공식 교통 정보','公式交通情報','官方交通信息','官方交通資訊']
const schedules=['Timetables and station guides','시간표와 역 안내','時刻表と駅案内','时刻表及车站指南','時間表及車站指南']

// Keep the existing entry point for the shell. This component only creates
// links and explanatory text. It does not poll train or elevator services.
export function live(container,s,lang=0){
 if(!container||!s?.country)return
 const links=official(s,lang)
 if(!links.length)return
 if(s.country.toUpperCase()==='HK'){
  container.append(externalLink(links[0][1],links[0][0]))
  return
 }
 const box=document.createElement('details')
 const summary=document.createElement('summary')
 summary.style.cssText='cursor:pointer;padding:12px 0;min-height:44px'
 const title=s.country.toUpperCase()==='JP'?schedules:titles
 summary.textContent=title[lang]||title[0]
 box.append(summary)
 for(const [label,url] of links)box.append(externalLink(url,label))
 if(liftURL(s))liftCheck(container,s,lang)
 container.append(box)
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
 const link=externalLink(liftURL(station),station.local+' · '+t[1])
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
