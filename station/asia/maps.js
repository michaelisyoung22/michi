// All plan geometry is drawn locally. Yeonsinnae is a non-metric floor schematic.
const point=p=>p.map(n=>Math.round(n*10)/10).join(',');
const polygon=(p,fill,stroke='none',width=1)=>`<polygon points="${p.map(point).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
const path=(d,c,w=1,att='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${att}/>`;
const curve=(arr,c,w,att)=>path('M'+arr.map(point).join('L'),c,w,att);
const txt=(x,y,str,size=15,color='#243754',weight=700,anchor='middle',ext='')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}" dominant-baseline="central" ${ext}>${esc(str)}</text>`;
const rect=(x,y,w,h,r,fill,att='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${att}/>`;
const grp=(x,y,body,att='')=>`<g transform="translate(${x} ${y})" ${att}>${body}</g>`;
const actionMap=(k,title)=>`class="hit" role="button" tabindex="0" data-act="${k}" aria-label="${esc(title)}"`;
const svgIcon=(k,x,y,size,c='white')=>`<g transform="translate(${x-size/2} ${y-size/2}) scale(${size/24})" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</g>`;
const circ=(x,y,r,fill,stroke='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const shadow='filter="url(#shadow)"',blue='#1565fa',ink='#253954',teal='#128a85';
function canvas(w,h,body,label){
 return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${esc(label)}"><defs>
 <filter id="shadow" x="-100%" y="-100%" width="300%" height="350%"><feDropShadow dx="0" dy="3.5" stdDeviation="4" flood-color="#1c3c68" flood-opacity=".20"/></filter>
 <filter id="floor" x="-30%" y="-30%" width="170%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>
 <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#eef3f9"/></linearGradient>
 <linearGradient id="glass"><stop stop-color="#81d5f4" stop-opacity=".44"/><stop offset="1" stop-color="#378de3" stop-opacity=".23"/></linearGradient>
 <linearGradient id="car" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#e1e9f6"/><stop offset=".18" stop-color="#fff"/><stop offset="1" stop-color="#c9d5e7"/></linearGradient>
 <linearGradient id="wind"><stop stop-color="#405878"/><stop offset="1" stop-color="#152a46"/></linearGradient>
 <pattern id="tile" width="37" height="34" patternUnits="userSpaceOnUse"><path d="M37 0H0V34" stroke="#ccd7e5" stroke-width="1.45" fill="none"/></pattern></defs>${body}</svg>`
}
function markArrow(p,angle=0,scale=1){
 return grp(...p,`<g transform="scale(${scale})"><circle r="31" fill="#1765ff" class="halo" opacity=".13"/><circle r="23" fill="white" ${shadow}/><circle r="19.5" fill="#1668ff"/><g transform="rotate(${angle})"><path d="M-11 9 0-14 11 9 0 5Z" fill="#fff" stroke="white" stroke-width="2.1" stroke-linejoin="round"/></g></g>`)
}
const routeLine=(p,w=9)=>p.length>1?curve(p,'#fff',w+6)+curve(p,blue,w)+curve(p,'#94dfff',w*.43,'stroke-dasharray="5 23" class="trail"'):'';
function markExit([x,y],n,active=false,size=1,off=0){
 const label=exitName(n),width=Math.max(100,lang===1?100:112);
 return grp(x,y,`<g transform="scale(${size})"><path d="M0 0v-19" stroke="#727f93" stroke-width="3" stroke-linecap="round"/>
 ${active?`<g ${shadow}><path d="M-10 -24L0 -10 10 -24Z" fill="${blue}"/>${rect(-width/2,-64,width,43,13,blue)}${svgIcon('exit',-width/2+22,-42,21)}${txt(13,-42,label,18,'white',800)}</g>`:
 `<g ${shadow}>${rect(-18,-47,36,33,8,'#ffdb46','stroke="#fff" stroke-width="2.8"')}${txt(0,-30,n,n.length>2?16:21,'#3b3014',830)}</g>`}</g>`,actionMap('exit:'+n,label))
}
function facility([x,y],k,c=teal,size=1) {
 return grp(x,y,`<g transform="scale(${size})"><g ${shadow}>${rect(-17,-17,34,34,9,c,'stroke="white" stroke-width="2.5"')}${svgIcon(k,0,0,22)}</g></g>`,actionMap('fac:'+k,t(k)))
}
// Small axonometric drawing primitives. Local coordinates in the horizontal plane.
function ax(x,y,r=1,s=.255){
 const P=(u,v,z=0)=>[x+u-r*.85*v,y+r*s*u+.47*v-z],V=(list,z=0)=>list.map(([u,v])=>P(u,v,z));
 const line=(a,b,c,w=1)=>curve([P(...a),P(...b)],c,w);
 function extrude(u,v,w,h,z,d,top='#fff',front='#c8d4e5',side='#a6b8d3',edge='#9eacc2'){
  const f=r===1?u+w:u,pts=[[u,v],[u+w,v],[u+w,v+h],[u,v+h]];
  return polygon([P(u,v+h,z),P(u+w,v+h,z),P(u+w,v+h,z+d),P(u,v+h,z+d)],front,edge,.7)+polygon([P(f,v,z),P(f,v+h,z),P(f,v+h,z+d),P(f,v,z+d)],side,edge,.7)+polygon(V(pts,z+d),top,edge,.7)
 }
 function plate(id,pts,thick=14,fill='url(#top)'){
  const p=V(pts),shd=V(pts,-thick-9);
  let out=`<g opacity=".21" filter="url(#floor)">${polygon(shd,'#6284b5')}</g>`+polygon(V(pts,-thick),'#a9b9d0','#9cafcb',1.7);
  pts.forEach(([u,v],j)=>{
   const [a,b]=pts[(j+1)%pts.length];
   out+=polygon([P(u,v),P(a,b),P(a,b,-thick),P(u,v,-thick)],u===a?'#b6c6db':'#ced9e9','#adbed5',1)
  });
  return out+polygon(p,fill,'#9aacc9',1.9)+`<g transform="matrix(1 ${s*r} ${-r*.85} .47 ${x} ${y})">${polygon(pts,'url(#tile)')}</g>`+polygon(p,'none','#b4c2d4',1.3)
 }
 function stairs(u,v,w,n,dh=2){
  let d='';for(let i=n-1;i>=0;i--)d+=extrude(u,v+(n-1-i)*3.8,w,3.8,0,dh*(i+1),'#fbfcff','#a0afc3','#8196ad','#9baec9');
  for(const a of [u,u+w])d+=line([a,v,dh*n+7],[a,v+n*3.8,8],'#7a8ca3',3)+line([a,v+n*3.8,0],[a,v+n*3.8,8],'#8392a9',2);
  return d
 }
 function column(u,v,h=23,c='#6f86a8'){
  return extrude(u,v,11,11,0,h)+extrude(u-.3,v-.3,11.6,11.6,h-7,4,c,c,c,c)
 }
 function tracks(u,v,w,color){
  let d=extrude(u,v,w,37,0,2,'#9aaac0','#8294a9','#687e9b');
  for(let j=3;j<w;j+=13)d+=line([u+j,v+2,2],[u+j,v+35,2],'#b6c3d6',5.8);
  for(const a of [v+7,v+30])d+=line([u,a,3],[u+w,a,3],'#556f92',3.5)+line([u,a,4],[u+w,a,4],'#f7fafc',1.6);
  return d+line([u,v-6,1],[u+w,v-6,1],color,5)+line([u,v-11,1],[u+w,v-11,1],'#ffcb53',2)
 }
 function train(u,v,c,count=2,len=138){
  let car='';const rot=r===1?0:1;
  for(let step=0;step<count;step++){
   const j=rot?count-step-1:step,a=u+j*(len+4);
   car+=extrude(a,v,len,32,5,34,'#fff','url(#car)','#d2ddee','#758baa');
   for(let dx=14;dx<len-16;dx+=44){
    car+=extrude(a+dx,v+6,28,17,39,1.8,'#e6edf7','#bdc9db','#bac8dc','#c2d0e1');
    for(let q=0;q<5;q++)car+=line([a+dx+4+q*4,v+9,41],[a+dx+4+q*4,v+19,41],'#becdde',1)
   }
   const side=(dx,g,w,h,color,bdr='none')=>polygon([[dx,g],[dx+w,g],[dx+w,g+h],[dx,g+h]].map(([m,b])=>P(a+m,v+32,b)),color,bdr,.8);
   car+=side(0,10,len,5,c)+side(0,5,len,2,'#8192ac')+side(0,35.5,len,2.9,c);
   for(let dx=9;dx<len-18;dx+=34){
    car+=side(dx,7,13,26,'#e5edf8','#9aaac0')+side(dx+2,20,9,11,'url(#wind)')+side(dx+6,7,1,25,'#b8c6d5');
    if(dx+31<=len-4)car+=side(dx+16,19,15,12,'url(#wind)');
   }
   car+=side(rot?0:len-5,5,5,31,c);
   if((r===1&&j===count-1)||(r===-1&&!j)){
    let end=a+(rot?0:len);
    const nose=(off,z,w,h,col)=>polygon([[off,z],[off+w,z],[off+w,z+h],[off,z+h]].map(([b,d])=>P(end,v+b,d)),col);
    car+=nose(0,5,32,33,c)+nose(2,15,28,21,'#1b2b45')+nose(4,18,24,13,'url(#wind)')+nose(11,32,10,2,'#ffba53')+nose(0,5,32,4,'#435472');
    for(let dv of [5,26])car+=circ(...P(end,v+dv,12),2.2,'#fffadd');
   }
  }
  return car
 }
 return {P,V,line,extrude,plate,stairs,column,tracks,train}
}
function lineLabel(x,y,level,key,active,len=115){
 const col=key==='hall'?ink:L[key][2], gtx=key==='GTX',l=key==='hall'?t('hall'):lineName(key);
 const width=lang&&key==='hall'?155:135;
 const body=path(`M${width-4} 0h${len}`,'#a6b7cf',1.7,'stroke-dasharray="3 5"')+circ(width+len,0,3.6,'#a2b4cd')+
 `<g ${shadow}>${rect(0,-22,width,44,14,active?blue:'#fff','stroke="white" stroke-width="2"')}</g>`+
 txt(26,0,level,21,active?'white':ink,860)+path('M51 -10v20',active?'#98bffa':'#dde5f0',1.5)+
 (key==='hall'?txt((width+52)/2,0,l,lang?14:16,active?'white':ink,730):gtx?rect(61,-13,64,26,10,col)+txt(93,0,'GTX-A',15,'white',800):circ(74,0,13,col,'white',1)+txt(74,0,key,17,'#fff',830)+txt(108,0,tr('호선','Line','号線','号线'),15,active?'white':ink,720));
 return grp(x,y,smallScreen()?grp(0,0,'<g transform="scale(1.3)">'+body+'</g>'):body,actionMap('floor:'+key,level+' '+l))
}
function yeonPlan(){
 const a=ax(539,164),b=ax(539,326,1,.173),c=ax(536,491,-1,.168),d=ax(539,657,1,.174);
 const p={hall:[456,161],'3':[649,321],'6':[559,468],GTX:[628,647]};
 const U={'1':[-217,-94],'2':[-57,-121],'3':[248,-92],'4':[339,42],'5':[220,111],'6':[-137,119],'7':[-287,18]};
 const E=Object.fromEntries(Object.entries(U).map(([k,v])=>['e:'+k,a.P(...v)]));
 const src=state.from,goal=state.tab==='transfer'?rides()?.[0]?.l:'e:'+state.exit;
 const active=state.guiding?buildSteps()[state.step]?.target:src;
 let g='';
 function floor(m,key,u,v,len,carX,carLen){
  const color=({'6':'#c2752c','3':'#fc7c28',GTX:'#9659ab'})[key];
  let f=m.plate(key,[[u,v],[u+len,v],[u+len,v+77],[u+len-17,v+94],[u,v+94]],15);
  f+=m.line([u,v+95,-8],[u+len-17,v+95,-8],color,5);
  for(let i=55;i<len-20;i+=115)f+=m.column(u+i,v+9,23,color);
  f+=m.tracks(u+1,v+52,len-17,color);
  f+=m.train(carX,v+54,color,2,carLen);
  return f
 }
 g+=floor(d,'GTX',-287,-47,629,-173,128);
 g+=d.stairs(129,-42,48,10,3.5);
 g+=d.extrude(93,-27,33,22,0,26,'#edf7ff','#c4ddf5','#afcbe9');
 g+=floor(c,'6',-314,-45,629,58,114);
 g+=c.stairs(-154,-38,45,10,3.3);
 g+=floor(b,'3',-293,-48,617,-10,125);
 g+=b.stairs(-175,-41,44,10,3.3);
 const plan=[[-241,-42],[-241,-108],[-192,-108],[-192,-43],[-84,-43],[-84,-125],[-33,-125],[-33,-43],[230,-43],[230,-93],[277,-93],[277,-4],[328,-4],[328,43],[244,43],[244,111],[201,111],[201,49],[96,49],[96,99],[-10,99],[-10,50],[-114,50],[-114,113],[-163,113],[-163,50],[-294,50],[-294,3],[-241,3]];
 g+=a.plate('hall',plan,15);
 for(let u of [-228,-161,-16,63,157,206])g+=a.column(u,-34,24);
 for(let u of [2,79,171])g+=a.column(u,31);
 g+=a.extrude(-206,-24,47,34,0,19,'#fff','#acc6e4','#819abb')+a.extrude(-185,10,11,2,0,15,'#fff','#7f98bc','#859ab9');
 g+=a.extrude(29,48,49,36,0,24,'#f9fdff','#9ab8df','#b2c9e1')+a.extrude(42,84,21,1,0,20,'#ddf5fe','#567ca8','#88aedb');
 for(const u of [-113,136]){
  for(let v=-25;v<35;v+=14){
   g+=a.extrude(u,v,24,5,0,11,'#587391','#b6c9e1','#91a6c3')+a.line([u+4,v+2,12],[u+8,v+2,12],'#66ffbf',2.2)
  }
 }
 for(const [u,v] of [[-235,-103],[-75,-120],[237,-89],[-156,75],[205,75],[-285,5]])g+=a.stairs(u,v,35,8,1.28);
 g+=a.stairs(283,3,36,8,1.4);
 for(let u of [-19,8,35])g+=a.extrude(u,-18,17,8,0,9,'#9bb2c7','#cad6e6','#97a9c4');
 const vertical=[456,489],hub=p.hall;
 const start={...p,...E};
 function way(id){
  if(id==='hall')return [hub];
  if(id?.startsWith('e:')){
   const [u,v]=U[id.slice(2)];
   return [hub,a.P(-70,5),a.P(u,5),E[id]]
  }
  if(id==='6')return [hub,vertical,[521,478],p['6']];
  if(id==='3')return [hub,[456,288],[514,298],p['3']];
  if(id==='GTX')return [hub,[456,618],[519,627],p.GTX];
  return [hub]
 }
 if(state.tab!=='fac'&&goal&&goal!==src){
  const f=way(src).reverse(),tail=way(goal);let route=f.concat(tail.slice(1));
  if(!E[src]&&!E[goal]&&src!=='hall'&&goal!=='hall')route=f.concat(tail.slice(1));
  if(E[src]&&E[goal])route=[E[src],a.P(U[src.slice(2)][0],5),a.P(U[goal.slice(2)][0],5),E[goal]];
  const low=Math.max(...route.map(v=>v[1]));
  if(low>270){
   g+=polygon([[441,150],[471,160],[471,low],[441,low-10]],'url(#glass)','#85b5eb',1.8);
   for(let h=177;h<low-12;h+=42)g+=path('M441 '+h+'l30 10','#7daade',1.4)
  }
  g+=routeLine(route,10);
  if(way(src).length>1&&low>270)g+=circ(...hub,8.5,'white',blue,4);
  if(low>270&&(state.easy||src==='6'||src==='GTX'))g+=facility([456,(low+160)/2],state.easy?'lift':'stairs',state.easy?teal:ink,1.15)
  if(!E[goal])g+=circ(...start[goal],13,blue,'white',4)+circ(...start[goal],5,'white')
 }
 g+=facility(a.P(-161,-13,39),'wc','#516784',.92)+facility(a.P(126,-22,17),'gate','#445c7d',.95)+facility(a.P(83,77,36),'lift',teal,.94);
 g+=facility(a.P(-48,-35,10),'lift',teal,1.03);
 for(let [k,pos] of Object.entries(E))g+=markExit(pos,k.slice(2),goal===k&&state.tab==='exits',smallScreen()?1.48:1.04);
 if(state.tab!=='fac')g+=markArrow(start[active]||start[src]||hub,src==='6'?-109:src==='3'?-74:-53,smallScreen()?1.6:1.27);
 for(const [key,f,y,len] of [['hall','B1',111,30],['3','B2',311,48],['6','B5',522,56],['GTX','B8',smallScreen()?625:653,58]])g+=lineLabel(25,y,f,key,active===key,len);
 g+=txt(867,523,tr('구산 방면','To Gusan','亀山方面','往龟山'),15,'#8a5b32',720,'middle','transform="rotate(-10 867 523)"')+path('M825 545l79 -14 -7 -4 M904 531l-5 7','#b4773d',2.2);
 return {html:canvas(975,770,g,t('3d')),w:975,h:770,focus:{...start,hall:[503,149]}}
}
function geographic(a){
 const w=1010,h=729,origin=a.p,raw=p=>[(p[1]-origin[1])*88400,(origin[0]-p[0])*111195],pts=[...Object.values(a.ex),...(a.elev||[]),...a.walk.flatMap(e=>e[3]),...a.pts.filter(r=>r[1]).map(r=>r[3])];
 if(!pts.length||!Object.keys(a.ex).length&&!a.walk.length)return areaMap(a);
 const ps=pts.map(raw),x=ps.map(p=>p[0]),y=ps.map(p=>p[1]),minX=Math.min(...x),maxX=Math.max(...x),minY=Math.min(...y),maxY=Math.max(...y);
 const scale=Math.min(785/Math.max(70,maxX-minX),487/Math.max(55,maxY-minY));
 const P=p=>{const [x,y]=raw(p);return [w/2+(x-(maxX+minX)/2)*scale,384+(y-(maxY+minY)/2)*scale]};
 let g='',focus={},segs=a.walk.map(e=>e[3].map(P));
 const seg=(f,b)=>segs.map(ps=>curve(ps,f,b)).join('');
 g+=seg('#d1dcea',40)+seg('#fff',34)+seg('#adc0d7',2);
 const stepHere=state.guiding?buildSteps()[state.step]:null
 const pause=['liftStop','streetCheck'].includes(stepHere?.stage)
 const highlight=pause?stepHere.target||state.liftReview?.target:'e:'+state.exit
 const between=!pause&&underground(a,originExit(),state.exit);
 let bearing=0;
 if(state.tab==='exits'&&between){
  const pol=between.flatMap(v=>v.p.map(P)),first=pol[0],next=pol.find(v=>Math.hypot(v[0]-first[0],v[1]-first[1])>10);
  if(next)bearing=Math.atan2(next[0]-first[0],first[1]-next[1])*180/Math.PI;
  for(const pts of [[P(a.ex[originExit()]),first],[pol.at(-1),P(a.ex[state.exit])]])g+=curve(pts,blue,4,'stroke-dasharray="4 6"');
  g+=routeLine(pol,11);
  if(state.guiding){
   const step=buildSteps()[state.step],q=step?.passage;
   if(q){
    const src=P(q.from),tar=P(q.to);focus[step.target]=src;
    g+=routeLine([src,tar],13)+circ(...tar,7,blue,'white',2)+markArrow(src,q.angle,1.25);
   }
  }
 }
 const exits=exitsOf(a),placed=[],free=([xx,yy],b=52,v=48)=>!placed.some(([x,y])=>Math.abs(xx-x)<b&&Math.abs(yy-y)<v);
 if(!a.walk.length){
  const v=P(a.p);g+=circ(...v,29,'white','#d1ddee',3)+svgIcon('train-front',...v,31,ink)+txt(v[0],v[1]+43,nm(a,true),20,ink,800,'middle','stroke="white" stroke-width="6" paint-order="stroke"');
 }
 for(let pt of a.pts.filter(v=>v[1]&&!Object.values(a.match||{}).includes(v[0])))g+=circ(...P(pt[3]),6.5,'#778fa9','white',2);
 for(let e of [...exits].sort((l,r)=>Number('e:'+r===highlight)-Number('e:'+l===highlight))){
  const pos=P(a.ex[e]),selected=state.tab==='exits'&&'e:'+e===highlight;focus['e:'+e]=pos;
  let pin=[pos[0],pos[1]-(e===originExit()?58:36)];
  for(let j=0;j<80&&!free(pin,selected||smallScreen()?99:83,smallScreen()?63:54);j++){
   const ang=j*Math.PI/6,dis=50+Math.floor(j/12)*19;
   pin=[pos[0]+dis*Math.sin(ang),pos[1]-dis*Math.cos(ang)];
   if(pin[1]<48||pin[1]>h-47||pin[0]<55||pin[0]>w-55)pin=pos
  }
  if(selected&&pause)focus['e:'+e]=pin;
  placed.push(pin);g+=curve([pos,pin],'#859db6',2)+circ(...pos,6,selected?blue:ink,'white',2);
  const width=selected?123:e.length>2?60:48;
  g+=grp(...pin,`<g transform="scale(${smallScreen()?1.18:1})" ${shadow}>${rect(-width/2,-20,width,40,10,selected?blue:'#ffdb46','stroke="white" stroke-width="3"')}${txt(0,0,selected?exitName(e):e,selected?19:22,selected?'white':ink,800)}</g>`+
   (a.lift.includes(e)?circ(width/2,-17,14,teal,'white',2)+svgIcon('lift',width/2,-17,18):''),actionMap('exit:'+e,exitName(e)))
 }
 for(const [i,p] of (a.elev||[]).entries()){
  if(pause&&highlight?.startsWith('e:'))continue
  const pos=P(p);focus['lift'+i]=pos;
  let tag=pos;
  for(let j=0;j<32&&!free(tag,51,41);j++)tag=[pos[0]+Math.sin(j*.83)*(32+j*3),pos[1]+Math.cos(j*.83)*(32+j*3)];
  if(tag!==pos)g+=curve([pos,tag],teal,1.5)+circ(...pos,4,teal);
  const active=highlight==='lift'+i
  if(active)focus[highlight]=tag
  placed.push(tag);g+=facility(tag,'lift',active?blue:teal,active?2:smallScreen()?1.4:1.12)
 }
 if(originExit()&&focus[state.from])g+=between?markArrow(focus[state.from],bearing,1.08):circ(...focus[state.from],12,blue,'white',4);
 if(state.gps&&Date.now()-state.gps.at<45000&&distance(a.p,state.gps.point)<900){
  const p=P(state.gps.point);if(p[0]>24&&p[0]<w-24&&p[1]>24&&p[1]<h-24)g+=circ(...p,Math.min(140,scale*state.gps.err),'#006bff18','#1266f469',1)+circ(...p,10,'#106aff','white',4)
 }
 let m=[1,2,5,10,20,50,100,200,500].filter(k=>k*scale<128).pop()||1;
 if(!pause&&a.pois?.length){
   const matches=a.pois.filter(p=>p[0]===state.exit),selected=matches.find(p=>p===state.poi)||matches[0];
   if(selected){
    const text=poiLabel(selected),w=Math.min(620,Math.max(240,text.length*20+92));
    g+=grp(503,65,rect(-w/2,-26,w,52,20,'white',shadow)+svgIcon('landmark',-w/2+29,0,27,blue)+txt(20,0,text,22,ink,720,'middle',text.length>24?'textLength="495" lengthAdjust="spacingAndGlyphs"':''),actionMap('herepoi:'+a.pois.indexOf(selected),text))
   }
  }
 g+=path(`M40 663v8h${m*scale}v-8`,ink,2.7)+txt(40,648,m+' m',17,ink,750,'start')+grp(935,80,txt(0,-32,'N',17)+polygon([[0,-18],[-11,13],[0,7],[11,13]],ink)+polygon([[0,-18],[0,7],[11,13]],'#98a8c0'));
 return {html:canvas(w,h,g,t('2d')),w,h,focus}
}
function areaMap(a){
 let g='';const near=neighbours[a.id]||{},pairs=Object.keys(near).flatMap(l=>[...near[l]].map(n=>[l,S[n]])),center=[484,320];
 pairs.forEach(([k,s],i)=>{
  const ang=Math.PI*2*i/pairs.length,p=[center[0]+309*Math.cos(ang),center[1]+231*Math.sin(ang)];
  const c=L[k][2];g+=curve([center,p],c,12)+grp(...p,circ(0,0,16,'white',c,7)+txt(0,42,nm(s),22),actionMap('select:'+s.id,nm(s)))
 });
 g+=grp(...center,circ(0,0,44,'white',ink,6)+svgIcon('train-front',0,0,43,ink)+txt(0,76,nm(a,true),25,ink,810,'middle','stroke="white" stroke-width="6" paint-order="stroke"'));
 return {html:canvas(968,660,g,t('lineMap')),w:968,h:660}
}
function trainMap(){
 const legs=rides()||[];if(!legs.length)return areaMap(S[state.id]);if(smallScreen())return mobileRoute(legs);
 const n=legs.length,w=950,h=Math.max(465,164*n+182);
 let g='',y=111+(h-164*n-182)*.5,focus={};
 legs.forEach((r,i)=>{
  const x=i%2?815:125,dx=i%2?-1:1,col=L[r.l][2],end=x+dx*690;
  focus['leg'+i]=[x+dx*160,y];
  const d=`M${x} ${y}H${end}`+(i<n-1?` Q${end+dx*42} ${y} ${end+dx*42} ${y+42}V${y+111}Q${end+dx*42} ${y+153} ${end} ${y+153}`:'');
  g+=path(d,'white',28)+path(d,col,19)+path(d,'#fff9',4,'class="trail" stroke-dasharray="3 27"');
  const nodes=r.ids.length<=5?r.ids:r.ids.slice(0,2).concat([null,r.ids.at(-2),r.to]);
  nodes.forEach((id,j)=>{
   const p=x+dx*j*690/(nodes.length-1),q=j===0||j===nodes.length-1,z=id?nm(S[id]):'+'+(r.count-3);
   g+=grp(p,y,(id?circ(0,0,q?17:11,'white',j===nodes.length-1?col:q?ink:col,q?5:4)+(j===nodes.length-1?circ(0,0,8,col):''):rect(-30,-15,60,30,15,col))+txt(0,id?(q?39:-29):0,z,id?(q?22:17):17,id?ink:'white',q?820:650,'middle',z.length>14?'textLength="165" lengthAdjust="spacingAndGlyphs"':''),id?actionMap('select:'+id,z):'')
  });
  g+=grp(x,y-46,rect(-63,-17,126,34,17,col)+txt(0,0,lineName(r.l),16,'white',800));
  g+=grp(x+dx*57,y,curve([[-dx*6,-6],[dx*2,0],[-dx*6,6]],'white',4));
  g+=txt(475,y+59,t('nextstop')+' · '+nm(S[r.ids[1]])+'   →   '+r.count+t('stops'),21,blue,760);
  y+=153
 });
 return {html:canvas(w,h,g,t('lineMap')),w,h,focus}
}
function mobileRoute(legs){
 const compact=legs.length>=3,row=compact?96:130,w=412,h=legs.length*row+90;
 const focus={};let g='';
 legs.forEach((leg,j)=>{
  const y=39+j*row,x=56,c=L[leg.l][2],k=leg.l,label=lineName(k),next=nm(S[leg.ids[1]]),from=nm(S[leg.from]);
  focus['leg'+j]=[195,y+31];
  const lineTag=/^\d$/.test(k)?circ(x,y+row*.5,16,c,'white',3)+txt(x,y+row*.5,k,17,'white',820):'';
  g+=path(`M${x} ${y}v${row}`,'white',16)+path(`M${x} ${y}v${row}`,c,10)+lineTag+
  grp(x,y,circ(0,0,12,'white',j?L[legs[j-1].l][2]:ink,4)+(j?circ(0,0,6,L[legs[j-1].l][2]):'')+txt(30,0,from,20,ink,780,'start',from.length>17?'textLength="226" lengthAdjust="spacingAndGlyphs"':''),actionMap('select:'+leg.from,from));
  const sub=label+' · '+leg.count+t('stops'),title=t('nextstop')+'  '+next;
  g+=grp(x+30,y+row*.5,rect(-1,-29,253,59,13,'white',shadow)+txt(12,-11,sub,13,'#5d718c',620,'start')+
    txt(12,11,title,17,blue,780,'start',title.length>21?'textLength="209" lengthAdjust="spacingAndGlyphs"':'')+svgIcon('chevron-right',233,0,17,'#647b95'),actionMap('ride:'+j,sub));
  if(j===legs.length-1){
   const label=nm(S[leg.to]);
   g+=grp(x,y+row,circ(0,0,12,'white',c,4)+circ(0,0,6,c)+txt(30,0,label,20,ink,780,'start',label.length>18?'textLength="215" lengthAdjust="spacingAndGlyphs"':''),actionMap('select:'+leg.to,label));
  }
 });
 return {html:canvas(w,h,g,t('lineMap')),w,h,focus}
}
