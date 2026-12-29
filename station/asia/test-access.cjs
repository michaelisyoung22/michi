const assert=require('node:assert/strict')
require('./access.js')
const {words,instruction}=MichiAccess
assert.equal(words('B2F',1),'지하 2층')
assert.equal(words('B12a',1),'B12a')
assert.equal(words('4-2',1),'4 다시 2')
for(let l=0;l<5;l++){
 const text=instruction(l,{index:2,total:6,from:'B4F',to:'B2F',lift:true})
 assert(!/B\d|undefined|→|NaN/.test(text))
 assert(text.includes('4')&&text.includes('2'))
}
const fs=require('node:fs'),vm=require('node:vm')
const {leg,model}=require('./tour.mjs')
process.chdir(__dirname)
let elements={};
const node=k=>elements[k]||(elements[k]={innerHTML:'',style:{setProperty(){}},dataset:{},value:'',classList:{toggle(){},add(){},remove(){}},setAttribute(){},addEventListener(){},append(){},querySelector(){return node('other')},focus(){},showModal(){},close(){},getBoundingClientRect(){return{width:390,height:350}}});
const context=vm.createContext({console,assert,navigator:{language:'ko'},fs,performance,Date,fetch:async()=>({ok:false}),requestAnimationFrame:()=>1,document:{querySelector:k=>k==='#seekride'?null:node(k),querySelectorAll:()=>[],addEventListener(){},getElementById:node,body:node('body'),documentElement:node('html')},matchMedia:()=>({matches:false,addEventListener(){}}),window:{addEventListener(){}},ResizeObserver:class{observe(){}},setTimeout:()=>0,clearTimeout(){}});
const src=['icons','data','translations','routing','maps','anchors','times','doors','plans','metro9','where','arrivals','journey','street','model','areas','plus','inventory','passages','hubs','field','app'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n').split('initSpace();')[0]
let count=0,diagrams=0,spoken=0
context.MichiAccess=MichiAccess
context.checkSpeech=text=>{assert(text&&!/undefined|NaN|Infinity/.test(text),text);spoken++}
context.testLeg=(steps,id,from,to)=>{
 const start=steps.findIndex(s=>s.record12)
 if(start<0)return
 const part=leg(steps,start)
 if(!part.length)return
 const {route}=model(part,{id,from,to})
 assert.equal(route.stops.length,part.length+1)
 for(let k=1;k<route.stops.length;k++){
  assert(route.stops[k]>route.stops[k-1])
  assert(route.at(route.position(k)).every(Number.isFinite))
 }
 if(route.diagram)diagrams++
 count++
}
vm.runInContext(src+`
announce=(text)=>checkSpeech(text)
for(const key of Object.keys(V12.tours)){
 const [id,from,dir,line,dest]=key.split(':')
 if(!S[id]||!S[dest]||!S[dir])continue
 Object.assign(state,{id,from,dir,tab:'transfer',dest,preferLine12:line,anchorKey:'',easy:true,preference:'elevator',streetOnly:false})
 if(!leg12()||nextDir()!==dir)continue
 lang=0;const steps=buildSteps();testLeg(steps,id,from,line)
 const i=steps.findIndex(s=>s.record12)
 if(i>=0){
  state.guiding=true;state.step=i;for(lang=0;lang<5;lang++)speak('',true);state.guiding=false
 }
}`,context)
console.log({count,diagrams,spoken})
assert(diagrams>0)
