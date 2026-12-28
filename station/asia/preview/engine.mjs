const norm=s=>String(s).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[\s·.-]/g,'')
function typo(a,b){
 if(a.length<5||Math.abs(a.length-b.length)>1)return false
 if(a.length<b.length)return typo(b,a)
 let i=0
 while(i<b.length&&a[i]===b[i])i++
 return a.slice(i+1)===b.slice(i+(a.length===b.length))
}
export function index(row){
 row.keys=[row.en,row.local,row.ko,row.code,row.line,row.city,row.country,row.operator,...row.aliases].filter(Boolean).map(norm)
 return row
}
export function search(rows,query,city){
 const q=norm(query.replace(/(\d+(?:-\d+)?)\s*번?\s*출구/g,'Exit$1'))
 return rows.filter(r=>!city||r.city===city).map(r=>[r,r.keys.slice(0,3).includes(q)?-1:r.keys.reduce((n,k)=>Math.min(n,k===q?0:k.startsWith(q)?1:k.includes(q)?2:typo(k,q)?3:4),4)])
 .filter(([,n])=>n<4).sort((a,b)=>a[1]-b[1]).map(([r])=>r)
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
