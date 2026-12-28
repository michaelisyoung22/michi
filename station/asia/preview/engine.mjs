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
 JP:['Japan','일본','日本'],HK:['Hong Kong','홍콩','香港'],SG:['Singapore','싱가포르','新加坡'],
 Tokyo:['도쿄','東京','东京'],Osaka:['오사카','大阪'],Kyoto:['교토','京都'],Fukuoka:['후쿠오카','福岡','福冈']
}
export function index(row){
 row.names=[row.en,row.local,row.ko].map(norm)
 row.keys=[...row.names,row.code,row.line,row.city,row.country,row.operator,...row.aliases,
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
   if(e.from!==u||e.closed||!e.source||!['official','cross','partial'].includes(e.status))continue
   if(['wheelchair','stepFree'].includes(mode)&&(!e[mode]||e.status==='partial'||e.type==='stairs'))continue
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
