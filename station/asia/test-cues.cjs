// Run with Node.js. No API calls or browser dependencies.
process.chdir(__dirname);
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
let elements={};
const node=k=>elements[k]||(elements[k]={innerHTML:'',style:{setProperty(){}},dataset:{},value:'',classList:{toggle(){},add(){},remove(){}},setAttribute(){},addEventListener(){},append(){},querySelector(){return node('other')},focus(){},showModal(){},close(){},getBoundingClientRect(){return{width:390,height:350}}});
const context=vm.createContext({console,assert,navigator:{language:'ko'},fs,performance,Date,fetch:async()=>({ok:false}),requestAnimationFrame:()=>1,document:{querySelector:k=>k==='#seekride'?null:node(k),querySelectorAll:()=>[],addEventListener(){},getElementById:node,body:node('body'),documentElement:node('html')},matchMedia:()=>({matches:false,addEventListener(){}}),window:{addEventListener(){}},ResizeObserver:class{observe(){}},setTimeout:()=>0,clearTimeout(){}});
const src=['icons','data','translations','routing','maps','anchors','times','doors','plans','metro9','where','arrivals','journey','street','model','areas','plus','inventory','passages','hubs','field','app'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n').split('initSpace();')[0]

vm.runInContext(src+String.raw`
let checked=0, rows=0,marked=0
for(const key of Object.keys(V12.tours)){
 const [id,from,dir,line,dest]=key.split(':')
 if(!S[id]||!S[dest]||!S[dir])continue
 Object.assign(state,{id,from,dir,tab:'transfer',dest,preferLine12:line,anchorKey:'',easy:true,preference:'elevator',streetOnly:false})
 if(!leg12()||nextDir()!==dir)continue
 rows++
 for(lang=0;lang<5;lang++){
  const steps=buildSteps()
  steps.forEach((s,i)=>{
   if(!s.record12)return
   const view=interchangeView(steps,i,calcOrigin()),cue=transferCue(steps,i)
   assert(cue,key)
   assert.equal(cue.leg.ids[1],dest)
   assert.equal(cue.color,L[line][2])
   if(view){
    assert.equal(view.city,nm(S[dest]))
    assert.equal(view.color,cue.color)
    marked++
   }
   const text=cue.title+' '+cue.body
   assert(!/undefined|NaN|Infinity/.test(text),text)
   if(lang)assert(!/[가-힣]/.test(text),text)
   checked++
  })
 }
}
console.log('Transfer records',rows,'step labels',checked,'model labels',marked)
assert(rows&&marked)
`,context)
