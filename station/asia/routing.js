// Network snapshot. A ride ends at a station where a new service may be taken.
const outgoing={},neighbours={};
function register(l,ids,branch,ring=false) {
 const stops=ring?ids.slice(0,-1):ids;
 stops.forEach((sid,i)=>{
  const onward=ring?stops.slice(i).concat(stops.slice(0,i)):stops.slice(i);
  if(onward.length<2)return;
  const dests=neighbours[sid]??={};(dests[l]??=new Set()).add(onward[1]);
  const seen=new Set([sid]);
  for(let j=1;j<onward.length;j++){
   const to=onward[j];if(seen.has(to))continue;seen.add(to);
   (outgoing[sid]??=[]).push({l,from:sid,to,ids:onward.slice(0,j+1),count:j,branch,terminal:ring?null:onward.at(-1)});
  }
 })
}
for(const [l,ids,oneWay,branch] of DB.services){
 if(l==='6')continue;
 const ring=ids[0]===ids.at(-1);
 register(l,ids,branch,ring);
 if(!oneWay)register(l,[...ids].reverse(),branch,ring)
}
const six=DB.services.filter(a=>a[0]==='6');
const trunk=six.find(a=>!a[2])[1],loop=six.find(a=>a[2])[1];
register('6',trunk.concat(loop.slice(1),[...trunk].reverse().slice(1)),'응암순환');
function shortest(from,to,edges) {
 if(from===to)return [];
 const best=new Map([[from,0]]),prev=new Map(),q=[[0,from]];
 while(q.length){
  q.sort((a,b)=>b[0]-a[0]);const [score,id]=q.pop();if(score!==best.get(id))continue;
  if(id===to){const p=[];let i=to;while(i!==from){const v=prev.get(i);if(!v)return null;p.unshift(v[1]);i=v[0]}return p}
  for(const [end,cost,edge] of edges(id)){
   const score2=score+cost;
   if(score2<(best.get(end)??Infinity)){best.set(end,score2);prev.set(end,[id,edge]);q.push([score2,end])}
  }
 }
 return null
}
const railMemo=new Map();
function railPath(id,to,platform='',easy=false){
 const key=[id,to,platform,easy].join('/');
 if(!railMemo.has(key))railMemo.set(key,shortest(id,to,i=>(outgoing[i]||[]).map(r=>[r.to,r.count+((i!==id||platform&&platform!==r.l)?easy?10:5:0),r])));
 return railMemo.get(key)
}
function underground(a,src,to){
 if(!src||!to||src===to||!a.match?.[src]||!a.match?.[to])return null;
 const walk={};for(const [x,y,len,p] of a.walk){
  (walk[x]??=[]).push([y,len,{len,p}]);(walk[y]??=[]).push([x,len,{len,p:[...p].reverse()}]);
 }
 return shortest(a.match[src],a.match[to],id=>walk[id]||[])
}
function distance(a,b){return Math.round(Math.hypot((a[0]-b[0])*111195,(a[1]-b[1])*111195*Math.cos((a[0]+b[0])*Math.PI/360)))}
function metres(d){return d<1000?d+' m':(d/1000).toFixed(1)+' km'}
const floorOf=k=>({'6':'B5','3':'B2',GTX:'B8',hall:'B1'})[k]||'';
const srcText=(a,src)=>src.startsWith('e:')?exitName(src.slice(2)):src==='hall'?t('hall'):lineName(src)+' '+t('platform');
const exitsOf=a=>Object.keys(a.ex).sort((x,y)=>x.localeCompare(y,'en',{numeric:true}));
const originExit=()=>state.from.startsWith('e:')?state.from.slice(2):null;
const onPlatform=()=>state.from!=='hall'&&!originExit();
const rides=()=>leg12()?[leg12()]:railPath(state.id,state.dest,onPlatform()?state.from:'',state.easy);
function branchCheck(r){
 let note='';
 if(r.l==='6'&&r.from===Y)note=tr('응암순환 단방향 · 구산 쪽만 운행','One-way Eungam loop · Gusan only','鷹岩循環は亀山方面のみ','鹰岩环线单向行驶，仅往龟山');
 if(r.terminal&&['1','5','K'].includes(r.l)){
 const groups=DB.services.filter(a=>a[0]===r.l&&a[1].includes(r.from)&&a[1].includes(r.to));
 if(groups.length===1)note=tr('분기 확인','Check branch','分岐を確認','确认支线')+' · '+nm(S[r.terminal])+' '+t('direction').replace('toward','direction')
 }
 if(r.l==='2'&&r.branch!=='순환')note=tr(r.branch,'Branch line','支線','支线')+' · '+nm(S[r.terminal]);
 return note
}
function buildSteps(){return streetGuard(enhance12(passageSteps(doorSteps(basicSteps()))))}
function basicSteps(){
 const a=S[state.id],n=state.exit,src=state.from,items=[],y=a.id===Y;
 const add=(symbol,title,body,target=null,extra={})=>items.push({symbol,title,body,target,...extra});
 const seek=tr('표지판을 따라가세요.','Follow the signs.','案内に従ってください。','请按指示牌前进。');
 if(state.tab==='transfer'){
  const legs=rides()||[];
  legs.forEach((r,i)=>{
   const change=i>0||onPlatform()&&src!==r.l;
   if(change)add('arrow-right-left',nm(S[r.from])+' · '+lineName(r.l)+' '+t('change'),(r.from===Y?floorOf(r.l)+' · ':'')+(state.easy?t('checkLift'):seek),r.from===Y?r.l:null,{leg:i});
   add('train-front',t('nextstop')+' · '+nm(S[r.ids[1]]),lineName(r.l)+' → '+nm(S[r.to])+' · '+r.count+t('stops')+'\n'+(branchCheck(r)||t('short')),r.from===Y?r.l:null,{leg:i});
   add('flag',nm(S[r.to],true)+' · '+t('alight'),i===legs.length-1?(state.destinationPOI?exitName(state.destinationPOI[0])+' · '+poiLabel(state.destinationPOI):t('arrive')):lineName(legs[i+1].l)+' '+t('change'),r.to===Y? r.l:null,{leg:i})
  });return items
 }
 if(!n)return items;
 if(onPlatform()){
  const way=state.easy?t('lift'):y&&src==='6'?t('escalator'):t('hall');
  if(y&&src==='GTX')add('arrow-up-to-line','B8 → B7 · GTX-A',tr('B7 대합실에서 3·6호선 환승 표지를 찾으세요.','At B7, look for Line 3 and 6 transfer signs.','地下7階で3・6号線の乗換案内を確認。','在B7站厅查找3、6号线换乘标志。'),'GTX');
  const full=y?(src==='GTX'?'B7':floorOf(src))+' → B1 · '+way:lineName(src)+' · '+way;
  add(state.easy?'lift':'arrow-up-to-line',full,state.easy?(y&&src!=='GTX'?tr('대합실 방향 엘리베이터를 찾아 B1로 올라가세요.','Take the elevator to the B1 concourse.','エレベーターでB1の改札階へ。','乘电梯到B1站厅。'):t('checkLift')):tr('나가는 곳 표지를 따라 대합실로 이동하세요.','Follow the Exit signs to the concourse.','出口の案内に従い改札階へ。','按出口指示前往站厅。'),src);
  add('credit-card',t('tap'),t('taphelp'),'hall',{card:true});
 }else if(originExit()){
  const p=underground(a,originExit(),n);
  add('signpost',srcText(a,src)+' → '+exitName(n),p?'≈ '+Math.round(p.reduce((v,x)=>v+x.len,0))+' m · '+t('approx'):t('only'),src)
 }
 const lift=a.lift.includes(n);
 const near=Object.values(a.nearLift||{}).find(v=>v[0]===n);
 add('exit',tr(exitName(n)+' 방면','Follow Exit '+n+' signs',exitName(n)+'方面',exitName(n)+'方向'),[exitName(n),poiLabel(state.poi)].filter(Boolean).join(' · ')+' — '+seek,'e:'+n);
 add(lift&&state.easy?'lift':'flag',exitName(n)+(lift&&state.easy?' · '+t('lift'):''),state.easy?(lift?t('checkLift'):near?t('lift')+' · '+t('away')+' ≈ '+near[1]+' m. '+t('checkLift'):t('avoid')):t('notice'),'e:'+n,{streetUnknown:state.easy});
 return items
}

// These names refer to the line badge, not paint on the station floor.
function lineShade(l){
 const shades={
  1:['파란색','Blue','青','蓝色'],2:['초록색','Green','緑','绿色'],3:['주황색','Orange','オレンジ','橙色'],
  4:['하늘색','Sky blue','水色','天蓝色'],5:['보라색','Purple','紫','紫色'],6:['갈색','Brown','茶色','棕色'],
  7:['올리브색','Olive','オリーブ色','橄榄绿'],8:['분홍색','Pink','ピンク','粉色'],9:['금색','Gold','金色','金色'],
  B:['노란색','Yellow','黄色','黄色'],S:['빨간색','Red','赤','红色'],K:['옥색','Jade','青緑','青绿色'],
  A:['청록색','Teal','青緑','蓝绿色'],GTX:['보라색','Purple','紫','紫色']
 }
 return shades[l]?tr(...shades[l]):''
}
function transferCue(steps,index){
 const s=steps[index]
 if(state.tab!=='transfer'||!s)return null
 const leg=rides()?.[s.leg??0]
 if(!leg||!S[leg.ids[1]])return null
 if(s.symbol==='flag'){
  const station=nm(S[leg.to],true),floor=localDetail(floor12(leg.to,leg.l))
  const direction=[lineName(leg.l),floor,t('platform')].filter(Boolean).join(' · ')
  return {title:s.title,body:direction+' · '+s.body,direction,station,floor,color:L[leg.l][2],leg,alight:true}
 }
 const next=nm(S[leg.ids[1]]),line=lineName(leg.l),label=[lineShade(leg.l),line].filter(Boolean).join(' ')
 const toward=tr(next+' 방면','Toward '+next,next+'方面',next+'方向')
 const direction=label+' · '+toward
 const check=tr('다음 역이 '+next+'인지 확인하세요.','Check that the next stop is '+next+'.','次の駅が'+next+'か確認してください。','请核对下一站是否为'+next+'。')
 const follow=tr(label+' 환승 표지를 따라가세요.','Follow transfer signs for '+label+'.',label+'の乗換表示に従ってください。','请跟随'+label+'换乘标志。')
 let title=s.title,body=s.body
 const after=steps[index+1]
 if(s.symbol==='train-front'&&!s.anchor12){
  title=direction
  const stop=nm(S[leg.to],true)
  const off=tr(stop+' 하차','Get off at '+stop,stop+'で下車','在'+stop+'下车')
  body=check+' '+leg.count+t('stops')+' · '+off+'\n'+(branchCheck(leg)||t('short'))
 }else if(s.simpleMark==='platform'){
  title=[s.from,toward,t('platform')].filter(Boolean).join(' · ')
  body=check
 }else if(s.simpleMark==='passage'){
  title=direction
  body=tr('통로를 따라가며 '+toward+' 표지를 확인하세요.','In the passage, look for signs toward '+next+'.','連絡通路で'+toward+'の表示を確認。','在换乘通道内确认'+toward+'标志。')
 }else if(s.simpleMark==='hall'){
  if(after?.kind==='elevator'){
   title=line+' · '+hall12()
   body=tr(toward+' 승강장으로 가는 엘리베이터를 찾으세요.','Find the platform lift toward '+next+'.',toward+'のホーム行きエレベーターを探してください。','请找到通往'+toward+'站台的电梯。')
  }else body=follow+' '+toward
 }else if(s.simpleMark==='lift'&&s.to){
  body=tr(s.to+'에서 내려 '+toward+' 표지를 확인하세요.','Get off at '+s.to+'. Look for signs toward '+next+'.',s.to+'で降りて'+toward+'の表示を確認。','在'+s.to+'下电梯，确认'+toward+'标志。')
 }else if(s.symbol==='arrow-right-left'&&!s.stage){
  title=direction
  body=follow+' '+s.body
 }
 return {title,body,direction,color:L[leg.l][2],leg}
}

// Only compare like records. A nearby map POI can be an internal lift.
function streetOptions(a,n){
 const valid=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)
 const origin=a.ex[n]
 const rank=p=>valid(origin)&&valid(p)?distance(origin,p):null
 const exits=a.lift.map(exit=>({exit,m:rank(a.ex[exit])}))
 const points=(a.elev||[]).flatMap((p,i)=>valid(p)?[{i,m:rank(p),near:a.nearLift?.[i]?.[0]}]:[])
 const order=(x,y)=>(x.m??Infinity)-(y.m??Infinity)
 return {exits:exits.sort(order),points:points.sort(order)}
}
const streetWarning=()=>tr('개찰구를 나가기 전 직원에게 계단 없는 길을 확인하세요.','Ask staff for a step-free route before leaving the gates.','改札を出る前に段差のない経路を係員に確認してください。','出闸前请向工作人员确认无台阶路线。')
const mapGap=m=>m==null?'':tr('출구 간 직선 약 ','Straight line between exits ≈ ','出口間の直線約 ','出口间直线约 ')+metres(m)
const streetKey=()=>[state.id,state.exit,state.from,state.altLift].join('/')
function streetGuard(steps){
 if(!state.easy||state.tab!=='exits'||!state.exit||building()||!steps.length)return steps
 const uncertain=steps.some(s=>s.stage==='check'||s.stage==='outside'&&s.kind!=='elevator'||s.streetUnknown||s.passage)
 if(!uncertain){
  if(steps.at(-1)?.stage==='finish'&&!state.preview&&state.streetConfirmed!==streetKey()){
   return [...steps.slice(0,-1),{stage:'streetCheck',symbol:'lift',title:steps.at(-1).title,
    body:tr('실제로 지상에 도착했나요? 아직 지하라면 승강기 위치를 확인하세요.','Are you at street level? If still below ground, check lift locations.','地上に着きましたか？地下ならエレベーターの位置を確認してください。','您已到地面吗？如仍在地下，请确认电梯位置。')}]
  }
  return steps
 }
 const a=S[state.id],n=state.exit,{exits,points}=streetOptions(a,n)
 const override=state.guiding&&state.liftReview?.key===a.id+':'+n?state.liftReview.target:''
 const best=override.startsWith('lift')?null:exits.find(x=>'e:'+x.exit===override)||exits.find(x=>x.exit===n)||exits[0]
 const title=best?exitName(best.exit)+' · '+t('lift'):points.length?tr('승강기 위치 후보','Possible lift location','エレベーター候補','电梯位置参考'):tr('직원 도움 요청','Ask staff for help','係員に相談','请求工作人员帮助')
 const city=a.id==='0151'&&best?best.exit==='6'?tr('B1 1호선 대합실 · 6번 쪽, 지상행','B1 Line 1 hall · near Exit 6, street lift','B1 1号線改札階・6番側、地上行き','B1 1号线站厅，6号口侧，往地面'):tr('B1 2호선 대합실 · 9번 쪽, 지상행','B1 Line 2 hall · near Exit 9, street lift','B1 2号線改札階・9番側、地上行き','B1 2号线站厅，9号口侧，往地面'):''
 const point=points.find(x=>'lift'+x.i===override)||points[0]
 const note=best?[city,best.exit!==n?exitName(n)+' · '+mapGap(best.m):''].filter(Boolean).join('. '):
 point?[point.near?exitName(point.near):'',point.m!=null?tr('목표 출구에서 직선 약 ','Straight line from requested exit ≈ ','希望出口から直線約 ','距目标出口直线约 ')+metres(point.m):'',tr('지상 연결 미확인','Street access unknown','地上接続未確認','地面连接未确认')].filter(Boolean).join('. '):''
 const cut=steps.findIndex(s=>s.card||s.passage||['gate','corridor','check','outside','finish'].includes(s.stage)||['exit','flag'].includes(s.symbol)||s.kind==='escalator'||s.kind==='stair'||s.symbol==='lift'&&!s.stage)
 const prefix=originExit()?[]:steps.slice(0,cut<0?0:cut)
 // A POI is a location to check, never an instruction to ascend.
 return [...prefix,{stage:'liftStop',symbol:'lift',title,body:[note,streetWarning()].filter(Boolean).join('. '),target:best?'e:'+best.exit:point?'lift'+point.i:null}]
}
