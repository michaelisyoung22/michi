'use strict';
// User-confirmed anchors. Never derive a floor or a door number from GPS.
const fixName=()=>tr('위치 보정','Relocate','位置を修正','校正位置');
const againName=()=>tr('경로를 다시 찾았어요.','Route updated.','ルートを再検索しました。','已重新规划路线。');
const platformPrompt=()=>tr('지금 보이는 표지와 같은 항목을 고르세요. 확인한 위치에서 경로를 다시 찾습니다.','Choose a sign you can see now to recalculate from that point.','今見える標識を選ぶと、その地点から再検索します。','选择眼前的标志，从确认的位置重新规划路线。');
const unitName=()=>tr('승강기 번호','Equipment ID','機器番号','设备编号');
const sayAgain=()=>tr('다시 듣기','Replay','もう一度聞く','重播');
const previewName=()=>tr('출구 주변 보기','Explore outside','地上を見る','查看出口周边');
const matchLocal=()=>tr('현장 표지를 먼저 확인하세요.','Check the signs on site.','現地の案内を優先してください。','请以现场标志为准。');
const shopNames=()=>tr(['편의점','식음료','약국','화장품','꽃집','패션','무인 인쇄','밀키트'],['Convenience store','Food & drink','Pharmacy','Cosmetics','Florist','Clothing','Print kiosk','Meal kits'],['コンビニ','飲食店','薬局','化粧品','花屋','服飾','プリント','ミールキット'],['便利店','餐饮','药店','化妆品','花店','服装','自助打印','半成品菜']);
const shopTint=k=>({pharmacy:'#177653',bank:'#1852a1',cafe:'#805341',fast_food:'#a53532',restaurant:'#a25135',convenience:'#19736c',hotel:'#42396d',hospital:'#35718e'}[k]||'#365370');
const normalizedID=s=>String(s??'').replace(/\D/g,'');
const speechLocales=['ko-KR','en-US','ja-JP','zh-CN','zh-TW'];
function announce(message,force=false){
 if(!force&&!state.voice)return;
 const speech=window.speechSynthesis,locale=speechLocales[lang];
 if(!speech||!window.SpeechSynthesisUtterance)return notify(t('silent'));
 try{
  speech.cancel();
  const voiceList=speech.getVoices(),same=voiceList.filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===locales[lang].split('-')[0]);
  const voice=same.find(v=>v.lang.replace('_','-').toLowerCase()===locale.toLowerCase()&&v.localService)||same.find(v=>v.lang.replace('_','-').toLowerCase()===locale.toLowerCase())||same[0];
  const text=String(message).replace(/B(\d+)\b/g,(_,n)=>tr('지하 '+n+'층','basement level '+n,'地下'+n+'階','地下'+n+'层')).replace(/(\d+)F\b/g,(_,n)=>tr(n+'층','floor '+n,n+'階',n+'楼')).replace(/\b(\d{1,2})-([1-4])\b/g,(_,n,m)=>n+tr(' 다시 ',' dash ','の','杠')+m).replace(/→/g,tr('에서 ',' to ','から','到')).replace(/E\/S/g,devName('escalator')).replace(/ · /g,', ');
  const u=new SpeechSynthesisUtterance(text);u.lang=locale;u.rate=[.96,.94,.94,.92,.92][lang];if(voice)u.voice=voice;
  u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))notify(t('silent'))};
  if(speech.paused)speech.resume();speech.speak(u)
 }catch(e){notify(t('silent'))}
}
function doorDrift(e){
 if(!state.guiding||!onPlatform()||!e.run)return '';
 const old=calcOrigin();
 if(e.l!==old.l||old.dir!==e.dir)return againName();
 if(!old.target||old.index<0||state.anchorKey!==old.key)return againName();
 const now=doorIndex(parseDoor(e.start)),target=old.end,prev=old.index+old.sign*doorOffset;
 if((prev-target)*(now-target)<0)return tr('목표 문을 지나쳤어요. 새 경로를 확인하세요.','You passed the target door. Check the new route.','目標のドアを通り過ぎました。新しいルートをご確認ください。','您已走过目标门，请查看新路线。');
 if(Math.abs(now-target)>Math.abs(prev-target))return tr('목표 문에서 멀어졌어요. 방향을 다시 확인하세요.','You moved away from the target door. Check your direction.','目標のドアから離れました。進む方向をご確認ください。','您正在远离目标门，请重新确认方向。');
 return againName()
}
function resumeAtStation(id,line){
 const savedHub=building()?[state.id,state.hub]:state.goalHub,dest=state.dest,poi=state.destinationPOI,orig=state.id,n=state.exit,goal=state.tab==='transfer'?dest:orig,p=state.tab==='transfer'?poi:S[orig].pois.find(q=>q[0]===n)||[n];
 closeModal();setStation(id,null,line);
 if(id===goal){if(p&&S[id].ex[p[0]]){state.exit=p[0];state.poi=p.length>1?p:null}state.tab='exits'}
 else Object.assign(state,{tab:'transfer',dest:goal,destinationPOI:p?.length>1?p:null,returnExit:p?.[0]||''});
 if(!line)state.from='hall';
 if(savedHub){if(id===savedHub[0])setLink12(id,savedHub[1]);else state.goalHub=savedHub}
 if(state.tab==='transfer'&&!rides()?.length){state.view='lineMap';render(true);notify(t('routeFail'));return}
 render(true);startIndoor();notify(againName());speak(againName())
}
const equipRows=a=>a.l.flatMap(l=>['e','s'].flatMap(k=>(k==='e'?evList(dKey(l,a.id)):FIX[k][dKey(l,a.id)]||[]).map(r=>({l,k,r,id:a.id,number:normalizedID(r.at(-1))}))));
let matches=[];
function locateUnit(value=''){
 const q=normalizedID(value),a=S[state.id],arr=q.length>=7?all.flatMap(equipRows):equipRows(a);
 matches=arr.filter(it=>!q|| (q.length>=7?it.number===q:it.number.includes(q)));
 const el=$('#matchUnits');if(!el)return;
 const rail12=unitResults12(q);el.innerHTML=rail12&&!matches.length?rail12:matches.length?matches.map(({id,l,k,r},i)=>opt('unitHere:'+i,k==='e'?'lift':'arrow-up-to-line',`${badge(l)} ${esc(nm(S[id]))} · ${esc(devName(k==='e'?'elevator':'escalator'))}<small>${esc(r.slice(0,-1).map(localDetail).join(' · '))}</small>`,`<strong>${esc(r.at(-1))}</strong>`)).join(''):hint(t('unconfirmed'),3)
 if(matches.length)el.innerHTML+=rail12;
}
function foundUnit(i){
 const item=matches[i];if(!item)return;
 const {id,l,k,r}=item,floor=FIX.f[dKey(l,id)]?.[0]||floor9(id,l),span=k==='e'?r[1]:r[2];
 const levels=[...new Set(span.match(/B\d+|\d+F/g)||[])],heading=nm(S[id])+' · '+lineName(l)+' · '+r.at(-1);
 let list=levels.map(x=>opt('onLevel:'+i+':'+x,x===floor?'train-front':'signpost',x+(x===floor?' · '+t('platform'):''))).join('');
 const n=exitIn(k==='e'?r[0]:r[1],S[id]);if(n)list+=opt('atUnitExit:'+i+':'+n,'exit',exitName(n));
 show('foundUnit',unitName(),`<p class="explain"><b>${esc(heading)}</b><br>${esc(r.slice(0,-1).map(localDetail).join(' · '))}</p>`+hint(tr('층 표시까지 대조하세요. 승강기 번호만으로 탑승 층은 알 수 없어요.','Check the floor display. An ID alone cannot tell which floor you are on.','階数表示も確認してください。機器番号だけでは階を判別できません。','请核对楼层。仅凭设备编号无法判断所在楼层。'))+list+opt('reanchor','locate-fixed',fixName()))
}
function exitIn(text,a){
 const m=String(text).match(/(?:^|[^0-9-])(\d+(?:-\d+)?)\s*번\s*(?:출구|출입구)/);
 return m&&a.ex[m[1]]?m[1]:''
}
function fromObserved(from,skip=0){
 state.observed=null;state.streetOnly=false;const wasTransfer=state.tab==='transfer';closeModal();endGuide();
 Object.assign(state,{from,anchorKey:'',dir:'',door:'',faces:0,tab:wasTransfer?'transfer':'exits',guiding:false,step:0,view:wasTransfer?'lineMap':'indoor',expanded:false,full:false});
 const same=!building()&&!wasTransfer&&from==='e:'+state.exit;
 const steps=buildSteps();
 if(!steps.length||(!wasTransfer&&!state.exit&&!building())){render(true);notify(t('noexit'));return}
 state.guiding=true;state.step=same?steps.length-1:Math.min(skip,steps.length-1);
 if(!building()&&!wasTransfer&&originExit()&&!same)state.view=steps[0]?.passage?'indoor':'2d';
 guideStep();notify(againName());speak(againName())
}

function relocate(){
 const a=S[state.id],n=exitsOf(a);
 const signRows=a.fac.map(([l,type,loc,paid],i)=>opt('hereFac:'+i,type==='locker'?'locker':'wc',badge(l)+' '+t(type==='toilet'?'wc':'locker')+'<small>'+esc(localDetail(loc))+(paid?' · '+t(paid==='내부'?'inside':'outside'):'')+'</small>')).join('');
 const selected=onPlatform()?calcOrigin():null;
 const quick=selected?.record?deviceTypes.flatMap(k=>selected.record[k].map((d)=>opt('doorHere:'+d,k==='elevator'?'lift':'signpost',devName(k)+' · '+doorName(d),esc(nm(S[selected.dir]))))).join(''):'';
 const tenants=(a.tenants||[]).map(([line,unit,cat])=>`<div class="lease">${badge(line)} ${esc(shopNames()[cat])}<code>${esc(localDetail(unit))}</code></div>`).join('');
 show('relocate',fixName()+' · '+nm(a),`<div class="rebase">${hint(platformPrompt())}${opt('ref12','map',tr('주변 시설과 연결통로','Landmarks & passages','周辺施設・連絡通路','附近设施与通道'))}${opt('sensor12','navigation',motionName12())}${opt('scan12:unit','scan-line',scanName12('unit'))}${levels12()}
 ${opt('setDoor','train-front',doorName(),selected&&state.anchorKey===selected.key?selected.start:'')}
 ${opt('findUnit','lift',unitName(),tr('스티커 확인','Check sticker','シールを確認','核对标签'))}
 ${onPlatform()&&state.tab==='exits'&&state.from!=='GTX'&&(state.exit||building())?opt('readSign','signpost',signPrompt()):''}
 ${opt('hereHall','gate',tr('대합실에 있어요','I’m in the concourse','コンコースにいます','我在站厅'))}
 ${opt('switchOrigin','arrow-right-left',tr('다른 역에 내렸어요','I got off at a different station','別の駅で降りました','我在其他车站下车了'))}
 ${n.length?`<h4>${tr('지금 도착한 출구','Exit reached','今いる出口','所在出口')}</h4><div class="exitgrid">${n.map(x=>bt('hereExit:'+x,exLabel(x)+exitName(x))).join('')}</div>`:''}
 ${quick?'<h4>'+nm(S[selected.dir])+' · '+doorName()+'</h4>'+quick:''}
 ${signRows?'<h4>'+t('fac')+'</h4>'+signRows:''}
 ${tenants?'<h4>'+tr('상가 번호 대조 · 위치와 영업 여부 미확인','Match unit signs · location and opening unverified','店舗区画番号の照合・位置と営業は未確認','核对铺位编号 · 位置与营业状态未核实')+'</h4>'+tenants:''}
 ${a.imgs.length?opt('view:original','map',t('original')):''}${opt('help','user-round',helpTitle())}</div>`)
}
function levelHere(item,x){
 const {id,l,r,k}=item;
 if(id!==state.id){resumeAtStation(id,l);if(id!==state.id)return}
 const floor=FIX.f[dKey(l,id)]?.[0]||floor9(id,l);
 if(x===floor){
  const hit=String(k==='e'?r[0]:r[1]).match(/(\d{1,2}-[1-4])$/);
  doorEditor(state.guiding);
  const dir=nextIds(l).find(n=>String(k==='e'?r[0]:r[1]).includes(S[n].n)&&DOOR[dKey(l)+':'+n]?.[k==='e'?'elevator':'escalator'].includes(hit?.[1]));
  Object.assign(editing,{l,dir:dir||'',start:dir?hit[1]:'',faces:0,kind:k==='s'?'escalator':'elevator'});
  drawEditor();return
 }
 const a=S[id],ns=exitsOf(a);
 const knownHall=(id===Y||id==='0150')&&x==='B1';
 show('level',nm(a)+' · '+x,hint(tr('같은 층의 표지를 대조해 주세요. 중간 정차층에서는 대합실 연결을 먼저 확인하세요.','Match a sign on this level. At an intermediate stop, check the connection to the concourse.','この階の標識を照合し、中間階ではコンコースへの接続を確認してください。','请核对此层标志。中间楼层须先确认通往站厅的方向。'))+opt('hereHall','gate',t('hall')+' · '+(knownHall?x:matchLocal()))+(a.imgs.length?opt('view:original','map',t('original')):'')+ns.map(n=>opt('hereExit:'+n,'exit',exitName(n))).join(''))
}
function gpsCandidate(point,err){
 if(err>20||!state.guiding||state.tab==='transfer')return '';
 const pairs=Object.entries(S[state.id].ex).map(([n,p])=>[n,distance(point,p)]).sort((a,b)=>a[1]-b[1]);
 if(!pairs.length||pairs[0][1]>18||pairs[1]&&pairs[1][1]-pairs[0][1]<=err*2)return '';
 return opt('hereExit:'+pairs[0][0],'locate-fixed',exitName(pairs[0][0])+' · '+tr('여기에 도착했어요','Confirm arrival here','到着を確認','我已到达此处'))
}
function assistAction(kind,v,extra){
 const a=S[state.id];
 switch(kind){
 case 'readSign':confirmSign();break;
 case 'setSign':applySign();break;
 case 'reanchor':relocate();break;
 case 'replay':speak('',true);break;
 case 'testvoice':announce(nm(a,true)+'. '+platformPrompt(),true);break;
 case 'findUnit':
  show('unit',unitName(),`<div class="rebase"><label for="idFind">${tr('현장 스티커 번호 7자리로 다른 역도 조회할 수 있어요.','Enter all 7 digits on the sticker to search across stations.','シールの7桁を入力すると他の駅も検索できます。','输入标签上的7位编号，可跨站查询。')}</label><input id="idFind" placeholder="0102-709" maxlength="10" type="text" inputmode="numeric" autocomplete="off"><div id="matchUnits" aria-live="polite"></div></div>`);
  $('#idFind').oninput=e=>locateUnit(e.target.value);locateUnit();break;
 case 'unitHere':foundUnit(v);break;
 case 'onLevel':levelHere(matches[v],extra);break;
 case 'atUnitExit':if(matches[v].id!==state.id)resumeAtStation(matches[v].id);fromObserved('e:'+extra);break;
 case 'setDoor':state.streetOnly=false;doorEditor(state.guiding);break;
 case 'doorHere':doorEditor(state.guiding);editing.start=v;editing.faces=0;drawEditor();break;
 case 'hereFac':{
  const [l,type,loc,paid]=a.fac[v],n=exitIn(loc,a);
  show('atFacility',t(type==='toilet'?'wc':'locker'),hint(badge(l)+' '+esc(localDetail(loc))+'<br>'+matchLocal())+(n?opt('hereExit:'+n,'exit',exitName(n)):'')+(paid!=='내부'?opt('hereHall','gate',t('hall')):'')+opt('setDoor','train-front',doorName())+opt('findUnit','lift',unitName())+(a.imgs.length?opt('view:original','map',t('original')):'')+opt('reanchor','locate-fixed',fixName()));break
 }
 case 'hereHall':fromObserved('hall');break;
 case 'hereExit':fromObserved('e:'+v);break;
 case 'switchOrigin':search('relocate');break;
 case 'rerail':resumeAtStation(v,extra);break;
 case 'ground':
  if(state.view==='indoor'&&state.streetOnly){state.streetOnly=false;render(true);break}
  state.streetOnly=true;state.view='indoor';state.full=false;state.expanded=false;render(true);break;
 default:
  if(!['plus','minus','reset','full','lang','close','language','night','reduce','loc','sources','streetPin','rewind','settings','star','voice','tip','expand','testvoice','saved','search','unfollow'].includes(kind))state.streetOnly=false;
  return false
 }
 return true
}


function arriveAt(id,line){
 const keep=state.goalHub,n=state.returnExit,p=state.destinationPOI;setStation(id,p,line);if(keep&&keep[0]===id){setLink12(id,keep[1]);return}
 if(n&&S[id].ex[n])setExit(n)
}
function a9Name(id){return S[id]?.n}
function floor9(id,l){
 if(l!=='9'||!NINE[id])return '';
 return ({'언주':'B5','선정릉':'B3','삼성중앙':'B2','봉은사':'B2','종합운동장':'B4','삼전':'B2','석촌고분':'B2','석촌':'B4','송파나루':'B2','한성백제':'B2','올림픽공원':'B3','둔촌오륜':'B1','중앙보훈병원':'B1'})[a9Name(id)]||''
}
function evList(key){
 const [id,l]=key.split(':');return l==='9'&&NINE[id]?NINE[id].units:FIX.e[key]||[]
}
const otherLines={
 KP:['Gimpo Goldline','金浦ゴールドライン','金浦金线'],U:['Uijeongbu LRT','議政府軽電鉄','议政府轻轨'],I:['Incheon 1','仁川1号線','仁川1号线'],I2:['Incheon 2','仁川2号線','仁川2号线'],G:['Gyeongchun','京春線','京春线'],K:['Gyeongui–Jungang','京義・中央線','京义·中央线'],A:['AREX','空港鉄道','机场铁路'],B:['Suin–Bundang','水仁・盆唐線','水仁·盆唐线'],S:['Shinbundang','新盆唐線','新盆唐线'],KK:['Gyeonggang','京江線','京江线'],E:['EverLine','龍仁軽電鉄','龙仁轻轨'],W:['Ui–Sinseol','牛耳新設線','牛耳新设线'],SH:['Seohae','西海線','西海线'],SL:['Sillim','新林線','新林线']
};
function foreignLine(k){return (lang===4?toHant(otherLines[k]?.[2]):otherLines[k]?.[lang-1])||L[k]?.[1]||k}
const phrases11=[
 ['서울교통공사','Seoul Metro','ソウル交通公社','首尔交通公社'],['서울시','Seoul City','ソウル市','首尔市'],['빠른하차','Quick exits','便利な乗車位置','快速下车'],['승강장 구조','Platforms','ホーム構造','站台结构'],['승강기번호','Lift IDs','機器番号','电梯编号'],['운행층','Floors','停止階','停靠楼层'],['역사도면 안내','Station plans','構内図','车站平面图'],['환승 엘리베이터 영상','Transfer lift video','乗換EV動画','换乘电梯视频'],['환승 위치','Transfers','乗換位置','换乘位置'],['시간표','Timetable','時刻表','时刻表'],['지하철','Metro','地下鉄','地铁'],['대합실','Concourse','コンコース','站厅'],['승강장','Platform','ホーム','站台'],['물품보관함','Lockers','ロッカー','寄存柜'],['화장실','Toilets','お手洗い','洗手间'],['엘리베이터','Lift','エレベーター','电梯'],['에스컬레이터','Escalator','エスカレーター','扶梯'],['출입구','Exit','出口','出口'],['출구','Exit','出口','出口'],['고객안전실','Service office','駅務室','站务室'],['교통섬','Traffic island','交通島','安全岛'],['나가는 곳','Way out','出口','出口'],['갈아타는 곳','Transfer','乗り換え','换乘'],['표 내는 곳','Gates','改札','闸机'],['개찰구','Gates','改札','闸机'],['내부','Inside','構内','内部'],['외부','Outside','構外','外部'],['상행','Up','上り','上行'],['하행','Down','下り','下行'],['방면','bound','方面','方向'],['방향','towards','方向','方向'],['연결통로','Passage','連絡通路','通道'],['환승','Transfer','乗り換え','换乘'],['맞은편','opposite','向かい','对面'],['인근','near','付近','附近'],['주변','near','付近','附近'],['부근','near','付近','附近'],['옆','beside','隣','旁'],['앞','in front','前','前'],['사이','between','間','之间'],['지상','Ground','地上','地面'],['고가','Elevated','高架','高架'],['계단','Stairs','階段','楼梯'],['중앙','Center','中央','中央'],['매표소','Ticket office','券売所','售票处'],['고객센터','Info desk','案内所','服务台'],['호기','Unit','号機','号机'],['번',' No. ','番','号'],['층',' floor','階','层'],['또는','or','または','或']
];
const byNative=new Map(all.map(a=>[a.n,a]));
function localDetail(input){
 const raw=String(input??'');
 if(!lang||!/[가-힣]/.test(raw))return raw;
 if(/^([가-힣]+)역?$/.test(raw)&&byNative.has(raw))return nm(byNative.get(raw));
 const fac=raw.match(/(?:^|[ (])((?:\d+(?:-\d+)?\s*(?:(?:,|·|또는|및|~)\s*)?)+)\s*번\s*(?:출입구|출구)/);
 if(fac&&!raw.includes('외부')){
  const exits=fac[1].match(/\d+(?:-\d+)?/g).join(' / ');
  const floor=raw.match(/(B\d+)|지하\s*(\d+)\s*층/),pre=floor?(floor[1]||'B'+floor[2])+' · ':'';
  const clause=/방면|방향|측/.test(raw)?tr('','Toward ','方面','方向'): /부근|주변|인근|옆|앞/.test(raw)?tr('','Near ','付近','附近'):'';
  return pre+(lang===1?clause:'')+tr('',(exits.includes('/')?'Exits ':'Exit ')+exits,exits+'番出口'+clause,exits+'号出口'+clause)
 }
 let s=raw.replace(/지하\s*(\d+)\s*층/g,'B$1').replace(/(B\d+)층/g,'$1')
 .replace(/(\d+)\s*호선/g,(_,n)=>lineName(n)).replace(/(\d+(?:-\d+)?)\s*번\s*(?:출구|출입구)/g,(_,n)=>exitName(n))
 .replace(/([가-힣]+)(?:역)?\s*(?=방면|측|방향)/g,(x,n)=>nm(byNative.get(n)||byNative.get(n.replace(/역$/,'')))+' ')
 .replace(/[가-힣]+/g,x=>x.length>1&&byNative.has(x)?nm(byNative.get(x)):x);
 for(const [ko,...variants]of phrases11)if(s.includes(ko))s=s.replaceAll(ko,' '+(lang===4?toHant(variants[2]):variants[lang-1])+' ');
 s=s.replace(/[가-힣ㄱ-ㅎㅏ-ㅣ]+/g,' ').replace(/\s+/g,' ').trim();
 return s&&/[0-9a-zA-Z\u3040-\u30FF\u3400-\u9fff]/.test(s)?s:t('unconfirmed')
}
function coverageInfo(a){
 const records=Object.keys(DOOR).filter(k=>k.startsWith(a.id+':'));
 return `<section class="coverage">${areaCoverage12(a)}<strong>${tr('이 역의 자료 범위','Station data coverage','この駅の収録範囲','本站数据范围')}</strong>
 <p>${tr('승강장 문 연결 방면','Directions with door data','ドア位置収録方面','有门号记录的方向')}　${records.length}<br>${unitName()}　${equipRows(a).length}<br>${tr('상가 임대 기록','Retail lease records','店舗区画記録','商铺记录')}　${a.tenants?.length||0}<br>${t('exit')}　${Object.keys(a.ex).length}</p>
 <p>${tr('기둥·벽·조명·광고·상가는 설명용 예시입니다. 상가 번호와 업종은 임대 자료 기준이며 현재 영업과 위치는 미확인입니다. 건물 높이·재질·간판·출구 시야는 일부 추정입니다.','Columns, finishes, lighting, ads and shops are illustrative. Unit numbers and categories are lease records. Locations, opening status, heights, signs and views are not field-verified.','柱・壁・照明・広告・店舗はイメージです。店舗番号と業種は賃貸資料に基づき、営業状況や位置、外観、看板、出口からの眺めは現地未確認です。','立柱、墙面、照明、广告和商铺均为示意。铺位编号与业态来自租赁资料，营业情况、位置、楼高、招牌及出口视野未经现场核实。')}</p></section>`
}
function networkPlan(a){
 const w=680,rows=a.l.length,n=exitsOf(a),h=232+rows*98+Math.ceil(n.length/8)*60;
 const svg=[],xy={};
 const write=(x,y,v,size=18,ink='#17314b',width=570)=>`<text x="${x}" y="${y}" fill="${ink}" font-size="${Math.min(size,width/Math.max(1,Array.from(v).length)*1.3)}" font-weight="700">${esc(v)}</text>`;
 function slab(y,body,accent='#4c78c8'){
  svg.push(`<g transform="translate(36 ${y})"><path fill="#cfdbed" d="M0 13L595 13L610 0V72L595 88H0Z"/><path fill="#fff" stroke="#bccade" d="M0 13L595 13L610 0H15Z"/><rect y="13" width="595" height="66" rx="6" fill="#fff"/><rect y="13" width="10" height="66" rx="5" fill="${accent}"/>${body}</g>`)
 }
 svg.push(write(40,46,nm(a,true)+'   ·   '+t('3d'),25));
 svg.push(write(40,75,tr('연결 관계 참고용 · 층 순서와 거리는 실제와 다릅니다','Connections only · Floor order and distances are schematic','接続の模式図・階の順番や距離は実際と異なります','连接示意 · 楼层顺序及距离与实际不同'),15,'#506582'));
 let y=95;
 n.forEach((id,i)=>{
  const x=43+i%8*75,top=y+Math.floor(i/8)*60;xy['e:'+id]=[x+30,top+23];
  svg.push(`<g tabindex="0" role="button" aria-label="${exitName(id)}" data-act="exit:${esc(id)}" style="cursor:pointer"><rect x="${x}" y="${top}" width="61" height="47" rx="12" fill="${id===state.exit?'#1460e9':'#ffd747'}"/>${write(x+11,top+29,id+(a.lift.includes(id)?' ↕':''),17,id===state.exit?'white':'#172a47',48)}</g>`)
 });
 y+=Math.ceil(n.length/8)*60;
 const c=a.fac.filter(x=>x[1]==='toilet').length,b=a.fac.filter(x=>x[1]==='locker').length;
 slab(y,write(27,52,t('hall'),22)+write(217,53,[c?t('wc'):'',b?t('locker'):'',a.lift.length?t('lift'):''].filter(Boolean).join(' · '),16,'#596d8a',360));
 xy.hall=[322,y+40];y+=98;
 for(const l of a.l){
  const k=dKey(l,a.id),loc=FIX.f[k]?.[0]||floor9(a.id,l)||'',next=nextIds(l,a.id),rec=next.map(d=>DOOR[k+':'+d]).filter(Boolean);
  const info=[...new Set(rec.flatMap(q=>q.elevator))].join(' / ');
  const title=lineName(l)+'  '+localDetail(loc)+(info?'   ↕ '+info:'');
  slab(y,write(27,40,title,20,'#132742',540)+write(27,66,next.map(id=>nm(S[id])).join('   ·   '),15,'#58708a',545),L[l][2]);xy[l]=[322,y+40];y+=98
 }
 return {w,h,focus:xy,html:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${svg.join('')}</svg>`,points:xy}
}


function architecture11(o,a){
 const f=FIX.f[o.k]||[],id=parseInt(a.id,10)||1,depth=+f[2],deep=depth>=22,open=/고가|지상|^[1-9]F/.test(f[0]||'')||V12.levels[o.k]?.[0]==='g';
 const metal=open||o.l==='GTX'||o.l==='A'||o.l==='9'||o.l==='S';
 return {deep,metal,open,id,round:metal||f[1]==='섬',bay:deep?.32:metal?.95:.64,lamps:deep?2.3:metal?3.05:2.7,tile:deep?.41:metal?.75:.52}
}

const signPrompt=()=>tr('대합실행 표지를 찾았어요','I see a concourse sign','コンコースの標識を確認','已看到站厅标志');
function confirmSign(){
 const o=calcOrigin(),levels=['B10','B9','B8','B7','B6','B5','B4','B3','B2','B1','1F','2F','3F','4F','5F'];
 const select=(id,list,now,label,formatter=x=>x)=>`<label>${label}<select id="${id}"><option value="">—</option>${list.map(l=>`<option value="${l}" ${l===now?'selected':''}>${formatter(l)}</option>`).join('')}</select></label>`;
 show('confirmFloor',signPrompt(),`<div class="rebase">${hint(tr('현장에서 탑승 위치와 출구 대합실 층을 확인한 경우만 입력하세요. 직접 입력한 층으로 이동 장면을 보여 드려요.','Only enter the boarding floor and exit concourse floor if you can confirm both on the sign. The preview uses your entries.','乗り場と出口コンコースの階を現地で確認できた場合のみ入力してください。入力した階に基づくイメージです。','仅在现场确认所在楼层及出口站厅层后填写。动画将以您输入的楼层为准。'))}
 ${select('device',deviceTypes,doorMethod(),tr('이동 수단','Facility','移動手段','设施'),devName)}
 ${select('levelStart',levels,o.floor,tr('현재 층','Current floor','現在の階','当前楼层'))}
 ${select('levelEnd',levels,'',tr('출구 대합실 층','Exit concourse floor','出口コンコース階','出口站厅层'))}
 <p id="levelError" role="alert"></p>${bt('setSign',t('go'),'primary')}</div>`)
}
function applySign(){
 const floor=$('#levelStart').value,to=$('#levelEnd').value,kind=$('#device').value;
 const rank=x=>x[0]==='B'?-Number(x.slice(1)):parseInt(x,10);
 if(!floor||!to||!kind||floor===to){$('#levelError').textContent=tr('수단과 서로 다른 두 층을 선택해 주세요.','Choose a facility and two different floors.','移動手段と異なる2つの階を選んでください。','请选择设施和两个不同楼层。');return}
 closeModal();endGuide();state.streetOnly=false;
 state.observed={key:dKey(),floor,to,kind};state.easy=kind==='elevator';state.preference=kind;
 if(rank(to)<rank(floor)&&kind!=='elevator')state.observed.down=true;
 startIndoor()
}

