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
 if (!container || station.operator!=='MTR' || !/^[A-Z]{3}$/.test(station.code)) return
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
