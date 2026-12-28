const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(__dirname)
const ctx={console,assert}
const source=['data','translations','routing','destinations'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')
vm.runInNewContext(source+`
const move=MichiDestinations.directions
const id=(n,l)=>all.find(a=>a.n===n&&a.l.includes(l)).id
function check(l,start,end,expected){
 const paths=move(id(start,l),l,id(end,l))
 assert.deepEqual([...new Set(paths.map(p=>S[p.ids[1]].n))],expected)
}
check('3','연신내','고속터미널',['불광'])
check('1','구로','인천',['구일'])
check('1','구로','수원',['가산디지털단지'])
check('5','강동','마천',['둔촌동'])
check('5','강동','하남검단산',['길동'])
check('2','강남','역삼',['역삼','교대'])
check('2','강남','신정네거리',[])
check('6','연신내','응암',['구산'])
check('6','응암','연신내',['역촌'])
check('GTX','서울역','동탄',[])
check('9','김포공항','고속터미널',['공항시장'])
check('A','서울역','인천공항2터미널',['공덕'])
assert.equal(move('bad','1','0150').length,0)
assert.equal(move('0150','1','0150').length,0)
let count=0
for(const [from,edges] of Object.entries(outgoing)){
 const checked=new Set()
 for(const edge of edges){
  const key=edge.l+':'+edge.to
  if(checked.has(key))continue
  checked.add(key)
  const legs=move(from,edge.l,edge.to)
  for(const r of legs){
   assert.ok(edges.includes(r))
   assert.equal(r.from,from)
   assert.equal(r.l,edge.l)
   assert.equal(r.to,edge.to)
   assert.equal(new Set(r.ids).size,r.ids.length)
   for(let i=1;i<r.ids.length;i++)assert.ok(neighbours[r.ids[i-1]][r.l].has(r.ids[i]))
   count++
  }
 }
}
console.log(count,'direct service directions checked')
`,ctx)
