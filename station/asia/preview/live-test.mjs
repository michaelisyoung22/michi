import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {estimates} from './live.mjs'
import {index,search} from './engine.mjs'
const rows=['HK'].flatMap(country=>JSON.parse(readFileSync(new URL(country.toLowerCase()+'.json',import.meta.url))).map(r=>index({...r,country})))
for (const row of rows) {
 for (const path of row.routes||[]) {
  assert.ok(path.steps.length>=2)
  assert.ok(path.steps.every(s=>typeof s==='string' && s.length))
  assert.match(path.source_url,/^https:\/\//)
  assert.ok(path.limitations)
 }
}
const key='TWL-CEN'
const now=Date.parse('2026-12-28T08:24:16Z')
const stamp={curr_time:'2026-12-28 16:24:10',sys_time:'2026-12-28 16:24:16'}
const train={dest:'TSW',plat:'1',time:'2026-12-28 16:26:10'}
const payload={status:1,...stamp,data:{[key]:{...stamp,UP:[train],DOWN:[{...train,time:'2026-12-28 16:25:10'}]}}}
const valid=estimates(payload,key,now)
assert.equal(valid.items.length,2)
assert.equal(valid.items[0].clock,'16:25')
assert.equal(valid.until,now+54000)
assert.equal(estimates({...payload,isdelay:'Y'},key,now).delay,true)
for(const args of [
 [payload,key,now+54000],[payload,key,now-11000],[payload,'ISL-CEN',now],
 [{...payload,status:0},key,now],[{...payload,curr_time:'bad'},key,now],
 [{...payload,data:null},key,now],[{},key,now]
])assert.equal(estimates(...args),null)
for(const bad of [{time:stamp.curr_time},{plat:'?'},{dest:'<x>'},{time:'not a time'},{plat:'0'}]){
 const data={[key]:{...stamp,UP:[{...train,...bad}]}}
 assert.equal(estimates({...payload,data},key,now),null)
}
console.log('MTR timestamp, invalid feed, sorting, destinations and landmark searches passed')
import {official} from './live.mjs'
for(const country of ['JP','KR']){
 const records=JSON.parse(readFileSync(new URL(country.toLowerCase()+'.json',import.meta.url)))
 for(const station of records){
  const links=official({...station,country})
  assert.ok(links.length)
  for(const [label,url] of links){
   assert.ok(label)
   assert.equal(new URL(url).protocol,'https:')
   if(label==='Tokyo Metro')assert.match(url,/\/station\/[^/]+\/timetable\/index.html$/)
  }
 }
}
console.log('Official service link structures checked')
import {live} from './live.mjs'
globalThis.document={createElement:tag=>({tag,style:{},children:[],append(...children){this.children.push(...children)}})}
import {toeiStatus} from './live.mjs'
const tof=[{'@type':'odpt:TrainInformation','odpt:operator':'odpt.Operator:Toei','odpt:railway':'odpt.Railway:Toei.Oedo','dc:date':'2026-12-28T23:30:00+09:00','dct:valid':'2026-12-28T23:35:00+09:00','odpt:trainInformationText':{ja:'試験'}}]
const clock=Date.parse(tof[0]['dc:date'])
assert.equal(toeiStatus(tof,'Oedo',clock).text,'試験')
assert.equal(toeiStatus(tof,'Asakusa',clock),null)
assert.equal(toeiStatus(tof,'Oedo',clock+300000),null)
assert.equal(toeiStatus(tof,'Oedo',clock-12000),null)
for(const overrides of [{'dct:valid':'broken'},{'odpt:operator':'odpt.Operator:TokyoMetro'},{'odpt:trainInformationText':{ja:''}}])assert.equal(toeiStatus([{...tof[0],...overrides}],'Oedo',clock),null)
console.log('Toei operator, line and validity checks passed')
import {liftURL} from './live.mjs'
const metros=JSON.parse(readFileSync(new URL('jp.json',import.meta.url))).filter(r=>r.operator==='Tokyo Metro')
assert.ok(metros.length>=12)
for(const metro of metros){
 const link=liftURL(metro)
 assert.match(link,/^https:\/\/www\.tokyometro\.jp\/station\/[a-z-]+\/index\.html#evStopInfo$/)
 for(let lang=0;lang<5;lang++){
  const ui=document.createElement('div')
  const old=document.createElement
  document.createElement=tag=>Object.assign(old(tag),{setAttribute(){}})
  live(ui,{...metro,country:'JP'},lang)
  document.createElement=old
  const [summary,a,warning,guide]=ui.children[0].children
  assert.ok(summary.textContent.includes('Tokyo Metro'))
  assert.equal(a.href,link)
  assert.ok(warning.textContent)
  assert.ok(guide.textContent.includes('点検'))
 }
}
assert.equal(liftURL({...metros[0],operator:'JR East'}),null)
assert.equal(liftURL({...metros[0],source_url:'https://example.org/station/tokyo/index.html'}),null)
console.log('Tokyo Metro elevator checks',metros.length)
import {remaining,arrangement} from './live.mjs'
const alert={status:0,cur_time:stamp.curr_time,url:'https://www.mtr.com.hk/alert/alert_title_wap.html'}
assert.equal(arrangement(alert,now).until,now+54000)
for(const change of [{status:1},{url:'https://www.mtr.com.hk.invalid/alert/alert_title_wap.html'},{cur_time:undefined},{cur_time:'invalid'}]){
 assert.equal(arrangement({...alert,...change},now),null)
}
assert.equal(arrangement(alert,now+54000),null)
assert.equal(arrangement(alert,now-20000),null)
assert.equal(remaining(now,now,1),'')
assert.equal(remaining(now+60000,now,1),'1분 이내')
assert.equal(remaining(now+60001,now,1),'약 2분')
const create=document.createElement
document.createElement=tag=>Object.assign(create(tag),{setAttribute(){}})
let combinations=0
for(const station of rows.filter(s=>s.code))for(let lang=0;lang<5;lang++){
 const host=document.createElement('div')
 live(host,station,lang)
 const buttons=host.children.filter(c=>c.tag==='button')
 assert.equal(buttons.length,station.line.split(' · ').length)
 assert.match(host.children.at(-1).textContent,/MTR Corporation Limited .*HKSAR Government .*DATA.GOV.HK/)
 assert.match(host.children.at(-2).href,/service_hours_search\.php$/)
 assert.ok(remaining(now+30000,now,lang))
 combinations++
}
assert.equal(combinations,95)
console.log('HK controls, attribution, countdown and alert safety checks passed',combinations)
