import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {index} from './engine.mjs'
const rows=['HK'].flatMap(country=>JSON.parse(readFileSync(new URL(country.toLowerCase()+'.json',import.meta.url))).map(r=>index({...r,country})))
for (const row of rows) {
 for (const path of row.routes||[]) {
  assert.ok(path.steps.length>=2)
  assert.ok(path.steps.every(s=>typeof s==='string' && s.length))
  assert.match(path.source_url,/^https:\/\//)
  assert.ok(path.limitations)
 }
}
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
// No network requests, background polling or inline status buttons.
assert.doesNotMatch(readFileSync(new URL('live.mjs',import.meta.url),'utf8'),/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|setInterval|setTimeout)\b/)
const walk=node=>[node,...node.children.flatMap(walk)]
let linksChecked=0
for(const country of ['HK','JP','KR']){
 const stations=JSON.parse(readFileSync(new URL(country.toLowerCase()+'.json',import.meta.url)))
 for(const row of stations)for(let lang=0;lang<5;lang++){
  const ui=document.createElement('div')
  live(ui,{...row,country},lang)
  const tree=walk(ui)
  assert.equal(tree.some(n=>n.tag==='button'),false)
  const links=tree.filter(n=>n.tag==='a')
  if(country==='HK'){
   assert.equal(links.length,row.code?1:0,row.en)
   if(row.code)assert.equal(links[0].href,'https://www.mtr.com.hk/en/customer/services/service_hours_search.php')
  }else assert.ok(links.length,row.en)
  for(const link of links){
   assert.equal(link.target,'_blank')
   assert.equal(link.rel,'noopener noreferrer')
   assert.ok(link.textContent&&!link.textContent.includes('undefined'))
   assert.equal(new URL(link.href).protocol,'https:')
   if(country==='JP'&&row.operator==='JR East'&&row.source_url.includes('StationCd='))assert.match(link.href,/timetables\.jreast\.co\.jp/)
   linksChecked++
  }
 }
}
console.log('External station and timetable links, all languages',linksChecked)
