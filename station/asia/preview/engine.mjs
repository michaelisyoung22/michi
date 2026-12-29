const norm=s=>String(s).replace(/(\d)-(?=\d)/g,'$1:').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[\s·.-]/g,'')
function typo(a,b){
 if(a.length<5||Math.abs(a.length-b.length)>1)return false
 if(a.length<b.length)return typo(b,a)
 let i=0
 while(i<b.length&&a[i]===b[i])i++
 return a.slice(i+1)===b.slice(i+(a.length===b.length))
}
const areas={
 KR:['South Korea','Korea','한국','대한민국','韓国','韩国','韓國','수도권'],
 JP:['Japan','일본','日本'],HK:['Hong Kong','홍콩','香港'],
 Tokyo:['도쿄','東京','东京'],Osaka:['오사카','大阪'],Kyoto:['교토','京都'],Fukuoka:['후쿠오카','福岡','福冈']
}
export function index(row){
 row.names=[row.en,row.local,row.ko].map(norm)
 if(row.country.toUpperCase()==='JP')row.names.push(norm(row.local+'駅'),norm(row.ko+'역'),norm(row.en+' Station'))
 row.keys=[...row.names,row.code,row.line,row.city,row.country,row.operator,...row.aliases,...(row.routes||[]).flatMap(p=>p.steps),
  ...(row.steps||[]),...(areas[row.country.toUpperCase()]||[]),...(areas[row.city]||[])].filter(Boolean).map(norm)
 return row
}
function rank(row,q){
 if(row.names.includes(q))return -1
 if(row.keys.includes(q))return 0
 if(/^exit[0-9:]+$/.test(q)&&row.country.toUpperCase()==='KR')return 4
 if(row.keys.some(k=>k.startsWith(q)))return 1
 if(row.keys.some(k=>k.includes(q)))return 2
 return /^[a-z]{5,}$/.test(q)&&row.names.some(k=>typo(k,q))?3:4
}
export function exitNumber(query){
 return query.match(/(?:exit|出口)\s*(\d+(?:-\d+)?)(?![\w-])/i)?.[1]||
  query.match(/(\d+(?:-\d+)?)\s*(?:번\s*출구|출구|番出口|号出口|號出口)/)?.[1]||''
}
export function search(rows,query,city){
 const input=query.trim().replace(/(\d+(?:-\d+)?)\s*(?:번\s*출구|출구|番出口|号出口|號出口)/g,' Exit$1').replace(/(?:exit|出口)\s*(?=\d)/gi,' Exit').trim()
 const parts=input.split(/\s+/).filter(Boolean).map(norm)
 const q=norm(input)
 const found=[]
 for(const r of rows){
  if(city&&r.city!==city)continue
  let score=rank(r,q)
  if(score>=3&&parts.length>1&&parts.every(k=>rank(r,k)<4))score=2
  if(score<4)found.push([r,score])
 }
 // Keep shared codes across operators, without unrelated substring hits.
 if(/^[a-z]{3}$|^[a-z]+[0-9]+$/.test(q)){
  const hasCode=([r])=>norm(r.code||"").split("/").includes(q)
  if(found.some(hasCode))return found.filter(pair=>hasCode(pair)||pair[0].names.includes(q)).sort((a,b)=>a[1]-b[1]).map(([r])=>r)
 }
 return found.sort((a,b)=>a[1]-b[1]).map(([r])=>r)
}
// Directed graph. Missing proof never authorizes a step-free connection.
export function route(edges,start,end,mode='steps'){
 const dist=new Map([[start,0]]),prev=new Map(),open=new Set([start])
 while(open.size){
  const u=[...open].reduce((a,b)=>dist.get(a)<dist.get(b)?a:b)
  open.delete(u)
  if(u===end){
   const path=[]
   for(let v=end;v!==start;v=prev.get(v).from)path.unshift(prev.get(v))
   return path
  }
  for(const e of edges){
   if(e.from!==u||e.closed||e.blocked||e.outOfService||!e.source||!['official','cross','partial'].includes(e.status))continue
   if(['wheelchair','stepFree'].includes(mode)&&(e[mode]!==true||e.status==='partial'||['stairs','staircase','escalator'].includes(e.type)||e.stepFree===false))continue
   const cost=mode==='fast'?e.seconds:mode==='short'?e.meters:
    mode==='gates'?Number(e.gate):mode==='luggage'?({lift:1,stairs:20}[e.type]??3):
    ['lift','escalator','underground'].includes(mode)&&e.type!==mode?3:1
   if(!Number.isFinite(cost)||cost<0)continue
   const d=dist.get(u)+cost
   if(d<(dist.get(e.to)??Infinity)){dist.set(e.to,d);prev.set(e.to,e);open.add(e.to)}
  }
 }
 return null
}
export function seoul(lift){
 const edge=(from,to,type,floor)=>({from,to,type,floor,source:'../SOURCES.md',status:'partial',gate:type==='gate'})
 return route([edge('X106','B2','escalator','B3 → B2'),edge('B2','passage','underground','B2'),
 edge('X106','hall','lift','B3 → B2'),edge('hall','B1','lift','B2 → B1'),
 edge('B1','tap','gate','B1'),edge('tap','platform','lift','B1 → B2'),edge('passage','gate','gate','B2'),edge('gate','platform','platform','B2')],'X106','platform',lift?'lift':'escalator')
}

// Only join shared segments documented for a specific station. Generic lift
// labels can denote different shafts even within one concourse.
export function walkingGraph(station){
 const edges=[],paths=new Map()
 for(const d of [-1,...(station.routes||[]).keys()]){
  const plan=station.routes?.[d]||station
  if(!plan.steps?.length)continue
  const nodes=plan.steps.map((label,i)=>{
   const common=station.code==='M16'&&plan.steps[2]===station.steps[2]&&i<=2&&label===station.steps[i]&&
    plan.steps.slice(0,i).every((s,j)=>s===station.steps[j])
   return {id:common?'north-'+i:d+'-'+i,label}
  })
  paths.set(d,nodes)
  for(let i=1;i<nodes.length;i++){
   const {id:to,label}=nodes[i]
   const from=nodes[i-1].id
   if(edges.some(e=>e.from===from&&e.to===to))continue
   edges.push({from,to,label,source:plan.source_url,status:'partial',
    gate:/改札|gate\b/i.test(label)?true:null,
    type:/エレベーター|リフト/.test(label)?'lift':'checkpoint',
    floor:label.match(/\b(?:B?\d+F|L\d+)\b/)?.[0]||null})
  }
 }
 return {paths,edges}
}
export function checkpoints(graph,d,start=0){
 const nodes=graph.paths.get(d)
 if(!nodes?.[start])return []
 const path=route(graph.edges,nodes[start].id,nodes.at(-1).id)
 return path?[nodes[start].label,...path.map(e=>e.label)]:[]
}
