// Run with node station/asia/audit/check.mjs. The reference algorithm is offline.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {route,walkingGraph,checkpoints} from '../preview/engine.mjs'
import {sign} from '../preview/signs.mjs'

const here=path=>new URL(path,import.meta.url)
const hash=path=>createHash('sha256').update(readFileSync(here(path))).digest('hex')
const pin='7f5721e77332370a71314f1536b8c552f4f9dbd99bbc6c5aa10df3253eacfd5c'
assert.equal(hash('dijkstra.js'),pin,'참조 라이브러리 변경 확인 필요')
const {default:dijkstra}=await import('./dijkstra.js')
const sourceFields=['source_url','source_provider','source_type','license','retrieved_at','verified_at','effective_date','confidence_level','verification_status','limitations']
const hasText=x=>typeof x==='string' && !!x.trim()
const records=['jp','hk','sg'].map(name=>{
 const path='../preview/'+name+'.json'
 return [name.toUpperCase(),JSON.parse(readFileSync(here(path))),hash(path)]
})
const report={engine:hash('../preview/engine.mjs'),signs:hash('../preview/signs.mjs'),countries:{}}
const sourceHosts=new Set()
const identifiers=new Set()

// Check the safety-bearing portion of signage, not complete translation quality.
const rules=[
 [/左/,[/left/i,/왼|좌/,/左/,/左/]],
 [/右/,[/right/i,/오른|우/,/右/,/右/]],
 [/渡る|渡って/,[/cross/i,/건너/,/过/,/過|斑馬線/]],
 [/改札外/,[/outside/i,/밖/,/外/,/外/]],
 [/EVなし/,[/no elevator|no lift/i,/없/,/没有|无/,/沒有|無/]],
 [/終車時/,[/last train/i,/막차/,/末班/,/尾班|末班/]],
 [/24:20/,[/next day/i,/다음 날/,/次日/,/翌日/]]
]
function safetyWords(label,variants,counts){
 for(const [match,required] of rules){
  if(!match.test(label))continue
  for(const [i,lang] of [0,1,3,4].entries()){
   assert.match(variants[lang],required[i],label+' → '+variants[lang])
   counts.safetyWords++
  }
 }
 if(label.includes('通過（EVなし）')){
  const motion=[/pass|continue|skip|go past/i,/지나|통과/,/经过|路过|越过|走过|绕过/,/經過|路過|越過|走過|繞過/]
  if([0,1,3,4].some((l,i)=>!motion[i].test(variants[l])))counts.review.add(label)
 }
}

function verifyStation(station,country,counts){
 const title=[country,station.city,station.operator,station.en,station.code].join(' / ')
 assert(!identifiers.has(title),title+' 중복 역')
 identifiers.add(title)
 for(const key of sourceFields)assert(Object.hasOwn(station,key),title+' '+key)
 const plans=new Map()
 if(station.steps?.length)plans.set(-1,station)
 for(const [i,p] of (station.routes||[]).entries())plans.set(i,p)
 const graph=walkingGraph(station)
 assert.equal(graph.paths.size,plans.size,title)
 if(!plans.size){
  assert.equal(graph.edges.length,0,title)
  return
 }
 counts.guidedRows++
 counts.names.add(station.city+' / '+station.en)
 counts.routes+=plans.size
 const labels=new Map(),transitions=new Map(),expectedPaths=new Set()
 const nodeKeys=new Map()
 const id=node=>{
  // Never let untrusted strings become object keys in the reference library.
  if(!nodeKeys.has(node))nodeKeys.set(node,'n'+nodeKeys.size)
  return nodeKeys.get(node)
 }
 const key=(a,b)=>id(a)+'-'+id(b)
 for(const [d,p] of plans){
  const context=title+' #'+d
  assert(Array.isArray(p.steps)&&p.steps.length>1,context+' 경유지 부족')
  assert(p.steps.every(hasText),context+' 표지 누락')
  assert(!expectedPaths.has(JSON.stringify(p.steps)),context+' 중복 동선')
  expectedPaths.add(JSON.stringify(p.steps))
  const src=new URL(p.source_url)
  assert.equal(src.protocol,'https:',context+' 출처')
  sourceHosts.add(src.hostname)
  assert(hasText(p.limitations),context+' 한계 누락')
  if(p.floors){
   assert.equal(p.floors.length,p.steps.length,context+' 층 배열 길이')
   assert(p.floors.every(x=>x===null||hasText(x)),context+' 층 형식')
  }
  if(p.steps.some(s=>/\d:\d\d/.test(s)))counts.hours.push([station.en,d])
  const nodes=graph.paths.get(d)
  assert.deepEqual(nodes.map(n=>n.label),p.steps,context)
  assert.equal(new Set(nodes.map(n=>n.id)).size,nodes.length,context+' 순환')
  for(const [i,node] of nodes.entries()){
   const {id:raw,label}=node
   assert.equal(checkpoints(graph,d,i).join('\n'),p.steps.slice(i).join('\n'),context+' 재출발')
   counts.starts++
   const variants=Array.from({length:5},(_,l)=>sign(label,l))
   assert(variants.every(hasText),context+' 빈 번역')
   if(country==='JP')safetyWords(label,variants,counts)
   if(variants.every(v=>v===label))counts.original.add(label)
   if(labels.has(raw)){
    // Only the approved Umeda platform 1 / northern branch prefix is shared.
    assert(station.operator==='Osaka Metro'&&station.code==='M16'&&i<3,context+' 임의 합류')
    assert.deepEqual(station.steps.slice(0,i+1),p.steps.slice(0,i+1),context)
    assert.equal(labels.get(raw),label,context)
   }
   labels.set(raw,label)
   if(i){
    assert.notEqual(label,p.steps[i-1],context+' 연속 중복')
    const k=key(nodes[i-1].id,raw)
    if(!transitions.has(k))transitions.set(k,new Set())
    transitions.get(k).add(p.source_url)
   }
  }
 }
 assert.equal(graph.edges.length,transitions.size,title+' 연결 수')
 const seen=new Set()
 for(const edge of graph.edges){
  const k=key(edge.from,edge.to)
  assert(!seen.has(k)&&transitions.get(k)?.has(edge.source),title+' 출처 없는 연결')
  seen.add(k)
  assert.equal(edge.label,labels.get(edge.to),title)
  assert.equal(edge.status,'partial',title+' 검증 등급 상향 검토 필요')
  assert(!edge.wheelchair&&!edge.stepFree,title+' 접근성 단정')
  if(/EVなし|no (lift|elevator)/i.test(edge.label))assert.notEqual(edge.type,'lift',title)
 }
 counts.edges+=graph.edges.length
 counts.nodes+=labels.size
 // All ordered pairs, including unreachable pairs across separate platforms.
 const adjacency={}
 for(const e of graph.edges)(adjacency[id(e.from)]??={})[id(e.to)]=1
 for(const from of labels.keys()){
  const pred=dijkstra.single_source_shortest_paths(adjacency,id(from))
  for(const to of labels.keys()){
   if(from===to)continue
   const reference=pred[id(to)]?dijkstra.extract_shortest_path_from_predecessor_list(pred,id(to)):null
   const actual=route(graph.edges,from,to)
   assert.deepEqual(actual?[id(from),...actual.map(e=>id(e.to))]:null,reference,title+' 방향·단절')
   counts.pairs++
  }
 }
 // Change one edge at a time. Only documented prefixes may affect other paths.
 for(const [d,nodes] of graph.paths){
  const start=nodes[0].id,end=nodes.at(-1).id
  for(const mode of ['wheelchair','stepFree','short','fast']){
   assert.equal(route(graph.edges,start,end,mode),null,title+' '+mode)
   counts.rejections++
  }
  const used=new Set(nodes.slice(1).map((n,i)=>key(nodes[i].id,n.id)))
  for(const e of graph.edges){
   const expected=used.has(key(e.from,e.to))?[]:plans.get(d).steps
   for(const patch of [{closed:true},{source:null},{status:'unknown'}]){
    const modified=graph.edges.map(edge=>edge===e?{...edge,...patch}:edge)
    assert.deepEqual(checkpoints({...graph,edges:modified},d),expected,title+' 장애 격리')
    counts.simulations++
   }
  }
 }
}
for(const [country,rows,sha256] of records){
 const c={sha256,rows:rows.length,guidedRows:0,names:new Set(),routes:0,edges:0,nodes:0,starts:0,pairs:0,rejections:0,simulations:0,safetyWords:0,review:new Set(),original:new Set(),hours:[]}
 for(const r of rows)verifyStation(r,country,c)
 report.countries[country]={...c,review:[...c.review],names:c.names.size,original:[...c.original].sort()}
}
report.sourceHosts=[...sourceHosts].sort()
const result=JSON.stringify(report,null,2)+'\n'
if(process.argv.includes('--write'))writeFileSync(here('result.json'),result)
else assert.equal(readFileSync(here('result.json'),'utf8'),result,'입력 또는 결과 변경. 검토 후 --write 실행')
for(const [country,c] of Object.entries(report.countries))console.log(country,JSON.stringify({...c,sha256:undefined,original:c.original.length}))
const all=Object.values(report.countries)
const sum=k=>all.reduce((n,c)=>n+c[k],0)
const fields=['rows','guidedRows','names','routes','nodes','edges','starts','pairs','simulations','rejections','safetyWords']
const table=(name,values)=>'| '+name+' | '+values.join(' | ')+' |'
const markdown=[
 '# 해외 표지 경로 검사 결과',
 '',
 '참조 최단 경로와 Michi 경로의 방향 및 연결성 비교를 통과했다. 실제 역사 개방 상태와 보행 안전은 현장에서 확인해야 한다.',
 '',
 '| 국가·지역 | 등록 행 | 경로 보유 행 | 경로 보유 역명 | 표지 경로 | 노드 | 연결 | 재출발 | 방향별 쌍 | 장애 모의 | 근거 부족 거부 | 번역 단서 |',
 '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
 ...Object.entries(report.countries).map(([name,c])=>table(name,fields.map(k=>c[k]))),
 table('합계',fields.map(sum)),
 '',
 '## 추가 확인 대상',
 '',
 ...Object.entries(report.countries).map(([name,c])=>'- '+name+'에서 모든 언어가 원문과 같은 고유 표지는 '+c.original.length+'개다.'),
 '',
 '이 숫자에는 고유명사와 현지 표지 원문도 포함한다. 자동으로 번역 누락으로 분류하지 않는다. 목록은 result.json의 original에 있다.',
 '',
 ...all.flatMap(c=>c.review.map(label=>'- 번역에 입구를 지나치는 동작까지 전달되는지 확인한다. 원문은 '+label+'이다.')),
 '',
 '시간 문구를 포함한 경로는 '+all.flatMap(c=>c.hours.map(([en,d])=>en+' ('+d+')')).join(', ')+'이다. 실제 운영 시간과 임시 통제를 확인해야 한다. 괄호 안의 -1은 기본 안내, 0 이상은 routes 배열의 위치다.',
 ''
].join('\n')
if(process.argv.includes('--write'))writeFileSync(here('RESULT.md'),markdown)
else assert.equal(readFileSync(here('RESULT.md'),'utf8'),markdown,'요약 문서 변경 확인 필요')
