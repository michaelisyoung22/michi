// Run with Node.js. No API calls or browser dependencies.
process.chdir(__dirname);
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
let elements={};
const node=k=>elements[k]||(elements[k]={innerHTML:'',style:{setProperty(){}},dataset:{},value:'',classList:{toggle(){},add(){},remove(){}},setAttribute(){},addEventListener(){},append(){},querySelector(){return node('other')},focus(){},showModal(){},close(){},getBoundingClientRect(){return{width:390,height:350}}});
const context=vm.createContext({console,assert,navigator:{language:'ko'},fs,performance,Date,fetch:async()=>({ok:false}),requestAnimationFrame:()=>1,document:{querySelector:k=>k==='#seekride'?null:node(k),querySelectorAll:()=>[],addEventListener(){},getElementById:node,body:node('body'),documentElement:node('html')},matchMedia:()=>({matches:false,addEventListener(){}}),window:{addEventListener(){}},ResizeObserver:class{observe(){}},setTimeout:()=>0,clearTimeout(){}});
const src=['icons','data','translations','routing','maps','anchors','times','doors','plans','metro9','where','arrivals','journey','street','model','areas','plus','inventory','passages','hubs','field','app'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n').split('initSpace();routeExample();render(true);')[0]

vm.runInContext(src+String.raw`
let runCount=0
function buildCase(id,from,dest,easy,to){
 Object.assign(state,{id,from,dest,easy,tab:'transfer',dir:'',hub:'',exit:'',anchorKey:'',preference:easy?'elevator':'escalator',preferLine12:to||null,streetOnly:false,guiding:false,observed:null});
 const r=buildSteps();assert(r.length);journey();const j=r.map(s=>s.title+' '+s.body).join(' ');assert(!/undefined|NaN/.test(j));if(lang)assert(!/[가-힣]/.test(j),j)
 runCount++;
 return r
}
function levels(r){return r.filter(x=>x.stage==='rise').map(x=>x.from+'-'+x.to).join('|')}
for(lang=0;lang<4;lang++){
 let a=buildCase('0150','GTX','0151',false);assert.equal(levels(a),'B3-B2');assert(!a.some(s=>s.to==='B1'));
 a=buildCase('0150','GTX','0151',true);assert.equal(levels(a),'B3-B2|B2-B1|B1-B2')
 a=buildCase('0150','1','0311',false,'GTX');assert.equal(levels(a),'B2-B3');
 a=buildCase('0150','GTX','0425',true);assert.equal(levels(a),'B3-B2|B2-B1|B1-B2');
 a=buildCase('0311','GTX','2616',true);assert.equal(levels(a),'B8-B7|B7-B4|B4-B5')
 for(let k of ['SH','K']){
  a=buildCase('1953','GTX','1271',true,k);assert.equal(levels(a),'B8-B7|B7-2F|2F-3F|3F-1F');assert(a.some(s=>s.turn===1))
 }
 a=buildCase('1953','GTX','1954',true);assert.equal(levels(a),'B8-B7|B7-2F|2F-3F');assert(a.some(s=>s.turn===-1))
 a=buildCase('0339','GTX','1031',true);assert(a.some(s=>s.from==='B4'&&s.stage==='corridor'));
 a=buildCase('1512','GTX','4311',true);assert(a.some(s=>s.unit==='2268-773'))
 a=buildCase('1512','GTX','1860',true);assert(a.some(s=>s.unit==='2268-774'))
 a=buildCase('1863','GTX','1864',true);assert.equal(levels(a),'B4-B3|B3-B2|B2-B3')
 for(const id in GTX12)for(const l of S[id].l)for(const dest of nextIds(l,id))for(const easy of [true,false]){
 if(l==='GTX')for(const source of S[id].l.filter(x=>x!==l))buildCase(id,source,dest,easy,'GTX')
 else buildCase(id,'GTX',dest,easy,l)
 }
}
console.log('Specific routes ok',runCount)

const expectedGMP=[['A','4105','B3'],['A','3110','B4'],['9','4101','B4'],['9','4103','B3']];
for (const [from,dir,floor] of expectedGMP) {
  Object.assign(state,{id:'2513',from,dir,anchorKey:'',door:'',easy:true,exit:'1',tab:'exits',hub:'',observed:null});
  assert.equal(calcOrigin().floor,'');
  state.anchorKey=currentKey();
  assert.equal(calcOrigin().floor,floor);
  assert.equal(calcOrigin().index,-1);
}
for (const key of ['1953:SH','1953:K','1953:3','0150:GTX','0311:GTX','1917:1']) {
  const [id,l]=key.split(':');
  const want={'1953:SH':'1F','1953:K':'1F','1953:3':'3F','0150:GTX':'B3','0311:GTX':'B8','1917:1':''};
  assert.equal(floor12(id,l),want[key]);
}
let runs13=0;
for (const a of all) {
  Object.assign(state,{id:a.id,from:a.l[0],dir:'',anchorKey:'',door:'',tab:'exits',hub:'',exit:exitsOf(a)[0]||'',observed:null});
  for(lang=0;lang<4;lang++){
    const label=stationLevels13(a.id);
    if(lang)assert(!/[가-힣]/.test(label),label);
    for(const l of a.l)for(const dir of nextIds(l,a.id)){
      Object.assign(state,{from:l,dir,hub:''});
      for (const exit of exitsOf(a)) for (const preference of deviceTypes){
        Object.assign(state,{exit,preference,easy:preference==='elevator'});
        const list=buildSteps(),text=list.map(s=>s.title+' '+s.body).join('|');
        assert(list.length>0,a.id+' '+exit);
        assert(!/undefined|NaN|Infinity/.test(text),text);
        if(lang)assert(!/[가-힣]/.test(text),text);
        runs13++;
      }
    }
  }
}
console.log('Exit, line, direction, preference and language combinations',runs13);

`,context);
