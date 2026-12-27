'use strict';
// Local coordinates refer to the printed diagram, not geographic coordinates.
// Do not draw lines through schematic gaps or relocate the red printed marker.
function planStop(line,step) {
 if(!step||!onPlatform()||state.tab!=='exits')return null;
 const o=calcOrigin(),n=state.exit,phase=step.stage;
 const door=doorOffset*o.sign+o.index;
 const here=door/(4*(o.record?.cars||10)-1);
 const linear=(u,v,t)=>u.map((x,i)=>x+t*(v[i]-x));
 let point,width;
 if(state.id===Y&&line==='3'&&['3','6'].includes(o.l)){
  width=1080;
  if(phase==='platform')point=o.l==='6'?linear([798,816],[533,693],here):linear([265,601],[746,436],S[o.dir]?.n==='구파발'?here:1-here);
  if(phase==='rise')point=o.l==='3'?[541,456]:step.kind==='elevator'?[657,694]:step.from==='B3'?[547,590]:[627,726];
  if(phase==='junction')point=step.turn?[515,459]:[569,495];
  if(phase==='gate')point=['1','2','6','7'].includes(n)?[455,450]:[571,421];
  if(['corridor','check','outside','finish'].includes(phase))point=({1:[338,442],2:[376,424],3:[609,368],4:[672,381],5:[649,409],6:[452,469],7:[403,471]})[n]
 }else if(state.id===Y&&line==='6'&&o.l==='6'){
  width=1080;
  if(phase==='platform')point=linear([234,731],[651,626],here);
  if(phase==='rise')point=step.kind==='elevator'?[450,492]:step.from==='B3'?[573,397]:[530,538];
  if(phase==='junction')point=step.turn?[583,336]:[518,349];
  if(phase==='gate')point=['1','2','6','7'].includes(n)?[556,299]:[655,406];
  if(['corridor','check','outside','finish'].includes(phase))point=({1:[591,217],2:[623,246],3:[755,461],4:[711,469],5:[653,429],6:[508,272],7:[501,232]})[n]
 }else if(isSeoul()&&line==='4'){
  width=1100;
  if(phase==='platform')point=linear([565,572],[945,461],S[o.dir]?.n==='회현'?here:1-here);
  if(phase==='rise')point=step.kind==='elevator'?[824,480]:linear([565,563],[941,456],S[o.dir]?.n==='회현'?o.end/39:1-o.end/39);
  if(phase==='junction')point=seaAlt()?[822,427]:[635,466];
  if(phase==='fork')point=[478,512];
  if(['corridor','check','outside','finish'].includes(phase))point=seaAlt()?[828,393]:({'9-1':[402,521],10:[520,435],11:[707,425],14:[774,473],15:[919,635],1:[625,675],2:[445,716],3:[338,742],4:[206,696],5:[207,583],6:[240,594],7:[279,557],8:[321,534],9:[356,514]})[n];
 }
 if(!point||door<0)return null;
 return [point[0]/width,point[1]/width]
}
function focusPlan(line,img) {
 const step=state.guiding?buildSteps()[state.step]:onPlatform()&&calcOrigin().record?{stage:'platform'}:null;
 const p=planStop(line,step);
 if(!p){
  if(line!=='photo'&&smallScreen()){position.scale=1.34;fit()}
  return
 }
 const note=tr('예상 구역 · 인쇄된 현위치와 다름','Approximate area · ignore printed pin','推定範囲・印刷位置と別','推测范围 · 非印刷位置');
 const dot=document.createElement('div');dot.className='diagramdot';dot.setAttribute('aria-label',note);
 dot.style.left=p[0]*100+'%';dot.style.top=p[1]*100+'%';paper.append(dot);
 graphic.focus={active:[p[0]*img.naturalWidth,p[1]*img.naturalHeight]};
 focusPoint('active',smallScreen()?2.72:1.97);
 $('#mapnote').innerHTML=bt('sources',icon('info',15)+note,'source')
}
// Bearings come from the municipal passage polylines. Never bridge a missing connection.
function passageSteps(original){
 if(!originExit()||state.tab!=='exits')return original;
 const a=S[state.id],go=underground(a,originExit(),state.exit);if(!go||go.length===0)return original;
 const samples=go.flatMap(e=>e.p);
 let before=null,legs=[],min=3;
 for(const point of samples){
  if(!before){before=point;continue}
  const d=distance(before,point);if(d<min)continue;
  const angle=Math.atan2((point[1]-before[1])*88200,(point[0]-before[0])*111190)*180/Math.PI;
  const last=legs.at(-1),turn=last?((angle-last.angle+540)%360)-180:0;
  if(last&&(Math.abs(turn)<38||last.len<4)){
   last.len+=d;last.to=point;last.angle=angle
  }else legs.push({turn,from:before,to:point,angle,len:d});
  before=point
 }
 if(!legs.length)return original;
 const dirs=[['북','N','北','北'],['북동','NE','北東','东北'],['동','E','東','东'],['남동','SE','南東','东南'],['남','S','南','南'],['남서','SW','南西','西南'],['서','W','西','西'],['북서','NW','北西','西北']];
 return legs.map((q,i)=>{
  const label=i===0?exitName(originExit()):Math.abs(q.turn)>153?tr('방향 확인','Check direction','方向確認','确认方向'):q.turn>0?tr('오른쪽','Right','右へ','右转'):tr('왼쪽','Left','左へ','左转');
  const compass=tr(...dirs[Math.round((q.angle+360)/45)%8]);
  return {symbol:'navigation',title:label+' · '+compass+' ≈ '+q.len+' m',body:exitName(state.exit)+' · '+t('approx'),target:'leg-'+i,passage:q}
 }).concat(original.slice(-1))
}
