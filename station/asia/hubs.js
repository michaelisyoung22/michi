'use strict';
if(!V12.levels)V12.levels={};
if(!V12.pfdir)V12.pfdir={};
if(typeof window!=='undefined')window.michiBuild='17p';
// A ticket check, transfer gate and exit gate are distinct decisions.
// Verified changes of level are explicit. In particular B1 is NOT a universal hall.
const GTX12={
 '9000':['X101','B9','B8','B1'],'9001':['X102','B7','B6','B1'],
 '1953':['X103','B8','B7','1F'],'0311':['X105','B8','B7','B1'],
 '0150':['X106','B3','B2','B1'],'0339':['X108','B4','B2','B1'],
 '1512':['X109','B5','B4','B2'],'1863':['X110','B4','B3','B2'],
 '0011':['X111','B6','B5','B4']
};
for(const [key,data] of Object.entries(V12.pf))if(!floor9(...key.split(':')))FIX.f[key]=data;
for(const [id,[code,f]] of Object.entries(GTX12))FIX.f[id+':GTX']=[f,id==='0339'?'섬':['1863','1512'].includes(id)?'상':'',''];
const floor12=(id,l)=>(id===state.id&&l===state.from&&state.anchorKey===currentKey()&&V12.pfdir[state.anchorKey])||FIX.f[id+':'+l]?.[0]||floor9(id,l)||'';
function stationLevels13(id){
 const rows=[];
 for(const l of S[id].l){
  const k=id+':'+l,[zone,hall,pass]=V12.levels[k]||[];
  const dirs=nextIds(l,id).flatMap(u=>V12.pfdir[k+':'+u]?[nm(S[u])+' · '+V12.pfdir[k+':'+u]]:[]);
  const floor=dirs.length?dirs.join(' / '):localDetail(floor12(id,l))||(zone==='g'?tr('지상','Above ground','地上','地面或高架'):zone==='u'?tr('지하','Underground','地下','地下'):'');
  const parts=[floor&&t('platform')+' '+floor, hall&&hall12()+' '+hall,pass&&walk12()+' '+pass].filter(Boolean);
  if(parts.length)rows.push('<p class="wc12">'+badge(l)+' '+esc(parts.join(' · '))+'</p>')
 }
 return rows.length?'<h4>'+tr('층별 표지 확인','Check level signs','階別の表示','核对楼层标志')+'</h4>'+rows.join(''):''
}
const width12=l=>l==='GTX'?3:4;
const count12=(r,l)=>l==='GTX'?8:r?.cars||10;
const allLinks=id=>V12.links[id]||[];
const building=()=>state.tab==='exits'?allLinks(state.id).find(x=>x[0]===state.hub&&x[6]!=='old'):null;
const place12=x=>lang?x[3]:x[2];
const side12=x=>x[4]?tr('출구 '+x[4]+' 방면','Toward Exit '+x[4],x[4]+'番出口方面',x[4]+'号出口方向'):'';
const hall12=()=>tr('대합실','Concourse','コンコース','站厅');
const walk12=()=>tr('연결통로','Passage','連絡通路','连接通道');
const hubsTitle=()=>tr('기차 · 버스 · 연결시설','Rail, buses & buildings','鉄道・バス・接続施設','铁路、巴士与连接设施');
const onSite12=()=>tr('현장 표지와 개방 시간을 확인하세요.','Check signs and opening hours.','現地の案内と利用時間をご確認ください。','请确认现场标志和开放时间。');
const signOf12=(n)=>tr(n+' 표지를 따라가세요.','Follow signs for '+n+'.',n+' の案内に従ってください。','请跟随 '+n+' 的标志。');
const gateName=()=>tr('개찰구','Fare gates','改札','闸机');
const rail12=x=>x&&['rail','shared'].includes(x[6]);
const lane12=(x)=>[lineName(x[1]),side12(x),x[5]].filter(Boolean).join(' · ');
const indoorOnly=()=>building()&&building()[6]!=='outdoor';
const checkFloor12=()=>tr('현장에서 버튼의 행선층과 정차 여부를 확인하세요.','Match the button and stops before boarding.','行き先と停止階を乗る前に確認してください。','乘坐前请确认按钮和停靠楼层。');
const special12=x=>x[6]==='liftExit'?tr('표지·승강기 기준','Lift and sign directions','出口表示・エレベーター','出口标志与电梯'):x[6]==='old'?tr('과거 명칭 · 경로 제외','Historical · no routing','旧名称・経路なし','旧名 · 不提供路线'):x[6]==='outdoor'?tr('지상 이동','Outdoor walk','地上経由','经地面'):x[6]==='bridge'?tr('육교','Footbridge','歩道橋','天桥'):rail12(x)?tr('열차 환승','Rail connection','列車乗換','铁路换乘'):walk12();
function linksUI(id=state.id){
 const a=allLinks(id);if(!a.length)return '';
 return '<h4>'+hubsTitle()+'</h4>'+a.map(x=>opt('building:'+id+':'+x[0],rail12(x)?'train-front':'landmark','<b>'+esc(place12(x))+'</b><small>'+esc(lane12(x)+' · '+special12(x))+'</small>',building()===x?icon('check',19):'')).join('')
}
function shortcuts12(){
 let b=building(),a=allLinks(state.id),g=GTX12[state.id];
 if(!a.length&&!g)return '';
 const p=a.find(rail12)||a.find(q=>q[6]==='bus')||a[0];
 return '<div class="connect12">'+(g?bt('gtx:'+state.id,'<strong>GTX-A</strong> '+g[1]+icon('chevron-right',15),state.from==='GTX'?'gtxon':'gtx'):'')+(p?bt('links',icon(rail12(p)?'train-front':'landmark',16)+'<span>'+esc(b?place12(b):rail12(p)?p[3].includes('KTX')?'KTX · '+walk12():'SRT · '+walk12():p[6]==='liftExit'?t('pickExit'):p[6]==='bus'?tr('버스 · 백화점','Buses & shops','バス・百貨店','巴士与商场'):walk12())+'</span><b>'+a.filter(x=>x[6]!=='old').length+'</b>'+icon('chevron-right',15),'linkbtn'):'')+'</div>'
}
function search12(q,f){
 if(!q||f==='saved'||searchKind==='relocate')return '';
 let out='',hits=[];
 if(searchKind==='station'&&f==='all')for(const [id,g] of Object.entries(GTX12)){
  const a=S[id],ns=[a.n,nm(a),a.en,'GTX-A',g[0]];
  if(ns.some(z=>normalize(z)===q)||[...ns.slice(0,3)].some(z=>['gtx','gtxa','지티엑스'].some(t=>[normalize(z)+t,t+normalize(z)].includes(q)))||q==='gtx'||q==='지티엑스')
   out+=opt('gtx:'+id,'train-front','<b>'+esc(nm(a,true))+' · GTX-A</b><small>'+g[0]+'　'+g.slice(1).join(' → ')+'</small>')
 }
 const exact=all.find(a=>normalize(a.n)===q||normalize(a.en)===q||normalize(nm(a))===q);
 if(exact&&f==='all')return out;
 for(const [id,entries] of Object.entries(V12.links))for(const x of entries){
  if(x[6]==='old')continue;
  const a=S[id],keys=[x[2],x[3],a.n+x[2],nm(a)+x[3],x[2]+a.n,a.n+x[3],x[3]+a.n,...(rail12(x)?['ktx','srt'].filter(w=>x[3].toLowerCase().includes(w)).flatMap(w=>[w+a.n,a.n+w,w+normalize(a.n),normalize(a.n)+w]):[]),...(x[6]==='honam'?['고속버스','호남선','센트럴시티','centralcity']:[]),...(x[6]==='bus'?['고속버스','경부선','영동선']:[])];
  if(keys.some(v=>normalize(v).includes(q))&&![normalize(a.n),normalize(a.en)].includes(q))hits.push([id,x])
 }
 return out+hits.slice(0,45).map(([id,x])=>opt((searchKind==='dest'?'destHub:':'building:')+id+':'+x[0],rail12(x)?'train-front':'landmark','<b>'+esc(place12(x))+'</b><small>'+esc(nm(S[id],true)+' · '+lane12(x))+'</small>')).join('')
}
function setLink12(id,key,from){
 state.preferLine12=null;const b=allLinks(id).find(x=>x[0]===key);if(!b||b[6]==='old'){notify(onSite12());return}
 closeModal();
 if(id!==state.id)setStation(id,null,from||b[1]);
 endGuide();Object.assign(state,{hub:key,poi:null,altLift:false,streetOnly:false,tab:'exits',expanded:false,full:false,view:'indoor',goalHub:null});
 if(from&&S[id].l.includes(from)){state.from=from;state.anchorKey='';state.dir='';state.door=''}
 if(b[6]==='outdoor')state.exit=b[4];
 else state.exit='';
 render(true);$('#panel').scrollTop=0
}
function optionSeoul12(leg){
 if(state.id!=='0150'||!(state.from==='GTX'&&leg.l==='1'||state.from==='1'&&leg.l==='GTX'))return '';
 const active=state.easy?tr('B1 환승대합실 · 엘리베이터','B1 hall · lifts','B1乗換階・エレベーター','B1 换乘大厅 · 电梯'):tr('1호선 전용 환승통로','Line 1 dedicated passage','1号線専用乗換通路','1 号线专用换乘通道');
 return '<div class="connector12">'+esc(active)+'<small>'+tr('엘리베이터 우선 설정으로 경로를 바꿀 수 있어요.','Switch lift preference to change the route.','エレベーター優先設定で経路を変更できます。','可切换电梯优先设置来更改路线。')+'</small></div>'
}
function route12(){
 const p=new URLSearchParams(location.search),id=p.get('gtx')||p.get('station');
 if(!id||!S[id])return false;
 const a=S[id],links=allLinks(id);
 const b=links.find(x=>x[0]===p.get('hub')&&x[6]!=='old')||(!p.has('hub')&&!p.has('to')&&!exitsOf(a).length&&links.length===1&&links[0][6]==='terminalAir'?links[0]:null);
 const l=p.has('gtx')&&GTX12[id]?'GTX':a.l.includes(p.get('line'))?p.get('line'):b?.[1]||a.l[0];
 Object.assign(state,{id,from:l,view:'indoor',exit:b?b[6]==='outdoor'?b[4]:'':exitsOf(a)[0]||'',hub:b?.[0]||'',tab:'exits',expanded:false});
 if(p.get('via')==='lift')state.easy=true;
 if(p.get('via')==='passage'&&id==='0150'&&l==='GTX'&&p.get('to')){state.easy=false;state.preference='escalator'}
 if(p.get('exit')&&!b&&a.ex[p.get('exit')])state.exit=p.get('exit');
 if(p.get('to')&&S[p.get('to')]&&id!==p.get('to'))Object.assign(state,{dest:p.get('to'),tab:'transfer',hub:null});
 if(p.get('run')==='1'&&buildSteps().length)state.guiding=true;
 return true
}
function hubAction(k,v,e){
 switch(k){
 case 'chooseTour':chooseTour12();break;
 case 'fixTour':setTour12(records12()[Number(v)]);break;
 case 'links':show('links',nm(S[state.id],true),'<div class="buildlist">'+linksUI()+'</div>'+hint(onSite12(),2)+opt('sources','info',t('src')));break;
 case 'gtx':
  state.preferLine12=null;closeModal();if(v!==state.id)setStation(v,null,'GTX');
  else {endGuide();Object.assign(state,{from:'GTX',anchorKey:'',door:'',dir:'',streetOnly:false,observed:null,view:'indoor',expanded:false});if(state.tab==='fac')state.tab='exits';render(true)}
  gtxPanel();break;
 case 'building':setLink12(v,e);break;
 case 'destHub':
  if(v===state.id)setLink12(v,e);
  else{closeModal();endGuide();Object.assign(state,{goalHub:[v,e],tab:'transfer',dest:v,hub:null,returnExit:'',destinationPOI:null,view:'lineMap',full:false,expanded:false});render(true)}break;
 case 'level12':closeModal();state.guiding=true;state.step=Number(v);state.view='indoor';guideStep();notify(againName());break;
 case 'ref12':refPanel();break;
 case 'unit12':unit12(v);break;
 case 'fromUnit12':
   if(v!==state.id)resumeAtStation(v,e);
   else if(state.guiding)fromObserved(e);
   else{closeModal();state.from=e;state.anchorKey='';state.dir='';if(state.tab==='fac')state.tab='exits';state.view='indoor';render(true)}
   break;
 case 'corr12':corr12();break;
 
 case 'sensor12':sensorPanel12();break;
 case 'sensorOn12':motion12();break;
 case 'sensorOff12':stopMotion12();closeModal();break;
 case 'scan12':scan12(v);break;
 case 'useTime12':useTime12();break;
 case 'fetch12':requestLive12();break;
 case 'widen12':liveMode12();break;
 case 'stoplive12':clearLive12();closeModal();renderMap();break;
 default:return false
 }return true
}
const waypoint12=(title,body,fields={})=>({stage:'junction',symbol:'signpost',title,body,sign:title,...fields});
const gate12=(xfer=false,info='')=>waypoint12(xfer?tr('환승 게이트','Transfer gates','乗換改札','换乘闸机'):gateName(),info||tr('표시된 개찰구에서 카드를 태그하세요. 이미 통과했다면 건너뛰세요.','Tap at the marked gate. Skip if already through.','指定の改札でタッチ。通過済みなら次へ。','在指定闸机刷卡，已通过请跳过。'),{card:true,stage:'gate',symbol:'credit-card'});
function ride12(from,to,body,kind='elevator',unit=''){
 const rank=x=>x?.startsWith('B')?-Number(x.slice(1)):parseInt(x);
 return waypoint12(from+' → '+to+' · '+devName(kind),body||checkFloor12(),{symbol:kind==='elevator'?'lift':'arrow-up-to-line',stage:'rise',kind,from,to,down:rank(from)>rank(to),unit})
}
function start12(o,target){
 const g=o.l==='GTX'&&GTX12[o.id],b=[g?.[0],o.floor,o.start&&state.anchorKey===o.key?doorName(o.start):t('platform')].filter(Boolean).join(' · ');
 if(g&&nextIds(o.l,o.id).length===1)return waypoint12(b,tr('종착 승강장입니다. 내린 뒤 ','End of the line. After leaving the train, ','終点です。降りたら','这里是终点站。下车后')+signOf12(target),{stage:'platform',symbol:'train-front',target:o.l,anchor12:true});
 return waypoint12(b,tr('현재 승강장과 다음 역을 대조하세요. ','Check the platform and next stop. ','ホームと次の駅を照合してください。','请核对站台和下一站。')+[lineName(o.l),nm(S[o.dir]),target].filter(Boolean).join(' · '),{stage:'platform',symbol:'train-front',target:o.l,anchor12:true})
}
function gtxPanel(){
 const g=GTX12[state.id];
 show('gtx',nm(S[state.id],true)+' · '+g[0],'<div class="gtxcard"><b>GTX-A　'+t('platform')+'　'+g[1]+'</b><p>'+g.slice(1).join('　→　')+'</p><small>'+tr('대합실 경유 기준 · 선택한 목적지에 따라 달라져요.','Concourse route varies by destination.','改札階経由の例。目的地により異なります。','经站厅示例，依目的地而异。')+'</small></div>'+opt('door','locate-fixed',doorName()+' · 1-1 ~ 8-3')+opt('to','exit',t('pickExit'))+linksUI()+opt('tab:transfer','arrow-right-left',t('change'))+hint(tr('운정중앙–서울역과 수서–동탄은 별도 구간입니다.','Unjeong Jungang–Seoul and Suseo–Dongtan operate separately.','雲井中央〜ソウルと水西〜東灘は別区間です。','云井中央至首尔、 水西至东滩分段运营。'),2)+opt('sources','info',t('src')))
}

function gtxSteps12(o,to='',b=null,r=null){
 const id=o.id,g=GTX12[id],[code,p,m,c]=g,n=state.exit,change=!!to,sign=change?lineName(to):b?place12(b):exitName(n);
 const nextId=r?.ids[1],platformSign=nextId?lineName(to)+' · '+nm(S[nextId]):sign;
 const lift=devName('elevator'),hall=hall12(),list=[start12(o,sign)];
 const up=id==='0150'?lineName('1')+' · '+lineName('4'):id==='0339'&&!change?'SRT · B1':m;
 const firstSign=tr('올라가는 곳','Way up','上り','上行')+' · '+up;
 list[0].body=tr('내린 뒤 ','After exiting the train, ','降車後、','下车后，')+signOf12(firstSign);
 list[0].direction12=firstSign;
 if(o.target&&o.index>=0)list[0]=platformWalk(o);
 const go=(a,z,msg,unit='',k='elevator')=>list.push(ride12(a,z,msg,k,unit));
 const mark=(name,msg,fields)=>list.push(waypoint12(name,msg,fields));
 const gate=x=>list.push(gate12(x));
 const swap=tr('내린 뒤 다른 엘리베이터로 갈아타세요.','Leave this lift and change to another.','降りたら別のエレベーターに乗り換えてください。','出电梯后请换乘另一部电梯。');
 const fast=tr('고속 엘리베이터','Express lift','高速エレベーター','高速电梯');
 const transfer=tr('환승통로','Transfer passage','乗換通路','换乘通道');
 const hallSign=tr('나가는 곳','Way out','出口','出口');
 const next=()=>signOf12(sign);
 const es=!state.easy&&(state.preference==='escalator'||(id==='0150'&&to==='1'))&&['0150','9001','0311'].includes(id)?'escalator':'elevator';
 if(id==='0011'&&b?.[6]==='shared'){
  list[0].direction12='SRT · B6';
  list[0].body=tr('먼저 승차권의 열차 번호와 맞은편 SRT 행선지를 비교하세요.','First match the train number and destination with the SRT across the platform.','まず向かいのSRTの列車番号と行先をきっぷと照合してください。','先核对车票与对面 SRT 的车次和目的地。');
  mark('B6 · SRT',tr('맞은편 열차의 번호와 내 표의 타는 곳이 일치하는지 먼저 확인하세요. GTX 하차 태그 후 별도 승차권으로 타세요.','Check the opposite train and track against your ticket. Tap out of GTX. A separate ticket is required.','向かいの列車番号と乗り場を照合し、GTXをタッチ出場。別途乗車券が必要です。','先核对对面列车和站台号，刷卡出 GTX，另需车票。'),{from:'B6'});
  mark('B5 · SRT',tr('다른 승강장이면 B5 개찰구로 올라가 승차권의 타는 곳 표지를 찾으세요.','Only for another track, go to the B5 gates and follow your track number.','別のホームの場合のみB5改札へ上がり、指定ホームを確認。','仅需换站台时，上至 B5 闸机并查找指定站台。'));return list
 }
 if(id==='0150'){
  go(p,m,tr('B3 승강장에서 B2로 한 층 먼저 올라가세요.','Go up one level from the B3 platform to B2.','B3ホームからまず1階分上がりB2へ。','从 B3 站台先上一层至 B2。'),'',es);
  if(to==='1'&&!state.easy){
   mark('B2 · '+lineName('1')+' · '+transfer,tr('1호선 전용 환승통로 표지를 찾으세요. B1 대합실로 올라가기 전에 갈라집니다.','Look for the dedicated Line 1 passage before the ascent to the B1 hall.','B1コンコースへ上がる手前で1号線専用の乗換通路を探してください。','上到 B1 站厅前，找到 1 号线专用换乘通道。'),{from:m});
   list.push(gate12(true,tr('1호선 전용 통로를 따라 환승 개찰구에서 카드를 찍으세요. 통제 중이면 B1 환승대합실을 이용하세요.','Follow the Line 1 passage. Tap at the transfer gate. If closed, use the B1 transfer hall.','専用通路の乗換改札でタッチ。閉鎖中はB1乗換コンコースへ。','在专用通道换乘闸机刷卡。若关闭，请经 B1 换乘大厅。')));
   mark(platformSign,signOf12(platformSign),{stage:'corridor'});
   return list
  }
  mark('B2 · '+lineName('1')+' / '+lineName('4'),signOf12(lineName('1')+' · '+lineName('4'))+' '+(es==='elevator'?swap:tr('긴 상행 에스컬레이터를 찾으세요.','Find the long up escalator.','長い上りエスカレーターへ。','找长上行扶梯。')),{from:m});
  go(m,c,tr('B1에서 내린 뒤 경의중앙선 쪽의 환승·출구 표지를 대조하세요.','At B1 look for transfer and exit signs toward Gyeongui–Jungang.','B1で京義・中央線側の乗換・出口案内を確認。','在 B1 京义中央线方向核对换乘和出口标识。'),'',es);
  if(change){
   gate(true);
   if(to==='K'){
    mark('B1 · '+lineName('K'),signOf12(lineName('K')+' · '+lift+' → '+hall));
    mark('2F · '+lineName('K'),tr('경의중앙선 맞이방에서 신촌 방면 전철 표지를 확인하세요. KTX 타는 곳과 구분하세요.','In the Gyeongui–Jungang concourse, look for the local train toward Sinchon. Check the KTX signs separately.','京義・中央線のコンコースで新村方面の電車の表示を確認してください。KTXのりばと区別してください。','在京义·中央线站厅确认开往新村的电车标志，注意区分 KTX 乘车区。'),{from:'2F',stage:'corridor'});
    mark('1F · '+platformSign,signOf12(platformSign)+' '+checkFloor12(),{from:'1F',stage:'corridor'})
   }
   else if(to==='A')mark('AREX',tr('1·4호선 환승통로에서 공항철도 표지를 확인하세요. 일반열차와 직통열차의 승차권이 달라요.','Check AREX signs in the Line 1/4 transfer passage. Express and all-stop tickets differ.','1・4号線連絡通路で空港鉄道の案内を確認。直通と一般は別の乗車券です。','在1、4号线换乘通道找机场铁路，直达和普通车票不同。'));
   else if(to==='1'||to==='4'){
    const title=to==='1'?platformSign:exitName('12')+' · '+platformSign;
    mark('B1 · '+title,signOf12(title)+' '+tr('승강장행 엘리베이터를 찾으세요. 필요하면 호출 버튼을 누르세요.','Find the platform lift. Use the call button for help.','ホーム行きのエレベーターへ。必要なら呼出ボタンを押してください。','找到前往站台的电梯。需要帮助时请按呼叫按钮。'),{from:c});
    go('B1','B2',signOf12(platformSign))
   }else mark('B1 · '+sign,next());
  }else{mark('B1 · '+(rail12(b)?'KTX':hallSign),rail12(b)?tr('1·4호선 환승 게이트에 들어가기 전에 기차 타는 곳 표지를 찾으세요.','Look for KTX before entering the Line 1/4 transfer gates.','1・4号線の乗換改札に入る前にKTX表示を探してください。','进1、4号线换乘闸机前先找 KTX 标志。'):next());gate(false)}
  return list
 }
 if(id==='9000'||id==='9001'){
  go(p,m,signOf12(hall+' · '+fast),'',es);
  mark(m+' · '+fast,id==='9000'?tr('고속 엘리베이터 홀에서 B1 복합환승센터 버튼을 확인하세요.','At the express lifts check the B1 Transit Center button.','高速エレベーターでB1複合乗換センターを確認。','在高速电梯厅确认 B1 换乘中心按钮。'):tr('B6에서 B1 개찰구로 연결되는 고속 승강기를 찾으세요.','Find the express lift from B6 to the gates on B1.','B6からB1改札行きの高速エレベーターへ。','在 B6 找前往 B1 闸机的高速电梯。'),{from:m});
  go(m,c,next());gate(false)
 }else if(id==='1953'){
  go(p,m,signOf12(transfer));
  const old=change||Number(n)<6;
  const z=old?'2F':'1F';
  mark('B7 · '+(old?'3 · '+lineName('SH')+' · '+lineName('K'):'6 · 7 · 8'),old?signOf12(transfer+' · '+lift):signOf12('GTX-A · '+hall),{from:m});
  go(m,z,checkFloor12());if(change&&to==='3')mark('2F · '+lineName('3'),tr('내려서 왼쪽 환승 게이트를 확인한 뒤 3호선 표지를 따라가세요.','Look left for the transfer gate, then follow Line 3.','降りて左の乗換改札から3号線へ。','出电梯后确认左侧换乘闸机，前往3号线。'),{from:z,turn:-1});
  if(change&&to==='3')Object.assign(list.at(-1),{from:'2F',turn:-1});
  if(change&&['SH','K'].includes(to))mark('2F · '+lineName(to),tr('엘리베이터에서 내리면 오른쪽 서해선·경의중앙선 환승 게이트로 가세요.','Leave the lift and turn right for the Seohae and Gyeongui–Jungang transfer gates.','降りて右側の西海線・京義中央線乗換改札へ。','出电梯后右转，前往西海线、京义中央线换乘闸机。'),{from:'2F',turn:1});
  gate(change);
  if(to==='3')go('2F','3F',signOf12(platformSign));
  if(change&&['SH','K'].includes(to)){
   go('2F','3F',signOf12(transfer));
   mark('3F · '+platformSign,signOf12(platformSign+' · '+lift),{from:'3F'});
   go('3F','1F',signOf12(platformSign));
  }
 }else if(id==='0311'){
  go(p,m,signOf12(transfer),'',es);
  const z=to==='6'?'B4':'B1';
  mark(m+' · '+lineName(to||'3'),signOf12(lineName(to||'3')+' · '+z),{from:m});
  go(m,z,to==='6'?tr('B4는 6호선 환승 대합실입니다. 승강장은 한 층 아래입니다.','B4 is the Line 6 transfer hall. Its platform is one level below.','B4は6号線乗換階です。ホームはさらに1階下です。','B4 是6号线换乘厅，站台在下一层。'):signOf12(lineName('3')+' · '+hall));
  gate(change);
  if(change)go(z,to==='6'?'B5':'B2',signOf12(platformSign));
  else mark('B1 · '+(['3','4','5'].includes(n)?'3 · 4 · 5':'1 · 2 · 6 · 7'),next(),{from:z})
 }else if(id==='0339'){
  if(change){
   go(p,m,signOf12(transfer+' · 3 / '+lineName('B')));
   mark('3 · '+lineName('B'),signOf12(transfer));gate(true);
   mark(platformSign,tr('공개 경로에 휠체어리프트가 포함됩니다. 직원에게 이용을 요청하세요.','The published route includes a wheelchair lift. Ask staff for assistance.','公表経路には車いす用リフトがあります。係員にご相談ください。','公开路线含轮椅升降机，请联系工作人员。'))
   if(to==='3')mark('B2 · '+platformSign,signOf12(platformSign),{from:'B2',stage:'corridor'});
   if(to==='B'){
    const dirSign=nextId==='1031'?tr('인천 · 수원','Incheon · Suwon','仁川・水原','仁川 · 水原'):tr('청량리 · 왕십리','Cheongnyangni · Wangsimni','清凉里・往十里','清凉里 · 往十里');
    mark(dirSign+' · '+lift,signOf12(dirSign+' · '+lift));
    mark('B4 · '+platformSign,signOf12(platformSign),{from:'B4',stage:'corridor'})
   }
  }else{
   go(p,c,signOf12('B1 · '+(rail12(b)?'SRT':hall)), '',state.easy?'elevator':'escalator');
   gate(false);if(!b)mark('B1 · '+hall,next(),{from:c})
  }
 }else if(id==='1512'){
  go(p,m,signOf12(transfer),o.dir==='0339'?'2268-770':'');
  if(change){mark('B4 · '+lineName('KK'),signOf12(lineName('KK')+' · '+transfer));gate(true);go(m,'B3',signOf12(platformSign),nextId==='4311'?'2268-773':nextId==='1860'?'2268-774':'')}
  else{go(m,c,signOf12('B2 · '+hall),'2268-775');gate(false);
   const u=({1:'2268-790',4:'2268-790',3:'2268-789',5:'2268-769'})[n];if(u)mark('B2 · '+lift+' '+u,signOf12(['1','4'].includes(n)?'1 · 4':n),{from:c})}
 }else if(id==='1863'){
  go(p,m,signOf12(transfer));
  const ramp=tr('경사형 엘리베이터','Inclined lift','斜行エレベーター','斜行电梯');
  mark(m+' · '+ramp,signOf12('B2 · GTX-A · '+hall),{from:m});
  go(m,c,signOf12('B2 · '+hall),ramp);
  mark('B2 · '+(change||Number(n)<4?lineName('B'):'4 · 5'),tr('고객안전센터 옆 화장실을 기준으로 방향 표지를 확인하세요.','Look for signs near the restroom by the service center.','案内所横のお手洗いを目印に案内を確認。','以客服中心旁的洗手间为参照确认标志。'),{from:c});
  if(change)go(c,'B3',signOf12(platformSign));else gate(false)
 }else if(id==='0011'){
  go(p,m,signOf12('GTX-A · '+gateName()));gate(false);
  go(m,c,signOf12('SRT · '+hall));mark('B4 · SRT',tr('매표소와 역무실 앞에서 출구 안내판을 찾으세요.','Check exit signs near the ticket office and station office.','きっぷ売り場と駅事務室の前で出口案内を確認。','在售票处和站务室前查找出口标志。'),{from:c})
 }
 return list
}


// Derive a hall only from the first explicit platform-to-concourse lift.
// Do not infer a floor from the depth of the origin, or reverse a transfer.
const liftsToHall13=new Map();
for(const [key,steps] of Object.entries(V12.tours)){
 const [id,line,dir]=key.split(':');
 if(!/^대합실 방향 엘리베이터 탑승$/.test(steps[1]||''))continue;
 const a=steps[0].match(/^\((B\d+|\d+F)\).*승강장/),b=steps[2]?.match(/^\((B\d+|\d+F)\) 대합실/);
 if(!a||!b||a[1]===b[1])continue;
 const k=[id,line,dir].join(':');
 if(!liftsToHall13.has(k))liftsToHall13.set(k,new Set());
 liftsToHall13.get(k).add(a[1]+'|'+b[1])
}
function hallSpan13(o){
 if(o.l==='GTX'||o.knownHall||(V12.pfdir[o.key]&&state.anchorKey!==o.key))return null;
 const refs=liftsToHall13.get(o.key);
 if(refs?.size!==1)return null;
 const [from,to]=[...refs][0].split('|');
 if(o.floor&&o.floor!==from||o.other&&o.other!==to)return null;
 return {from,to}
}
function toConcourse13(o,name){
 const span=o.source13?{from:o.floor,to:o.hall}:hallSpan13(o);
 if(span&&state.easy){
  const ids=o.lifts.filter(q=>q[1].split('-').includes(span.to)).map(q=>q[2]).filter(Boolean).slice(0,3).join(' / ');
  const note=span.to+' · '+hall12()+' · '+name;
  const step=ride12(span.from,span.to,signOf12(note)+' '+checkFloor12(),'elevator',ids);
  step.record12=true;return step
 }
 if(state.easy&&o.kind==='elevator'&&o.other&&o.floor&&o.equipment&&!o.knownHall){
  return ride12(o.floor,o.other,o.equipment[2]+' · '+tr('출구 방향과 정차층을 모두 확인한 뒤 타세요.','Check the exit direction and listed stop before boarding.','出口方面と停止階の両方を確認して乗ってください。','先核对出口方向和停靠楼层。'),'elevator',o.equipment[2])
 }
 const title=(o.floor?o.floor+' → ':'')+(o.hallSign?o.hallSign+' · ':'')+hall12();
 return waypoint12(title,signOf12((state.easy?devName('elevator')+' · ':'')+name)+' '+(equipHint12(o)||checkFloor12()),{stage:'unknown',from:o.floor})
}
const checkSticker13=no=>tr('승강기 번호 '+no+'를 확인하세요.','Check lift ID '+no+'.','エレベーター番号 '+no+' を確認してください。','请核对电梯编号 '+no+'。');
function korailExit13(o,base){
 const id=o.id,n=state.exit;
 if(!['1206','1750','1917','1876'].includes(id)||!n||!onPlatform()||state.observed?.key===o.k||!state.easy||o.field)return base;
 const ex=exitName(n),s=[];
 const prompt=(title,text,extra={})=>s.push(waypoint12(title,text,extra));
 const ev=devName('elevator');
 if(id==='1750'){
  const west=Number(n)<=4,wing=west?tr('서편','West','西側','西侧'):tr('동편','East','東側','东侧');
  const ids=west?(Number(n)<3?'2043-171':'2043-172'):(Number(n)<7?'2043-173':'2043-240');
  s.push(start12(o,walk12()+' · B1'),ride12('B2','B1',signOf12(walk12()+' · B1')),gate12(false));
  prompt(wing+' · '+(west?'1 – 4':'5 – 8'),signOf12(wing+' · '+ex)+' '+tr('KTX 승강장으로 내려가는 통로와 구분하세요.','Keep clear of the passages down to KTX tracks.','KTXホームへ下りる通路と区別してください。','注意区分下行至 KTX 站台的通道。'),{from:'B1',stage:'corridor'});
  prompt(wing+' · '+ev+' · 1F',tr('같은 쪽에서 대조할 번호 ','Lift to check on this side ','同じ側の確認用番号 ','同侧电梯参考编号 ')+ids+' · '+checkFloor12(),{from:'B1',symbol:'lift'});
 }else if(id==='1206'){
  const ids={'1207':'2073-397','1205':'2073-398'},end=n==='1'?'2073-395':'2073-396';
  const confirmed=state.anchorKey===o.key&&ids[o.dir];
  prompt('1F → 2F · '+walk12(),confirmed?nm(S[o.dir])+' · '+checkSticker13(confirmed):tr('용문 방면 2073-397, 문산 방면 2073-398. 현재 승강장 방면을 확인하세요.','Yongmun side 2073-397. Munsan side 2073-398. Check your platform.','龍門方面は2073-397、文山方面は2073-398。ホームの方面を確認してください。','龙门方向 2073-397，汶山方向 2073-398。请核对站台方向。'),{stage:'unknown',symbol:'lift'});
  s.push(gate12(false));
  prompt(ex+' · '+end,checkSticker13(end)+' '+signOf12(ex),{symbol:'lift',stage:'corridor'});
 }else if(id==='1917'){
  prompt(ev+' · '+hall12(),tr('개찰구 안쪽에서 연천 방면 2273-448 또는 인천 방면 2273-449를 확인하세요.','Inside the gates, check 2273-448 on the Yeoncheon side or 2273-449 on the Incheon side.','改札内で漣川方面は2273-448、仁川方面は2273-449を確認してください。','闸机内，涟川方向 2273-448，仁川方向 2273-449。'),{symbol:'lift',stage:'unknown'});
  s.push(gate12(false));
  prompt(ex,n==='2'?tr('1층 화장실 쪽의 2번 출구 표지를 찾으세요.','Look for Exit 2 by the 1F restrooms.','1階トイレ側の2番出口を探してください。','请在一楼洗手间方向找2号出口。'):signOf12(ex),{stage:'corridor'});
 }else{
  prompt('2F · '+ev+' · '+hall12(),tr('상행 승강장 2230-612, 하행 승강장 2230-613. 대합실행 표지를 확인하세요.','Up platform 2230-612, down platform 2230-613. Check for the concourse.','上りホームは2230-612、下りは2230-613。改札階の表示を確認してください。','上行站台 2230-612，下行站台 2230-613。请确认站厅方向。'),{symbol:'lift',stage:'unknown'});
  s.push(gate12(false));
  prompt(ex+' · '+ev,checkSticker13('2230-611')+' '+signOf12(ex),{stage:'corridor',symbol:'lift'})
 }
 s.push(waypoint12(ex,matchLocal(),{stage:'finish',symbol:'flag',target:'e:'+n}));return s
}
function yeoncheon13(o,x){
 const n=x[4],no=({1:'2273-431',2:'2273-431',3:'2273-426',4:'2273-425'})[n],dest=exitName(n),steps=[];
 if(onPlatform()){
  steps.push(waypoint12(lineName('1')+' · '+devName('elevator'),checkSticker13('2273-429')+' '+signOf12(hall12()),{stage:'unknown',symbol:'lift'}),gate12(false))
 }
 steps.push(waypoint12(dest+' · '+no,checkSticker13(no)+' '+signOf12(Number(n)<3?'1 · 2':dest),{stage:'corridor',symbol:'lift'}));
 if(Number(n)<=2)steps.push(waypoint12(dest,tr('1·2번 공용 승강기에서 내린 뒤 ','After leaving the shared lift, ','1・2番共用エレベーターを降りて、','走出1、2号出口共用电梯后，')+signOf12(dest),{stage:'corridor'}));
 steps.push(waypoint12(dest,tr('출구 번호를 현장에서 확인하세요. 출구 좌표는 등록되지 않았어요.','Check the exit number on site. No exit coordinates are recorded.','現地で出口番号を確認してください。出口座標は未登録です。','请现场核对出口编号。暂无出口坐标。'),{stage:'landmark',symbol:'flag'}));return steps
}

function hubPath12(o,x){
 if(x[6]==='liftExit')return yeoncheon13(o,x);
 const [key,l,ko,en,n,f,mode]=x,name=place12(x),israil=rail12(x),hall=hall12(),side=side12(x),station=state.id;
 const list=[],mark=(a,b,fields)=>list.push(waypoint12(a,b,fields));
 const follow=signOf12(name),way=walk12();
 const split=tr('지상으로 올라가기 전에 연결통로 표지를 확인하세요.','Check for the passage sign before heading outside.','地上へ出る前に連絡通路の表示を確認。','到地面之前请先找连接通道标志。');
 if(onPlatform()){
  if(o.l==='GTX')list.push(...gtxSteps12(o,'',x));
  else{
   if(o.index>=0&&o.target&&state.anchorKey===o.key)list.push(platformWalk(o));
   else list.push(start12(o,name));
   if(state.observed?.key===dKey()){
    const observed=state.observed;
    list.length=0;list.push(ride12(observed.floor,observed.to,signOf12(name),observed.kind))
   }else if(mode==='terminalAir'&&o.l==='A'&&o.floor){
    list.push(ride12(o.floor,'B1',signOf12(name+' · B1')+' '+checkFloor12()))
   }else if(key==='3'&&o.l==='A'){
    mark('AREX · KTX',tr('B7에서 KTX·서울역 방향으로 올라가세요. B3의 1·4호선 환승통로와 구분하세요.','From B7 go up toward KTX. At B3 keep to KTX past the metro transfer passage.','B7からKTX方面へ。B3では1・4号線の乗換通路と区別してください。','从 B7 朝 KTX 上行，在 B3 区分1、4号线换乘通道。'),{from:'B7'});
   }else if(key==='gm')list.push(ride12('B2','B1',signOf12('KTX · '+way)));
   else if(key==='asan')mark('2F · '+way,tr('아산역 상행 승강장에서는 5017-725·726, 하행에서는 5017-723·724를 확인하세요.','For Asan’s up platform check 5017-725/726. On the down platform check 5017-723/724.','牙山駅上りは5017-725・726、下りは5017-723・724を確認。','牙山站上行找5017-725、726，下行找5017-723、724。'));
   else if(key==='yeong')mark('3F · '+hall,tr('3층 전철 통로행 승강기 0031-568~570 표지를 찾으세요. B1 통로와 구분하세요.','Look for lifts 0031-568–570 to the 3F passage. Check 3F versus B1.','3階の電鉄通路へ行く0031-568〜570を確認。B1と区別。','找通往3层电铁通道的0031-568至570，注意与 B1 区分。'));
   else if(israil&&['yp','ds','sang','cheong'].includes(key)&&['K','G','B'].includes(o.l)){
    const ids=({yp:'2089-619 / 622',ds:'2073-393 / 394',sang:o.l==='G'?'0094-634':'0094-635 / 636',cheong:o.l==='K'?'0145-829 / 0149-722':'0027-359'})[key];
    mark(hall+' · '+devName('elevator'),ids+' · '+checkFloor12())
   }else if(o.target&&o.other&&o.knownHall&&o.other===o.hall)list.push(crossing(o));
   else list.push(toConcourse13(o,israil?tr('기차 타는 곳','Trains','列車のりば','铁路乘车'):(side||name)));
   if(key==='yongsan')mark('KTX · '+way,tr('일반열차 직통환승통로가 열려 있으면 그쪽 개찰구를 이용하세요.','Use the direct rail transfer gates if open.','在来線直通乗換通路が開いていればそちらの改札へ。','如铁路直接换乘通道开放，请使用该处闸机。'));
   list.push(gate12(false,tr('목적지 쪽 전철 개찰구가 보이면 교통카드를 태그하세요. 이미 통과했으면 건너뛰세요.','Tap out at the marked metro gates if needed. Skip if already through.','目的地側の改札があればタッチ。通過済みなら次へ。','如有目的地方向的地铁闸机，请刷卡出站。已通过请跳过。')))
  }
 }else if(originExit())mark(exitName(originExit())+' · '+hall,signOf12(hall+' · '+lineName(l)));
 if(israil){
  if(key==='3'&&o.l!=='A')mark('KTX · '+lineName('1')+' / '+exitName('1'),tr('1호선 1번 출구 쪽에서 서울역 기차 타는 곳 안내를 확인하세요. KTX 연결통로와 광장 출구가 갈립니다.','Toward Line 1 Exit 1 check for KTX signs where the railway passage and plaza split.','1号線1番出口側でKTX連絡通路と広場の分岐を確認。','往1号线1号出口，分辨 KTX 通道与广场出口。'));
  if(key==='sr')mark('B1 · SRT · '+walk12(),tr('지상 출구 앞에서 SRT 연결통로로 들어가 수서역 매표소 쪽으로 이동하세요.','Before the street exits take the SRT passage to the Suseo ticket office.','地上出口の手前でSRT連絡通路から水西駅のきっぷ売り場へ。','在地面出口前走 SRT 通道前往水西站售票处。'));
  if(key==='asan')list.push(ride12('2F','4F',signOf12(name+' · '+way)));
  if(key==='3')mark('KTX · 2F',tr('기차 타는 곳 표지를 따라 2층 맞이방으로 이동하세요. 승강기 이용 시 2층 정차를 확인하세요.','Follow the train signs to the 2F concourse. Check that the lift stops on 2F.','列車の案内に従い2階コンコースへ。エレベーターの2階停止を確認してください。','按铁路乘车标志前往二楼候车大厅，确认电梯停靠二层。'),{stage:'corridor'});
  const f1=f||(key==='yeong'?'3F':'');
  mark([f1,name].filter(Boolean).join(' · '),key==='dt'?tr('같은 층이라도 승차권의 열차 번호와 방향을 대조하세요.','Check train number and direction even on the same level.','同じ階でも列車番号と方向を確認。','即使同一层也要核对车次和方向。'):tr('기차 출발 전광판에서 승차권의 열차 번호·출발 시각과 타는 곳을 대조하세요.','On the departures board match the train number, time and track with your ticket.','発車標で乗車券の列車番号・発車時刻・乗り場を照合してください。','在出发屏上核对车次、发车时间及站台。'),{from:f1,stage:'landmark',dest12:mode});
  const ids=({hs:'2243-151',yp:'2089-620 / 621',yeong:'0031-571 / 572'})[key];
  if(key==='gm')list.push(ride12('B1','B2',tr('전광판에 표시된 KTX 타는 곳으로 내려가세요.','Descend to the KTX track on the board.','発車標に表示されたKTXホームへ降りてください。','下至电子屏显示的 KTX 站台。')));
  mark(tr('열차 번호 · 타는 곳','Train & track','列車番号・乗り場','车次和站台'),(ids?devName('elevator')+' '+ids+'. ':'')+tr('승차권이 따로 필요합니다. 내 열차가 이 역에 정차하는지 확인하고 지정된 승강장으로 이동하세요.','A separate ticket is required. Check that your train stops here and go to the posted track.','別途乗車券が必要です。停車駅を確認し、指定のホームへ。','需单独购票。确认列车停靠本站后前往指定站台。'),{stage:'landmark',symbol:'flag',sign:name,dest12:mode});return list
 }
 if(mode==='terminalAir'){
  mark('B1 · '+walk12(),tr('교통센터에서 항공권의 터미널 번호를 확인하고 여객터미널 방면 실내 연결통로로 가세요.','At the transportation center, match your terminal with your flight ticket. Take the indoor passage to the terminal.','交通センターで航空券のターミナル番号を確認し、旅客ターミナルへの連絡通路へ。','在交通中心核对机票上的航站楼，走室内通道前往航站楼。'),{from:'B1',stage:'corridor'});
  list.push(ride12('B1','3F',signOf12(name)));
  mark(name,tr('출국 전광판에서 항공편 번호와 체크인 카운터를 확인하세요.','Match your flight number with the check-in desk on the departures board.','出発案内で便名とチェックインカウンターを確認。','请在出发屏上核对航班号和办理值机的柜台。'),{from:'3F',stage:'landmark',symbol:'flag',dest12:mode});return list
 }
 if(mode==='outdoor')mark(exitName(n),tr('지상으로 나온 뒤 보행자 통로와 횡단보도 표지를 확인하세요.','Continue outside via marked pedestrian crossings.','地上から歩道・横断歩道へ。','到地面后按人行道及斑马线标志通行。'),{stage:'finish'});
 else if(side)mark(lineName(l)+' · '+side,split,{stage:'corridor',sign:n.replaceAll('·',' / '),detail:name});
 else mark(lineName(l)+' · '+way,follow+' '+onSite12());
 const tip=key==='villas'?tr('수원역 환승센터 2층에서 타임빌라스 2층 정문 Gate 1을 찾으세요.','At the 2F Suwon Transit Center look for Time Villas Gate 1 on level 2.','水原駅乗換センター2階からタイムビラス2階の正面ゲート1へ。','在水原站换乘中心二层找 Time Villas 二层 1 号门。'):
 key==='southcity'?tr('죽전역 2번 게이트의 백화점 연결문을 확인하세요.','Find the department store connection at Jukjeon Gate 2.','竹田駅2番ゲートの百貨店連絡口を確認。','请找竹田站2号闸口的百货店连接门。'):
 key==='akp'?signOf12('3F · AK PLAZA'):
 key==='ipark'?tr('용산역 맞이방에서 아이파크몰 연결 입구를 찾으세요.','Look for the I’Park Mall entrance from Yongsan concourse.','龍山駅コンコースでアイパークモール連絡口へ。','在龙山站大厅找 I’Park Mall 入口。'):
 key==='shinyeong'?signOf12(name+' · '+tr('지하 연결통로','Underground passage','地下連絡通路','地下通道')):
 key==='pangyo'?tr('3번 출구에서 백화점까지 도보 약 5분입니다.','About 5 minutes on foot from Exit 3.','3番出口から徒歩約5分です。','从3号出口步行约5分钟。'):
 key==='goyang'?tr('3번 출구에서 약 500m 직진하세요.','Continue straight for about 500 m from Exit 3.','3番出口から約500m直進。','从3号出口直行约500米。'):
 mode==='bus'?tr('경부·영동선 표지를 따라 서울고속버스터미널로 가세요. 호남선은 다른 건물입니다.','Follow Gyeongbu / Yeongdong to Seoul Express Bus Terminal. Honam uses a different building.','京釜・嶺東線はソウル高速バスターミナルへ。湖南線は別棟です。','京釜、岭东线请往首尔高速巴士客运站。湖南线在另一栋。'):
 mode==='honam'?tr('호남선은 센트럴시티 방향입니다. 경부·영동선 터미널과 구분하세요.','Follow Central City for Honam. Check you are clear of the Gyeongbu / Yeongdong terminal.','湖南線はセントラルシティへ。京釜・嶺東線とは別棟です。','湖南线请前往 Central City，注意与京釜、岭东线区分。'):
 key==='seoul'?tr('IFC몰 방향 지하 통로에서 더현대 서울 표지를 따라 분기하세요.','Follow the underground IFC passage and turn off at The Hyundai Seoul signs.','IFCモールへの地下通路でザ・現代ソウルの案内に従って分岐。','沿 IFC 地下通道，在 The Hyundai Seoul 标志处分岔。'):
 mode==='walk'?tr('무빙워크가 있는 연결통로에서 목적지 표지를 찾으세요.','Check the building sign along the moving walkway.','動く歩道沿いで目的地の表示を確認。','在自动步道通道核对目的地。'):
 mode==='airport'?tr('항공권에서 국내선과 국제선을 확인한 뒤 해당 터미널로 갈라지는 표지를 따르세요.','Check domestic or international on your ticket before the fork.','国内線か国際線か航空券を確認し、分岐で選んでください。','请核对国内或国际航班，再选择航站楼。'):
 key==='shin'?signOf12('Central City · '+tr('신세계 식품관','Shinsegae Food Hall','新世界食品フロア','新世界食品馆')):follow;
 mark(name,tip,{stage:'landmark',dest12:mode});
 const bus=['bus','honam','terminal'].includes(mode)||['east','south'].includes(key);
 mark([f,name].filter(Boolean).join(' · '),bus?tr('현장 전광판의 도착지와 승차홈 번호를 승차권과 대조하세요.','Match the destination and bay with the board and your ticket.','発車標と乗車券の行き先・乗り場を確認。','请核对电子屏与车票的目的地、乘车口。'):onSite12(),{stage:'landmark',dest12:mode,from:f,symbol:'flag',sign:name});return list
}
// Build a route only when the incoming and outgoing directions match.
// Retain the instructions in their original order. Do not reverse a one-way gate.
const pathKey12=(o,r)=>[o.id,o.l,o.dir,r.l,r.ids[1]].join(':');
function event12(raw,r){
 const id=r.from;
 const floors=[...raw.matchAll(/B\s*(\d+)|지하\s*(\d+)\s*층|지상\s*(\d+)\s*층|F(\d+)|(\d+)F/ig)].map(a=>a[1]||a[2]?'B'+(a[1]||a[2]):(a[3]||a[4]||a[5])+'F');
 const f=floors[0]||'',turn=/좌측|왼쪽|좌회전/.test(raw)?-1:/우측|오른쪽|우회전/.test(raw)?1:0;
 const gates=/게이트|개찰|표 내는|표내는/.test(raw),off=/하차|내려|내리/.test(raw);
 const type=/리프트/.test(raw)?'lift':/엘리|승강기|엘레/i.test(raw)?'elevator':/에스컬|에스칼/.test(raw)?'escalator':/계단/.test(raw)?'stair':'';
 const name=type==='lift'?tr('휠체어리프트 · 직원 호출','Wheelchair lift · ask staff','車いすリフト・係員呼出','轮椅升降机 · 呼叫工作人员'):type?devName(type):gates?tr('환승 개찰구','Transfer gates','乗換改札','换乘闸机'):/대합실|맞이방/.test(raw)?hall12():/승강장|타는 곳/.test(raw)?t('platform'):walk12();
 const label=[f,name].filter(Boolean).join(' · '),dir=lineName(r.l)+' → '+nm(S[r.ids[1]]);
 const clues=[...raw.matchAll(/(\d+(?:-\d+)?)\s*(번 출구|번출구|호기|번 출입구|번홈|번 승강장)|(\d+-\d+)/g)].map(m=>m[3]||(/출/.test(m[2])?exitName(m[1]):'#'+m[1]));
 const verb=off?t('alight'):/통과/.test(raw)?tr('통과','Go through','通過','通过'):/탑승|승차/.test(raw)?tr('탑승','Take','乗る','乘坐'):'';
 const side=turn===-1?tr('왼쪽','Left','左','左侧'):turn===1?tr('오른쪽','Right','右','右侧'):'';
 const request=/요청|호출|콜 ?버튼|직원|역무원/.test(raw);
 const staff=tr('직원 호출','Call staff before passing the gate','通過前に係員を呼んでください','通过前请呼叫工作人员');
 const way=/비운임구역/.test(raw)?tr('','Outside paid area','改札外','非付费区'):/운임구역/.test(raw)?tr('','Inside paid area','改札内','付费区'):'';
 const body=lang?[request?staff:'',off?verb:'',side,name,off?'':verb,...clues,way,dir].filter(Boolean).join(' · '):raw;
 // Only rewrite plain labels. Keep all turn, gate, assistance and equipment details.
 const simpleMark=/^(?:\(B\d+\) )?(?:\d+호선 )?대합실로 이동$/.test(raw)?'hall':
  /^\d+호선 방향 환승통로로 이동$/.test(raw)?'passage':
  /^\(B\d+\) \d+호선 [^ ]+ 방면 승강장으로 이동$/.test(raw)?'platform':
  /^\d+호선 승강장 방향 엘리베이터 탑승$/.test(raw)?'lift':''
 return waypoint12(label,body,{simpleMark,from:f,sign:name,detail:dir,turn,kind:type,stage:gates?'gate':'junction',symbol:gates?'credit-card':type==='elevator'?'lift':'arrow-right-left',card:gates&&!request&&/태그|카드/.test(raw),record12:true,ride12:!!type&&type!=='lift'&&/탑승|이용|승차/.test(raw)})
}
function transfer12(base){
 const legs=rides()||[];if(!legs.length)return base;
 let result=[],edited=false;
 for(const [i,r] of legs.entries()){
  const prev=legs[i-1],first=!i,from=first?state.from:prev.l,source=first?nextDir():prev.ids.at(-2);
  let o=first?calcOrigin():{id:r.from,l:from,dir:nextIds(from,r.from).find(k=>k!==source),floor:floor12(r.from,from)};
  const key=pathKey12(o,r),tour=V12.tours[key],change=(!first||onPlatform())&&from!==r.l;
  let part=[];
  if(change&&from==='GTX'&&GTX12[r.from]){
   part=gtxSteps12(o,r.l,null,r);edited=true
  }else if(change&&r.l==='GTX'&&GTX12[r.from]&&(!tour||r.from==='0311')){
   const g=GTX12[r.from],id=r.from,mid=g[2],hall=id==='0311'&&from==='6'?'B4':id==='1953'?'2F':g[3];
   const sign='GTX-A · '+nm(S[r.ids[1]]);
   const direct=r.from==='0150'&&from==='1'&&!state.easy;
   if(direct){
    part.push(waypoint12(lineName('1')+' → GTX-A',tr('승강장에서 GTX-A 전용 환승통로 표지를 따라가세요.','Follow the dedicated GTX-A passage signs on the platform.','ホームのGTX-A専用乗換通路の表示に従ってください。','在站台沿 GTX-A 专用换乘通道标志前行。'),{from:'B2'}));
    part.push(gate12(true),ride12('B2','B3',signOf12(sign),'escalator'))
   }else{
   if(first&&o.target&&o.index>=0&&o.kind==='elevator')part.push(platformWalk(o));
   if(id==='0150'&&['1','4'].includes(from)){
    part.push(ride12('B2','B1',signOf12('GTX-A · '+hall12()),'elevator',first?o.equipment?.[2]||'':''));
    part.push(waypoint12('B1 · GTX-A',tr('GTX-A 환승 표지를 확인하세요. 통과 요청이 필요한 개찰구에서는 호출 버튼으로 직원을 부르세요.','Check the GTX-A transfer sign. Use the call button if assistance is required at the gate.','GTX-A乗換表示を確認。必要な場合は改札で係員を呼んでください。','请确认 GTX-A 换乘标志，如需协助请按闸机呼叫按钮。'),{from:'B1'}))
   }else part.push(waypoint12(nm(S[id])+' · GTX-A',signOf12('GTX-A · '+walk12())+' '+matchLocal()));
   if(id==='0311')part.push(ride12(from==='6'?'B5':'B2',hall,signOf12('GTX-A')));
   if(id==='1953'&&['K','SH'].includes(from))part.push(ride12('1F','3F',signOf12(walk12())),ride12('3F','2F',signOf12('GTX-A')));
   if(id==='1953'&&from==='3')part.push(ride12('3F','2F',signOf12('GTX-A')));
   part.push(gate12(true));
   if(id!=='0339')part.push(ride12(hall,mid,signOf12('GTX-A · '+mid)));
   part.push(ride12(id==='0339'?'B2':mid,g[1],signOf12(sign)));
   }edited=true
  }else if(change&&tour){
   const fast=V12.fast[key],target=lineName(r.l)+' · '+nm(S[r.ids[1]]);
   let rows=tour.slice(1).filter(a=>a&&!/^승차\s*(\(|$)/.test(a)).map(a=>event12(a,r));
   if(first&&o.transfer&&o.target&&o.index>=0&&state.anchorKey===o.key)part.push(platformWalk(o));
   part.push(waypoint12(nm(S[r.from])+' · '+target,[lineName(from)+' → '+lineName(r.l),fast?tr('빠른 환승','Quick transfer','乗換に便利な位置','便捷换乘')+' '+fast:'',state.easy&&tour.some(a=>/계단|리프트/.test(a))?tr('계단 또는 리프트 포함 · 직원에게 문의하세요.','Stairs or wheelchair lift on route. Ask staff.','階段・リフトあり。係員へ。','含楼梯或升降机，请联系工作人员。'):matchLocal()].filter(Boolean).join(' · '),{symbol:'arrow-right-left'}));
   rows.forEach((a,j)=>{
    let from=a.from||(!j?floor12(r.from,o.l):'');
    const to=rows[j+1]?.from;
    // Seoul 4 → 1 has two intervening unlabelled concourse checkpoints.
    if(!from&&r.from==='0150'&&o.l==='4'&&r.l==='1'&&a.simpleMark==='lift'&&to==='B2'&&rows[j-3]?.from==='B1'&&rows[j-2]?.simpleMark==='passage'&&rows[j-1]?.simpleMark==='hall')from='B1';
    if(a.ride12&&/^(B[0-9]+|[0-9]+F)$/.test(from)&&to&&from!==to)a={...ride12(from,to,a.body,a.kind),simpleMark:a.simpleMark,record12:true};
    part.push(a)
   });edited=true
  }else{
   const keep=base.filter(a=>a.leg===i&&a.symbol==='arrow-right-left');part.push(...keep);
   if(first&&change&&base.some(a=>a.stage))part=base.filter(a=>a.leg===undefined)
  }
  result.push(...part.map(s=>({...s,leg:i,at12:r.from})),...base.filter(a=>a.leg===i&&['train-front','flag'].includes(a.symbol)))
 }
 return edited?result:base
}
function enhance12(base){
 if(state.tab==='transfer'){
  const a=transfer12(base),o=calcOrigin();
  return o.fast12&&o.target&&o.index>=0&&state.anchorKey===o.key&&!a.some(x=>x.stage==='platform')?[platformWalk(o),...a]:a
 }
 const b=building(),o=calcOrigin();
 if(b)return hubPath12(o,b);
 if(state.from!=='GTX'||!GTX12[state.id]||!state.exit)return korailExit13(o,base);
 const a=S[state.id],n=state.exit,steps=gtxSteps12(o),name=exitName(n);
 steps.push(waypoint12(name,signOf12(name),{stage:'corridor',symbol:'exit',target:'e:'+n}));
 const lift=a.lift.includes(n);
 steps.push(waypoint12(name+' · '+tr('지상 연결','Street level','地上へ','前往地面'),state.easy?(lift?t('checkLift'):t('avoid')):checkExitSign(),{stage:'check',target:'e:'+n,symbol:state.easy?'lift':'signpost'}));
 steps.push(waypoint12(name,[poiLabel(state.poi),matchLocal()].filter(Boolean).join(' · '),{stage:'finish',symbol:'flag',target:'e:'+n}));
 return steps
}
function nearbyRows12(id=state.id){
 const a=S[id],wc=a.l.flatMap(l=>(V12.wc[id+':'+l]||[]).map(r=>[l,...r])),ad=V12.ad[dKey()];
 const ads=ad?Object.entries(ad).map(([k,num])=>({col:tr('기둥 조명','Pillar lights','柱照明','柱灯箱'),lit:tr('조명 광고','Light boxes','照明広告','灯箱广告'),lcd:tr('디지털 포스터','Digital posters','電子ポスター','电子海报'),tv:tr('멀티비전','Video walls','映像パネル','电视墙'),psd:tr('스크린도어 조명','Door light boxes','ホームドア照明','站台门灯箱')})[k]+' '+num).join(' · '):'';
 return stationLevels13(id)+linksUI(id)+opt('corr12','map',tr('통로와 출입구','Passages & entrances','通路と出入口','通道和出入口'))+
 (wc.length?'<h4>'+t('wc')+'</h4>'+wc.map(([l,f,inside,n,where])=>'<p class="wc12">'+badge(l)+' '+esc([f,inside?tr('개찰구 안','Inside gates','改札内','闸内'):tr('개찰구 밖','Outside gates','改札外','闸外'),n&&exitName(n),localDetail(where)].filter(Boolean).join(' · '))+'</p>').join(''):'')+
 (ads?'<h4>'+tr('광고 시설 등록 수량','Registered signs','広告設備登録数','广告设施登记数量')+'</h4><p class="wc12">'+esc(ads)+'</p>':'')
}
function refPanel(){
 show('ref12',nm(S[state.id],true),opt('findUnit','lift',unitName())+nearbyRows12()+opt('sources','info',t('src')))
}
function levels12(){
 if(!state.guiding)return '';
 const rows=buildSteps().map((s,i)=>s.from&&s.stage!=='finish'&&(!s.at12||s.at12===state.id)?opt('level12:'+i,'signpost',esc(s.title),s.from):'').join('');
 return rows?'<h4>'+tr('지금 보이는 층과 표지','Visible level & sign','今見える階と標識','当前楼层与标志')+'</h4>'+rows:''
}
const unitText12=r=>lang?localDetail(r[3]):r[3];
function unitResults12(q){
 const data=Object.entries(V12.units).filter(([k,r])=>(q.length>=7||r[0]===state.id)&&normalizedID(k).includes(q));
 return data.map(([k,r])=>opt('unit12:'+k,r[1]?'lift':'arrow-up-to-line','KORAIL · '+esc(nm(S[r[0]]))+'<small>'+esc(unitText12(r))+'</small>',k)).join('')
}
function unit12(k){
 const r=V12.units[k],id=r[0],a=S[id],same=id===state.id;
 show('u12',nm(a,true)+' · '+k,'<h4>KORAIL · '+devName(r[1]?'elevator':'escalator')+'</h4><p>'+esc(unitText12(r))+'</p>'+hint(platformPrompt())+
 a.l.map(l=>opt('fromUnit12:'+id+':'+l,'train-front',lineName(l)+' · '+t('platform'),floor12(id,l))).join('')+opt(same?'hereHall':'rerail:'+id,'signpost',hall12())+(same?levels12():''))
}

// Inspect a particular transfer even where multiple lines serve the same next stop.
const records12=()=>Object.keys(V12.tours).filter(k=>k.startsWith(state.id+':'+state.from+':'));
const tourLabel12=()=>tr('방면별 환승 경로','Transfer by direction','方面別の乗換案内','分方向换乘');
function chooseTour12(){
 const ids=records12();
 const groups=nextIds().map(dir=>{
  const a=ids.filter(k=>k.split(':')[2]===dir);
  return a.length?'<h4>'+esc(lineName(state.from)+' · '+nm(S[dir]))+' →</h4>'+a.map(key=>{
   const [id,l,from,to,next]=key.split(':');
   return opt('fixTour:'+ids.indexOf(key),'arrow-right-left',esc(lineName(to)+' · '+nm(S[next])+' '+tr('방면','direction','方面','方向')),V12.fast[key]||'')
  }).join(''):''
 }).join('');
 show('tours12',tourLabel12(),hint(tr('현재 승강장의 다음 역을 찾고, 갈아탈 노선과 방면을 고르세요.','Find the next stop on your platform. Select the new line and direction.','現在のホームの次駅を探し、乗換先と方面を選択。','找到当前站台的下一站，选择换乘线路与方向。'))+groups+opt('sources','info',t('src')))
}
function setTour12(key){
 if(!key)return;
 const [id,l,dir,to,next]=key.split(':');const leg=outgoing[id]?.find(q=>q.l===to&&q.ids[1]===next&&q.to===next);
 if(!leg||!nextIds(l,id).includes(dir)){notify(matchLocal());return}
 const same=dir===nextDir();
 closeModal();endGuide();Object.assign(state,{dir,tab:'transfer',dest:next,hub:null,goalHub:null,destinationPOI:null,view:'indoor',preferLine12:to,returnExit:'',anchorKey:same?state.anchorKey:''});startIndoor()
}
const leg12=()=>globalThis.MichiDestinations?.selected()||state.preferLine12&&outgoing[state.id]?.find(q=>q.l===state.preferLine12&&q.ids[1]===state.dest&&q.to===state.dest);
function mapOrigin12(o,s){
 if(!s?.at12||s.at12===o.id)return o;
 const id=s.at12,l=rides()?.[s.leg-1]?.l||S[id].l[0];
 return {id,l,k:id+':'+l,key:id+':'+l+':',index:-1,end:-1,start:'',sign:0,dir:'',lifts:[],floor:floor12(id,l),hall:s.from||'',kind:s.kind||'elevator'}
}

// Match an equipment sticker to the reported level before resuming.
// IDs have no associated user and are never uploaded.
const equipmentByStation12={};
for(const [no,r] of Object.entries(V12.units))(equipmentByStation12[r[0]]??=[]).push([no,r]);
function equipHint12(o){
 const list=equipmentByStation12[o.id]||[],next=nm(S[o.dir]),ko=S[o.dir]?.n;
 const filtered=list.filter(([_,r])=>r[1]&&/승강장|홈|타는 곳/.test(r[3])&&/맞이방|대합실|환승통로/.test(r[3])&&!/여객열차|KTX|화물|직원/.test(r[3]));
 const exact=ko?filtered.filter(([_,r])=>r[3].includes(ko)):[];
 if(!exact.length)return '';
 return next+' · '+tr('대조할 승강기 번호','Check lift ID','確認する機器番号','核对电梯编号')+' '+exact.map(x=>x[0]).slice(0,3).join(' / ')+'. '+matchLocal()
}
function stickerRows12(){
 const items=equipmentByStation12[state.id];if(!items?.length)return '';
 return '<h4>KORAIL · '+unitName()+'</h4>'+items.map(([no,r])=>opt('unit12:'+no,r[1]?'lift':'arrow-up-to-line',esc(devName(r[1]?'elevator':'escalator'))+' <b>'+no+'</b><small>'+esc(unitText12(r))+'</small>')).join('')
}
function areaCoverage12(a){
 const n=allLinks(a.id).filter(x=>x[6]!=='old').length,m=Object.keys(V12.tours).filter(k=>k.startsWith(a.id+':')).length;
 return '<p>'+tr('방면별 환승 기록','Transfer records','方面別の乗換記録','换乘记录')+' '+m+'　'+tr('연결시설 경로','Building routes','施設経路','设施路线')+' '+n+'</p><p>KORAIL · '+unitName()+' '+(equipmentByStation12[a.id]?.length||0)+'</p>'
}
