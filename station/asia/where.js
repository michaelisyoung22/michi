'use strict';
// Each door anchor has three independent keys. A reversed service needs its own record.
const doorIndex=(value,l=state.from)=>{const m=/^([1-9]|1[0-2])-([1-4])$/.exec(value||'');return m&&Number(m[2])<=width12(l)&&(l!=='GTX'||Number(m[1])<=8)?width12(l)*(Number(m[1])-1)+Number(m[2])-1:-1};
const doorLabel=(i,l=state.from)=>Math.floor(i/width12(l))+1+'-'+(i%width12(l)+1);
const parseDoor=s=>{const m=/^([1-9]|1[0-2])(?:\s*[-–—.‐−]\s*|\s*)([1-4])$/.exec(String(s).normalize('NFKC').trim());return m?m[1]+'-'+m[2]:''};
const dKey=(l=state.from,st=state.id)=>st+':'+l;
const nextIds=(l=state.from,st=state.id)=>[...(neighbours[st]?.[l]||[])];
const nextDir=()=>nextIds().includes(state.dir)?state.dir:nextIds().find(id=>DOOR[dKey()+':'+id])||nextIds()[0]||'';
const currentKey=()=>dKey()+':'+nextDir();
const deviceTypes=['elevator','stair','escalator'];
const devName=k=>k==='elevator'?t('lift'):k==='escalator'?t('escalator'):k==='stair'?tr('계단','Stairs','階段','楼梯'):tr('환승 통로','Transfer','乗換通路','换乘通道');
const doorName=(n='')=>tr('승강장 문','Door','乗車位置','站台门')+(n?' '+n:'');
const stepWindow=(i,j)=>{let vals=[i];while(i!==j&&vals.length<49){i+=Math.sign(j-i);vals.push(i)}return vals.map(i=>doorLabel(i))};
const shortWalk=(i,j)=>{const w=stepWindow(i,j);return(w.length>5?[...w.slice(0,3),'…',w.at(-1)]:w).join(' → ')};
const defaultDoor=(k,obj)=>k.startsWith('0311:6:')?'5-2':obj?doorLabel(Math.max(0,Math.floor(obj.cars/2)*width12(k.split(':')[1])-2)):'';
const isSeoul=()=>dKey()==='0150:4';
const seaAlt=()=>isSeoul()&&!building()&&state.exit==='9-1'&&state.easy&&state.altLift&&state.tab==='exits';
const unitLabel=u=>lang===0?u+'호기':localDetail(u);
const streetLift=()=>tr('12·13번 쪽 지상 엘리베이터','Street lift by 12 / 13','12・13番側の地上行きEV','12、13号方向地面电梯');
const isY6=()=>dKey()==='0311:6';
const doorSupport=()=>tr('이 방면은 시설별 문 번호 자료가 없어요. 원본 안내도와 현장 표지를 확인하세요.','No facility doors recorded here. Check the plan and signs.','この方面の設備位置は未収録です。案内図と標識をご確認ください。','此方向暂无设施门号。请核对站内图与标志。');
const checkExitSign=()=>tr('‘나가는 곳’과 출구 번호를 함께 확인하세요.','Follow the Exit sign and check the number.','出口の案内と番号を確認してください。','请核对出口标志和编号。');
const doorMethod=()=>state.easy?'elevator':state.preference==='escalator'?'escalator':'stair';
// Session-only reports. A door on one platform is not a system-wide outage.
const unavailableLiftDoors=new Map();
function eligibleLiftDoor(id,line,dir,door){
 const key=id+':'+line+':'+dir,blocked=unavailableLiftDoors.get(key);
 if(!blocked)return true;
 if(blocked.has(door))return false;
 // A different door may still point to the same lift. Require evidence
 // of multiple internal units serving this platform level before suggesting it.
 const floor=V12.pfdir[key]||FIX.f[id+':'+line]?.[0]||floor9(id,line);
 if(!/^(B[0-9]+|[0-9]+F)$/.test(floor))return false;
 const units=new Set(evList(id+':'+line).filter(r=>r[2]&&!r[0].includes('외부')&&r[1].split('-').includes(floor)).map(r=>r[2]));
 if(units.size<=blocked.size)return false;
 const lifts=line==='9'&&NINE[id]?.lifts;
 if(lifts){
  const unit=lifts[dir+':'+door];
  if(!unit?.[2]||unit[3]||!unit[1].split('-').includes(floor))return false;
  for(const n of blocked)if(lifts[dir+':'+n]?.[2]===unit[2])return false
 }
 return true
}
// Use the same platform and service filters in the editor and the route.
function facilityDoors(record,kind,id,line,dir){
 if(!record)return [];
 return (record[kind]||[]).filter(n=>{
  const i=doorIndex(n,line);
  if(i<0||i>=count12(record,line)*width12(line))return false;
  if(kind==='elevator'&&!eligibleLiftDoor(id,line,dir,n))return false;
  // The Line 4 far-end escalator serves transfers, not the exit concourse.
  if(state.tab!=='transfer'&&id==='0150'&&line==='4'&&kind==='escalator')return false;
  return !(state.tab==='exits'&&record.source==='metro9'&&kind==='elevator'&&NINE[id]?.lifts[dir+':'+n]?.[3])
 })
}
function calcOrigin(){
 const k=dKey(),dir=nextDir(),key=k+':'+dir,record=DOOR[key],start=state.anchorKey===key?state.door:defaultDoor(key,record);
 const floor=(state.anchorKey===key&&V12.pfdir[key])||FIX.f[k]?.[0]||floor9(state.id,state.from)||'',kind=doorMethod(),o={k,key,dir,record,start,kind,floor:localDetail(floor),index:doorIndex(start),l:state.from,id:state.id};
 let order=kind==='elevator'?['elevator']:kind==='escalator'?['escalator','stair']:['stair','escalator'];
 const leg=state.tab==='transfer'&&rides()?.[0];
 if(leg&&leg.l!==state.from){
  const pair=FIX.c[k+':'+leg.l]?.find(a=>a[0]===dir&&a[2]===leg.ids[1]);
  if(pair){o.transfer=pair;o.leg=leg;if(!state.easy){o.kind='transfer';o.target=pair[1]}}
 }
 if(!o.target&&record){
  for(let k1 of order){
   let values=facilityDoors(record,k1,state.id,state.from,dir);
   if(!values.length)continue;
   const byDist=(a,b)=>Math.abs(doorIndex(a)-o.index)-Math.abs(doorIndex(b)-o.index);
   o.kind=k1;o.target=[...values].sort(byDist)[0];
   if(k1==='stair'&&isSeoul()&&/^(9-1|10|11|14)$/.test(state.exit)){
    const side=S[dir]?.n==='회현';
    // Choose by the side of the platform, then require the exit sign at the landing.
    o.target=values[side?(!building()&&state.exit==='9-1'||state.exit==='10'?0:1):values.length-(!building()&&state.exit==='9-1'||state.exit==='10'?1:2)]||o.target;
    o.inferred=true;
   }
   break
  }
 }
 if(leg&&leg.l!==state.from&&!o.transfer&&!state.easy){
  const fast=V12.fast[pathKey12(o,leg)];
  if(fast&&doorIndex(fast)>=0){o.target=fast;o.kind='transfer';o.leg=leg;o.transfer=[dir,fast,leg.ids[1],''];o.fast12=true}
 }
 if(state.fieldTarget?.key===key&&state.fieldTarget.kind===kind&&o.index>=0&&!(kind==='elevator'&&unavailableLiftDoors.has(key))){o.kind=kind;o.target=state.fieldTarget.door;o.field=true}
 o.end=doorIndex(o.target);o.sign=o.end>=0&&o.index>=0?Math.sign(o.end-o.index):0;
 o.facing=state.anchorKey===key?state.faces||0:0;
 o.relative=o.sign*o.facing;
 const ev=evList(k);
 o.lifts=ev.filter(a=>!a[0].includes('외부')&&floor&&a[1].split('-').includes(floor));
 o.equipment=!o.field&&o.lifts.length===1?o.lifts[0]:null;
 // An equipment record with several stops does not determine the alighting floor.
 const stops=o.equipment?.[1].split('-').filter(a=>a!==floor&&/^(B\d+|\d+F)$/.test(a))||[];
 o.other=stops.length===1?stops[0]:'';
 const unit9=record?.source==='metro9'?NINE[state.id]?.lifts[dir+':'+o.target]:null;
 if(unit9&&o.kind==='elevator'){
  const [label,span,code]=unit9;
  o.equipment=code?[label,span,code]:null;
  const ends=span.split('-');o.other=ends[0]===floor?ends.at(-1):ends.at(-1)===floor?ends[0]:''
 }
 o.knownHall=k==='0311:6'||k==='0311:3'||k==='0150:4'||k==='0150:1';
 o.hall=o.knownHall?'B1':'';
 if(unit9&&o.kind==='elevator'&&o.other&&!unit9[3]&&a9Name(o.id)!=='석촌'){o.knownHall=true;o.hall=o.other}
 const span=hallSpan13(o);
 o.hallSign=V12.levels[k]?.[1]||'';
 if(span&&o.kind==='elevator'){
  o.hall=span.to;o.floor=span.from;o.other=span.to;o.knownHall=true;
  o.source13=true
 }
 o.destination=building()?place12(building()):seaAlt()?streetLift():exitName(state.exit);
 return o
}
function walkText(o){
 const {index:i,end:j,target}=o;
 if(state.anchorKey!==o.key&&!state.preview&&target)return tr('현재 문 번호를 입력하세요. 목표 표지는 ','Enter your current door. Look for ','現在のドア番号を入力してください。目印は ','请输入当前门号。目标标志为 ')+doorName(target)+' · '+devName(o.kind);
 if(i<0||j<0)return doorSupport();
 if(i===j)return tr('이미 해당 문 앞이에요. 승강장 안쪽의 시설 표지를 찾으세요.','You are at the matching door. Look for the sign toward the inside of the platform.','目的のドアです。ホーム内側の標識を確認。','已在目标门，请查看站台内侧标识。');
 const adj=doorLabel(i+Math.sign(j-i)),dist=Math.abs(i-j);
 const side=o.relative===1?tr('오른쪽','right','右','右'):tr('왼쪽','left','左','左');
 const text=o.relative?tr('스크린도어를 바라보고 '+side+'으로 가세요. 다음 바닥 번호는 '+adj+'입니다. ','Face the doors. Go '+side+' toward '+adj+'. ','ドアに向かって'+side+'の'+adj+'へ。','面朝屏蔽门，向'+side+'侧 '+adj+' 前进。'):tr(adj+' 쪽으로 가세요. ', 'Walk '+dist+' door spaces towards '+adj+'. ',adj+' 側へドア '+dist+' 区間。','向 '+adj+' 走 '+dist+' 个门距。');
 if(dist>5){
  const mid=stepWindow(i,j).filter((v,n,all)=>n>0&&n<all.length-1&&v.split('-')[0]!==all[n-1].split('-')[0])
  if(mid.length)return text+tr('이 순서로 바닥 번호를 확인하세요. ','Check floor markers: ','足元の番号を確認：','确认地面编号：')+mid.concat(target).join(' → ')
 }
 return text+shortWalk(i,j)
}
function crossing(o){
 const unit=o.equipment,ids=unit?[unitLabel(unit[0]),unit[2]].filter(Boolean).join(' · '):'',to=o.other;
 const span=[o.floor,to].filter(Boolean).join(' → ');
 const signs=tr('승강장 안쪽에서 나가는 곳 표지를 확인하세요.','Check the Exit sign on the platform.','ホーム内側の出口標識を確認。','确认站台内侧的出口标记。');
 if(o.kind==='elevator'){
  let detail=unit?.[2]?tr('승강기 번호 '+unit[2]+' 확인. ','Check lift '+unit[2]+'. ','番号 '+unit[2]+' を確認。','核对电梯号 '+unit[2]+'。'):o.lifts.length?tr('행선층을 확인해 주세요. ','Check stops. ','停止階を確認。','核对停靠楼层。')+o.lifts.map(u=>localDetail(u[0])+' '+localDetail(u[1])).join(' / '):t('checkLift');
  if(to)detail+=' '+(o.knownHall&&to===o.hall?tr(to+' 대합실에서 내리세요.','Get off at '+to+' concourse.',to+' 改札階で降りてください。','请在 '+to+' 站厅下电梯。'):tr('운행 구간 '+span+' · 내리기 전 출구 연결을 확인하세요.','Serves '+span+'. Check the exit connection.',span+'。出口への接続を確認。',span+'。请确认出口连接。'));
  return {symbol:'lift',kind:'elevator',title:devName('elevator')+(unit?' '+unitLabel(unit[0]):'')+(to?' · '+span:''),body:detail,unit:ids,from:o.floor,to:to,stage:'rise',target:o.l}
 }
 const which=devName(o.kind),where=o.knownHall?[o.floor,o.hall].filter(Boolean).join(' → '):t('hall');
 return {symbol:'arrow-up-to-line',kind:o.kind,title:(o.target||'')+' '+which+' · '+where,body:o.inferred?tr('회현 쪽 계단 후보예요. ‘나가는 곳’ 표시가 있는지 먼저 확인하세요.','Stair candidate on the Hoehyeon side. Check for Exit before going up.','会賢側の階段候補です。出口標識を確認。','会贤方向楼梯候选，请核对出口标记。'):signs,stage:'rise',from:o.floor,to:o.hall,target:o.l}
}
const platformTitle=o=>[o.floor,doorName(o.target),devName(o.kind)].filter(Boolean).join(' · ');
function platformWalk(o){
 if(!state.preview&&(state.anchorKey!==o.key||o.index<0)){
  return {symbol:'locate-fixed',title:tr('승강장 위치 확인','Check your position','ホームの位置を確認','确认站台位置'),body:tr('위의 문 번호 입력을 누르고 승강장에 적힌 다음 역과 문 번호를 맞춰 주세요.','Tap Door number. Match the next station and door number on the platform.','上の「ドア番号」をタップし、ホームに表示された次の駅とドア番号を選んでください。','点上方的「输入门号」，核对站台上标注的下一站和门号。'),stage:'platform',kind:o.kind,target:o.l}
 }
 return {symbol:'navigation',title:platformTitle(o),from:o.floor,body:walkText(o),stage:'platform',kind:o.kind,target:o.l}
}
function doorSteps(fallback){
 if(!onPlatform())return fallback;
 const o=calcOrigin(),a=S[state.id],n=state.exit,k=o.k,yeon=k==='0311:6'||k==='0311:3',seoul=isSeoul();
 const steps=[],add=(stage,symbol,title,body,more={})=>steps.push({stage,symbol,title,body,...more});
 if(state.tab==='transfer'){
  if(o.transfer&&o.index>=0&&!o.fast12){
   if(o.target)steps.push(platformWalk(o));
   if(o.kind==='elevator'&&o.target)steps.push(crossing(o));
   const [,,dir,door]=o.transfer;
   const transferFloor=V12.pfdir[dKey(o.leg.l)+':'+dir]||floor12(state.id,o.leg.l);
   add('junction','arrow-right-left',[transferFloor,lineName(o.leg.l)].filter(Boolean).join(' · ')+' · '+nm(S[dir])+' '+tr('방면','bound','方面','方向'),(state.easy?tr('환승 엘리베이터 연결은 현장에서 확인하세요. ','Check lift access. ','乗換EVは現地で確認。','请在现场确认换乘电梯。'):'')+(door?tr('환승 승강장 문 ','Boarding position ','乗換先の乗車位置 ','换乘上车门 ')+door:matchLocal()),{leg:0,sign:lineName(o.leg.l)});
   return steps.concat(fallback.slice(fallback[0]?.symbol==='arrow-right-left'?1:0))
  }
  return fallback
 }
 if(!n)return fallback;
 if(state.observed&&state.observed.key===k){
  const {floor,to,kind,number}=state.observed;
  return [{stage:'rise',kind,from:floor,to,down:state.observed.down,unit:number||'',symbol:kind==='elevator'?'lift':state.observed.down?'stairs':'arrow-up-to-line',title:floor+' → '+to+' · '+devName(kind),body:tr('직접 확인한 대합실행 표지 기준입니다. 하차 후 출구 번호를 확인하세요.','Using the concourse sign you confirmed. Check your exit number on arrival.','確認したコンコース行きの標識に基づく案内です。到着後に出口番号をご確認ください。','根据您确认的站厅标志引导。到达后请确认出口编号。')},...fallback.filter(q=>q.card||q.symbol==='exit'||q===fallback.at(-1))]
 }
 if(o.index<0||!o.target){
  if(o.l==='GTX'&&a.id===Y)return fallback;
  if(o.source13&&state.easy)return [start12(o,hall12()+' · '+o.hall),ride12(o.floor,o.hall,signOf12(o.hall+' · '+hall12())+' '+checkFloor12()),...fallback.slice(1)];
  if(o.hallSign&&!o.record&&!o.knownHall)return [waypoint12([o.floor,o.hallSign+' · '+hall12()].filter(Boolean).join(' → '),signOf12([o.hallSign,hall12(),state.easy?devName('elevator'):''].filter(Boolean).join(' · '))+' '+checkFloor12(),{symbol:'signpost',stage:'unknown',direction12:o.hallSign+' · '+hall12()}),...fallback.slice(1)];
  return [{symbol:'info',title:lineName(o.l)+' · '+(localDetail(o.floor)||t('platform')),body:o.index<0&&o.target?tr('바닥의 승차 위치 번호를 입력하세요.','Enter the boarding number on the floor.','足元の乗車位置番号を入力。','请输入地面乘车位置编号。'):!o.record?equipHint12(o)||doorSupport():!state.easy?doorSupport():tr('이 방면의 엘리베이터 인접 문은 미확인입니다. 역무원에게 연결 위치를 확인하세요.','Lift door unconfirmed. Check with staff.','EVの位置は駅員にご確認ください。','电梯门号未确认，请咨询站务员。'),stage:'unknown'},...fallback.slice(1)]
 }
 steps.push(platformWalk(o));
 if(isY6()&&o.kind==='escalator'){
  add('rise','arrow-up-to-line','B5 → B3 · E/S 1·2',tr('6-1 안쪽에서 B3로 올라가는 에스컬레이터를 타세요.','Take the escalator by 6-1 up to B3.','6-1付近の上りでB3へ。','在6-1附近乘上行扶梯至B3。'),{kind:o.kind,to:'B3',unit:'1800-598 / 599'});
  add('rise','arrow-up-to-line','B3 → B1 · E/S 6',tr('B3에서 방향을 바꿔 대합실행 상행 6호기를 찾으세요.','At B3 turn to find up escalator 6 to the concourse.','B3で向きを変え、上り6号機へ。','在B3转向，找站厅上行6号扶梯。'),{kind:o.kind,from:'B3',to:'B1',unit:'1800-597'})
 }else steps.push(crossing(o));
 if(o.l==='9'&&a.n==='석촌'&&o.kind==='elevator'&&o.other==='B2'){
  add('rise','lift','B2 → B1 · '+devName('elevator'),tr('B2에서 4호기로 갈아타고 B1 출구 대합실로 이동하세요.','At B2, switch to lift 4 for the B1 exit concourse.','地下2階で4号機に乗り換え、地下1階の出口階へ。','在B2换乘4号电梯，前往B1出口站厅。'),{kind:'elevator',unit:'0129-903',from:'B2',to:'B1'});o.hall='B1'
 }
 const h=o.hall?o.hall+' · ':'',ts={target:'hall'};
 if(yeon){
  if(isY6())add('junction','signpost','B1 · '+lineName('3')+' / '+tr('나가는 곳','Way out','出口','出口'),tr('고객안전실 옆 연결 통로를 따라 3호선 대합실 쪽으로 가세요. 승강장행 계단은 지나치세요.','Pass the service office toward the Line 3 hall. Skip stairs to trains.','駅務室横から3号線改札へ。ホームへの階段は通過。','从站务室旁前往3号线站厅，经过站台楼梯。'),{...ts,sign:'3호선 대합실',detail:'고객안전실'});
  const side=['3','4','5'].includes(n);
  const turn=isY6()?(side?1:-1):0;
  const look=turn===1?tr('도면상 3호선 대합실을 바라보고 오른쪽, ','Facing the Line 3 hall, look right. ','3号線改札に向かって右、','面朝3号线站厅往右，'):turn===-1?tr('도면상 3호선 대합실을 바라보고 왼쪽, ','Facing the Line 3 hall, look left. ','3号線改札に向かって左、','面朝3号线站厅往左，'):'';
  add('junction','signpost','B1 · '+(side?'3 · 4 · 5':'1 · 2 · 6 · 7'),look+(side?tr('불광 쪽 3·4·5번 표지를 찾으세요.','Look for 3, 4, 5 on the Bulgwang side.','仏光側の出口3・4・5へ。','寻找佛光方向的3、4、5号出口。'):tr('구파발 쪽 1·2·6·7번 표지를 찾으세요.','Find the exit gates for 1, 2, 6, 7 on the Gupabal side.','旧把撥側の1・2・6・7番出口の改札へ。','前往旧把拨方向1、2、6、7号出口闸机。')),{...ts,turn,sign:side?'3 · 4 · 5':'1 · 2 · 6 · 7',detail:side?'불광':'구파발'})
 }else if(seoul){
  const away=seaAlt()||['11','14'].includes(n);
  add('junction','signpost','B1 · '+(away?'11 · 12 · 13 · 14':'10 / '+lineName('1')),away?tr('숙대입구 쪽에서 11·14번 물품보관함과 엘리베이터 표지를 확인하세요.','On the Sookmyung side look for lockers 11/14 and the lift sign.','淑大入口側で11・14番ロッカーとEVを確認。','在淑大入口一侧确认11、14号寄存柜与电梯标志。'):tr('회현 쪽 10번 출구와 1호선 연결통로 표지를 찾으세요.','Look for Exit 10 and Line 1 on the Hoehyeon side.','会賢側で10番出口と1号線連絡通路へ。','会贤方向找10号出口和1号线连接通道。'),{...ts,sign:away?'11 · 14':'10 / '+lineName('1'),detail:away?'숙대입구':'회현'})
  if(n==='9-1'&&!seaAlt())add('fork','signpost','9-1 · '+tr('교통섬','Traffic island','交通島','安全岛'),tr('연결통로 갈림길에서 9-1을 확인하세요. 9번은 1호선 대합실 쪽입니다.','Find 9-1 at the junction. Exit 9 is in the Line 1 hall.','分岐で9-1へ。9番は1号線側です。','在岔口找9-1。9号在1号线站厅。'),{...ts,sign:'9-1',detail:'교통섬'});
  else if(/^[1-9]$/.test(n))add('junction','signpost',lineName('1')+' · '+exitName(n),tr('1호선 대합실의 해당 출구 표지를 먼저 찾으세요.','Find your exit in the Line 1 hall.','1号線の改札階で出口を確認。','在1号线站厅确认出口。'),{...ts,sign:'1호선 1–9'})
 }
 add('gate','credit-card',h+t('tap'),tr('선택한 출구로 나가는 개찰구를 만나면 단말기에 카드를 대세요. 이미 통과했다면 다음을 누르세요.','Tap at the exit gates. Skip if already outside.','出口改札でタッチ。通過済みなら次へ。','出站时刷卡，已通过请跳过。'),{card:true,...ts});
 const loc=a.fac.find(v=>v[0]===o.l&&new RegExp('(^|[^0-9])'+n+'(번|,|·| |$)').test(v[2])&&v[3]!=='내부');
 let clue=loc?t(loc[1]==='locker'?'locker':'wc')+' · '+localDetail(loc[2])+'\\n':'';
 if(yeon&&['6','7'].includes(n))clue=tr('B1 화장실과 물품보관함이 있는 6·7번 쪽으로 가세요. ','Find the lockers and toilets by 6 and 7. ','6・7番側のお手洗いとロッカーを探します。','前往6、7号出口的洗手间和寄存柜旁。');
 add('corridor','signpost',seaAlt()?streetLift():h+exitName(n),seaAlt()?tr('12·13번 쪽 외부 1호기 표지를 찾으세요. 목적지가 바뀝니다.','Locate outer lift 1 by 12/13. Your endpoint changes.','12・13番側の外部1号機へ。目的地が変わります。','找12、13号出口附近的外部1号电梯。终点已更改。'):clue+checkExitSign(),{target:'e:'+n,sign:seaAlt()?'12 · 13':n,detail:yeon&&['6','7'].includes(n)?'물품보관함 / WC':loc?loc[1]==='locker'?'물품보관함':'WC':''});
 const outside9=o.l==='9'?NINE[state.id]?.street[n]:null;
 const outer=outside9?.[2]&&outside9[1].split('-').includes('B1')&&outside9[1].split('-').includes('1F')?outside9:seaAlt()?['외부1','B1-1F','0040-482']:yeon&&n==='6'?['2','B1-1F','0102-710']:null;
 const es=(FIX.s[k]||[]).find(r=>r[1].startsWith(n+'번 출입구')&&r[3]==='상행'&&r[2].endsWith('-1F'));
 const dest={target:'e:'+n,to:'1F'};
 if(outer)add('outside','lift','B1 → 1F · '+devName('elevator')+' '+unitLabel(outer[0]),tr('승강기 번호를 대조한 뒤 1F에서 내리세요. ','Match the equipment number and get off at 1F. ','機器番号を確認して1Fで降りてください。','核对设备号后在1F下电梯。')+outer[2],{...dest,kind:'elevator',unit:outer[2]});
 else if(es&&(!state.easy||!a.lift.includes(n)))add('outside','arrow-up-to-line','E/S '+es[0]+' · '+localDetail(es[2]).replace('-',' → '),(state.easy?tr('출구 직결 엘리베이터 미확인. ','Direct lift unconfirmed. ','直通EV未確認。','直达电梯未确认。'):'')+tr('상행 에스컬레이터 ','Up escalator ','上りエスカレーター ','上行扶梯 ')+es[4],{...dest,kind:'escalator',unit:es[4],from:localDetail(es[2].split('-')[0])});
 else add('check',state.easy?'lift':'signpost',exitName(n)+' · '+tr('지상 연결','Street access','地上へ','通往地面'),state.easy?(a.lift.includes(n)?t('checkLift'):t('avoid')):checkExitSign(),{target:'e:'+n});
 add('finish','flag',seaAlt()?streetLift():o.destination,[poiLabel(state.poi),tr('지상에서 출입구 표지와 주변 건물을 확인하세요.','At street level, check the exit and surroundings.','地上の出口番号と周りの建物を確認。','到地面后核对出口号与周边建筑。')].filter(Boolean).join(' · '),{target:'e:'+n});
 return steps
}


let editing={},doorOffset=0,moveFrom=0,moveAt=0;
function doorEditor(run=false){
 const o=calcOrigin();
 editing={l:onPlatform()?state.from:S[state.id].l[0],dir:state.anchorKey===o.key?o.dir:'',start:state.anchorKey===o.key?o.start:'',kind:doorMethod(),faces:o.facing||0,run};
 drawEditor()
}
function drawEditor(){
 const e=editing,a=S[state.id],ns=nextIds(e.l),k=dKey(e.l);
 if(!ns.includes(e.dir))e.dir=ns.length===1?ns[0]:'';
 const r=DOOR[k+':'+e.dir];
 const options1=(choices,act,now,label)=>`<div class="dopts">${choices.map((v)=>bt(act+':'+v,label(v),v===now?'picked':'','',`aria-pressed="${v===now}"`)).join('')}</div>`;
 const name=tr('바닥의 승차 위치 번호','Boarding number on the floor','足元の乗車位置番号','地面乘车位置编号');
 const floor=V12.pfdir[k+':'+e.dir]||localDetail(FIX.f[k]?.[0])||floor9(state.id,e.l);
 const floorLabel=floor?' · '+floor:'';
 show('door',nm(a,true)+' · '+t('from'),`<div class="ded">
 <b>${tr('출발 승강장','Starting platform','出発ホーム','出发站台')+floorLabel}</b>
 ${options1(a.l,'dline',e.l,v=>badge(v)+' '+esc(lineName(v)))}
 <b>${tr('승강장 표지에 적힌 다음 역','Next stop on the sign','ホームの表示にある次の駅','站台标志上的下一站')}</b>
 ${options1(ns,'ddir',e.dir,v=>esc(nm(S[v]))+tr(' 방면',' direction',' 方面',' 方向')+(V12.pfdir[k+':'+v]?' · '+V12.pfdir[k+':'+v]:''))}
 ${V12.pfdir[k+':'+e.dir]?bt('dstop13',icon('locate-fixed',16)+tr('방면으로 층 확인','Set floor from next stop','方面で階を確認','按方向确认楼层')+' · '+V12.pfdir[k+':'+e.dir],'verifybar'):''}
 <div class="dhead"><label for="dinput">${name}</label><small>${e.l==='GTX'?'GTX-A · 8 × 3':r?r.cars+tr('량 · 각 1~4번',' cars · 1–4','両・各1～4','节 · 各1–4'):tr('위치 대조용','Reference only','参考','仅供参考')}</small></div>
 <small id="doorFormat">${tr('4-2는 4호차 2번 문입니다.','4-2 means car 4, door 2.','4-2 は4号車の2番ドアです。','4-2 表示4号车厢的2号门。')}</small>
 <input aria-describedby="doorFormat" id="dinput"  inputmode="numeric" autocomplete="off" enterkeyhint="done" placeholder="${tr('예시  4-2  또는  42','E.g. 4-2 or 42','例  4-2  /  42','例如 4-2 或 42')}" value="${esc(e.start)}" maxlength="6">
 <div class="doorgrid">${Array.from({length:count12(r,e.l)},(_,i)=>bt('dcar:'+(i+1),tr((i+1)+'호차','Car '+(i+1),(i+1)+'号車',(i+1)+'车厢'),'','',`data-car="${i+1}"`)).join('')}</div>
 <div class="doorgrid four">${(e.l==='GTX'?[1,2,3]:[1,2,3,4]).map(i=>bt('dnum:'+i,tr(i+'번 문','Door '+i,i+'番',i+'号门'),'','',`data-num="${i}"`)).join('')}</div>
 ${bt('scan12:door',icon('scan-line',16)+scanName12('door'),'verifybar')}<div id="alignDoor"></div>
 <b>${tr('이동 수단','Travel by','移動手段','出行偏好')}</b>
 ${options1(deviceTypes,'dkind',e.kind,v=>devName(v))}
 <details class="field12"><summary>${tr('표지에서 확인한 시설 옆 문 번호','Door by a facility you can see','標識で確認した設備横の番号','现场确认的设施旁门号')}</summary><label>${devName(e.kind)}<input id="adjacent12" inputmode="numeric" maxlength="6" placeholder="6-1" value="${esc(e.near||'')}"></label><small>${tr('현장에서 직접 확인한 경우만 입력하세요.','Only enter a door you have verified.','確認できた場合のみ入力。','请仅输入已确认的门号。')}</small></details>
 <div id="dsummary"  aria-live="polite"></div>
 <div class="dsave">${bt('dapply',e.run?t('go'):tr('이 위치로 보기','Set location','この位置に設定','设置此位置'),'primary')}</div>
 </div>`);
 const inp=$('#dinput');inp.oninput=()=>{e.start=inp.value;e.faces=0;refreshDoor()};inp.onkeydown=v=>{if(v.key==='Enter')indoorAction('dapply')};refreshDoor()
}
function refreshDoor(){
 const e=editing,m=parseDoor(e.start),k=dKey(e.l),rec=DOOR[k+':'+e.dir],idx=doorIndex(m,e.l),valid=idx>=0&&idx<count12(rec,e.l)*width12(e.l);
 document.querySelectorAll('[data-car]').forEach(b=>b.classList.toggle('picked',Number(b.dataset.car)===(e.car||Number(m.split('-')[0]))));
 document.querySelectorAll('[data-num]').forEach(b=>b.classList.toggle('picked',!!m&&Number(b.dataset.num)===Number(m.at(-1))));
 const needDir=!e.dir&&nextIds(e.l).length>1;
 const available=f=>facilityDoors(rec,f,state.id,e.l,e.dir);
 const opts=deviceTypes.flatMap(f=>{
  const doors=available(f);
  if(!doors.length)return [];
  if(valid)doors.sort((x,y)=>Math.abs(doorIndex(x,e.l)-idx)-Math.abs(doorIndex(y,e.l)-idx));
  return ['<div><b>'+devName(f)+'</b> '+doors.join(' · ')+'</div>']
 });
 const note=rec&&e.kind==='elevator'&&!available('elevator').length?'<p>'+tr('이 방면의 엘리베이터 위치는 미확인입니다.','Lift location unverified for this direction.','この方面のエレベーター位置は未確認です。','此方向的电梯位置尚未确认。')+'</p>':'';
 const no=e.l==='GTX'?'GTX-A · 1-1 ~ 8-3':tr('문 번호를 확인하세요. 예시 4-2','Check the door number. Example 4-2.','番号を確認。例 4-2','请核对门号。示例 4-2');
 const right=idx+1<count12(rec,e.l)*width12(e.l);
 if(!valid||e.faces===-1&&idx<1||e.faces===1&&!right)e.faces=0;
 $('#alignDoor').innerHTML=valid?`<b>${tr('스크린도어를 마주 보고 오른쪽 옆 문은?','Facing the doors, what’s on your right?','ドアに向かって右隣の番号は？','面向屏蔽门，右边的门号是？')}</b><div class="dopts">${[-1,1,0].filter(v=>v===0||(v<0?idx>0:right)).map(v=>bt('dface:'+v,v?doorLabel(idx+v,e.l):tr('모름','Not sure','不明','不确定'),e.faces===v?'picked':'','',`aria-pressed="${e.faces===v}"`)).join('')}</div>`:'';
 const alternative=rec&&!available(e.kind).length&&e.kind!=='elevator'?(e.kind==='stair'?'escalator':'stair'):'';
 const fallback=alternative&&available(alternative).length?'<p class="changeMode">'+tr(devName(e.kind)+' 인접 문 자료가 없어 '+devName(alternative)+' 경로를 표시합니다.',devName(e.kind)+' door unknown. Showing '+devName(alternative)+'.',devName(e.kind)+'の位置が未収録のため'+devName(alternative)+'を表示します。',devName(e.kind)+'门号未知，显示'+devName(alternative)+'。')+'</p>':'';
 $('#dsummary').innerHTML=needDir?'<strong>'+tr('표지판의 다음 역을 선택하세요.','Select the next stop shown on the sign.','表示された次の駅を選択してください。','请选择标志上的下一站。')+'</strong>':note+fallback+(valid?'<strong>'+doorName(m)+' · '+(V12.pfdir[k+':'+e.dir]||localDetail(FIX.f[k]?.[0])||floor9(state.id,e.l)||nm(S[state.id]))+'</strong>':e.start?no:'')+(rec?opts.join(''):doorSupport());
 $('[data-act="dapply"]').disabled=needDir||!valid
}
// Seoul Open Data OA-15994 is refreshed hourly. It is not a live safety signal.
function liftStatusLink(){
 const station=S[state.id],line=state.from
 const metro=/^[1-8]$/.test(line)
 const title=metro?tr('서울교통공사 승강기 가동현황 · 매시 갱신','Seoul Metro lift status · Hourly','ソウル交通公社の稼働状況・毎時更新','首尔交通公社电梯状态 · 每小时更新'):tr('운행 여부 확인','Check lift service','運転状況の確認','确认电梯状态')
 const help=tr('자료가 없거나 현장과 다르면 탑승하지 말고 역무원에게 문의하세요.','If information is missing or conflicts with signs, do not board. Ask staff.','情報がない場合や表示と異なる場合は利用せず、駅員にご相談ください。','资料缺失或与现场不符时请勿乘坐，请咨询工作人员。')
 const lookup=metro?tr('공사 관할 역만 해당합니다. 역명과 호기, 갱신 시각을 대조하세요.','Seoul Metro stations only. Match the station, unit and update time.','公社の管理駅のみ。駅名・号機・更新時刻を確認。','仅限公社管辖车站。请核对站名、设备和更新时间。'):''
 const link=metro?external('https://data.seoul.go.kr/dataList/OA-15994/S/1/datasetView.do',tr('공식 가동현황 열기','Open official status (Korean)','公式情報を開く（韓国語）','打开官方状态（韩语）')):''
 const label=[station.n,/^\d$/.test(line)?line+'호선':L[line]?.[0]].filter(Boolean).join(' · ')
 return `<details class="field12"><summary style="min-height:44px;padding-block:10px;cursor:pointer">${title}</summary>
 <b lang="ko">${esc(label)}</b><small>${lookup} ${help}</small>${link}
 <small>${helpTitle()}</small><p lang="ko">지금 이용 가능한 엘리베이터와 계단 없이 이동할 수 있는 길을 알려 주세요.</p></details>`
}
function facilityDetails(){
 const o=calcOrigin(),k=o.k,ev=evList(k),es=FIX.s[k]||[],a=S[state.id];
 const format=(r)=>`<div class="equiprow"><b>${esc(localDetail(r[0]))}</b><span>${esc(r.slice(1,-1).map(localDetail).join(' · '))}</span><code>${esc(r.at(-1)||"—")}</code></div>`;
 show('equipment',nm(a,true)+' · '+lineName(state.from),`<p class="explain">${tr('현장 은색 스티커의 승강기 번호와 운행 층을 대조하세요. 운행 여부는 현장에서 확인하세요.','Match the equipment ID and floors on site. Check service locally.','現地で機器番号・停止階・運行状況を確認。','请核对设备号、停靠楼层及运行状态。')}</p>
 ${liftStatusLink()}${stickerRows12()}${o.record?`<h4>${nm(S[o.dir])} · ${doorName()}</h4>${deviceTypes.map(v=>o.record[v].length?`<p>${devName(v)}　${o.record[v].join(' / ')}</p>`:'').join('')}`:doorSupport()}
 ${ev.length?`<h4>${t('lift')}</h4>`+ev.map(format).join(''):''}
 ${es.length?`<h4>${t('escalator')}</h4>`+es.map(format).join(''):''}
 ${a.imgs.length?opt('view:original','map',t('original')):''}${opt('sources','info',t('src'))}`)
}
function stationCard(){
 const o=calcOrigin();
 return bt('door',`<span class="opticon">${icon('locate-fixed',20)}</span><span class="grow"><b>${tr('승강장 문 번호','Platform door','乗車位置','站台门号')}　${o.start||'–'}</b><small>${[localDetail(o.floor),nm(S[o.dir]),state.anchorKey!==o.key?tr('예시 · 입력하기','Sample · Set','例・入力','示例 · 输入'):tr('직접 입력','Manual','手動','手动')].filter(Boolean).join(' · ')}</small></span>${icon('chevron-down',17)}`,'anchor')+opt('equipment','lift',tr('시설 위치와 승강기 번호','Facilities and lift IDs','設備と機器番号','设施与设备号'))
}
function routeWarning(){
 if(building()||!isSeoul()||state.tab!=='exits'||state.exit!=='9-1'||!state.easy)return '';
 return `<div class="routealert">${seaAlt()?streetLift():tr('9-1은 지상까지 에스컬레이터로 연결돼요. 엘리베이터 직결은 확인되지 않았어요.','Exit 9-1 has an escalator. Direct lift not verified.','9-1はエスカレーター。直通EVは未確認。','9-1有扶梯，直达电梯未确认。')}${bt('alternative',seaAlt()?exitName('9-1'):streetLift()+' · '+tr('목적지 변경','Change','変更','更改'),'linktext')}</div>`
}
function startIndoor(){
 state.streetConfirmed=null;state.liftReview=null;
 // An alternate marker alone does not verify an onward step-free route.
 if(onPlatform()&&state.easy&&unavailableLiftDoors.has(currentKey())){
  simpleMode=false;quickLift();return
 }
 if(!buildSteps().length)return;
 state.guiding=true;state.step=0;state.expanded=false;state.full=false;state.view=building()||onPlatform()?'indoor':state.tab==='transfer'?'lineMap':'2d';doorOffset=0;guideStep()
}
function askGo(){
 if(state.from==='GTX'&&state.anchorKey!==currentKey()){doorEditor(true);$('#dsummary').insertAdjacentHTML?.('afterend',bt('nostairs',tr('문 번호 없이 계속','Continue without a door','番号なしで続ける','跳过门号'),'verifybar'));return}
 if(onPlatform()&&(state.tab==='exits'||calcOrigin().transfer)&&state.anchorKey!==currentKey()&&calcOrigin().record){doorEditor(true);return}
 if(routeWarning()&&!seaAlt()){
  show('choice',exitName('9-1'),routeWarning()+bt('nostairs',tr('9-1 에스컬레이터로 계속','Continue to 9-1 escalator','9-1エスカレーターへ','继续至9-1扶梯'),'primary'));return
 }
 startIndoor()
}
function indoorAction(kind,v){
 const e=editing;
 switch(kind){
 case 'door':doorEditor(state.guiding);break;
 case 'dline':e.near='';e.faces=0;e.l=v;e.start='';e.car=null;e.dir='';drawEditor();break;
 case 'ddir':if(v!==e.dir){e.dir=v;e.faces=0;e.near='';drawEditor()}break;
 case 'dface':e.faces=Number(v);refreshDoor();break;
 case 'dkind':e.near='';e.kind=v;drawEditor();break;
 case 'dcar':case 'dnum':{
  const m=parseDoor(e.start);e.faces=0;
  e.start=(kind==='dcar'?v:m?m.split('-')[0]:1)+'-'+(kind==='dnum'?v:m?m.at(-1):'1');$('#dinput').value=e.start;refreshDoor();break
 }
 case 'dstop13':{
  if(!V12.pfdir[dKey(e.l)+':'+e.dir])break;
  const again=state.guiding||e.run;
  closeModal();endGuide();Object.assign(state,{from:e.l,dir:e.dir,door:'',faces:0,observed:null,fieldTarget:null,streetOnly:false,view:'indoor',expanded:false});
  state.anchorKey=currentKey();doorOffset=0;indoorReset();render(true);
  if(again)startIndoor();break
 }
 case 'dapply':{
  if(!$('#dinput')||$('[data-act="dapply"]').disabled)break;
  const near12=$('#adjacent12')?.value||'',nearIndex=doorIndex(parseDoor(near12),e.l);
  if(near12&&(nearIndex<0||nearIndex>=count12(DOOR[dKey(e.l)+':'+e.dir],e.l)*width12(e.l))){notify(doorName()+' ?');return}
  const drift=doorDrift(e);state.streetOnly=false;state.observed=null;closeModal();endGuide();state.from=e.l;state.dir=e.dir;state.door=parseDoor(e.start);state.anchorKey=currentKey();state.faces=e.faces;state.preference=e.kind;state.fieldTarget=near12?{key:state.anchorKey,kind:e.kind,door:parseDoor(near12)}:null;state.easy=e.kind==='elevator';state.altLift=false;putLocal('easy',state.easy);
  if(state.tab==='fac')state.tab='exits';state.view='indoor';state.expanded=false;doorOffset=0;indoorReset();render(true);
  if(e.run)askGo();if(drift){notify(drift);speak(drift)}break
 }
 case 'equipment':facilityDetails();break;
 case 'alternative':{const go=currentModal==='choice';closeModal();state.altLift=!state.altLift;render(true);if(go)startIndoor();break}
 case 'nostairs':closeModal();startIndoor();break;
 case 'walk':{
  const o=calcOrigin(),old=doorOffset;
  doorOffset=Math.min(Math.abs(o.end-o.index),Math.max(0,old+Number(v)));moveFrom=old;moveAt=performance.now();
  renderMap();if(state.guiding){syncWalk();if(state.voice)speak()}break
 }
 case 'rideToggle':toggleRide();break;
 case 'streetPin':streetPin=v;indoorReset();renderMap();break;
 case 'rideAgain':restartRide();break;
 case 'rewind':indoorReset();renderMap();break;
 case 'arrivals':arrivalDialog();break;
 case 'trainrun':{
  const seconds=v==='input'?Number($('#sec').value):9;
  if(!Number.isFinite(seconds)||seconds<1||seconds>3600){$('#sec')?.focus();break}
  closeModal();setTrain(seconds,v==='input'?'manual':'sample');renderMap();break
 }
 case 'cleartime':closeModal();manualTrain=null;demoKey12=currentKey();renderMap();break;
 case 'timerOff12':closeModal();manualTrain=demoKey12=null;renderMap();break;
 case 'expandroute':routeOverview();break;
 case 'stepgoto':closeModal();state.step=Number(v);state.full=false;guideStep();break;
 case 'reset':case 'plus':case 'minus':
  if(state.view!=='indoor')return false;
  if(kind==='reset')indoorReset();else eye.zoom=Math.max(.58,Math.min(2.7,eye.zoom*(kind==='plus'?1.2:1/1.2)));drawSoon();break;
 default:return false
 }
 return true
}
function routeOverview(){
 const steps=buildSteps()
 show('steps',nm(S[state.id],true)+' · '+t('step'),steps.map((x,i)=>transferCue(steps,i)||x).map((x,i)=>bt('stepgoto:'+i,`<b class="opticon">${i+1}</b><span class="grow"><b>${esc(x.title)}</b><small>${esc(x.body)}</small></span>`,'rowopt '+(i===state.step?'nowstep':''))).join('')+(onPlatform()?opt('equipment','lift',tr('시설 번호 대조','Equipment IDs','機器番号','设备号')):''))
}


function syncWalk(){
 const o=calcOrigin();
 if(o.index<0||!o.target||state.step!==0||!$('.steptext p'))return;
 const location=o.index+doorOffset*o.sign;
 $('.steptext p').textContent=walkText({...o,index:location});
 const h=$('.steptext h2');if(h)h.textContent=platformTitle(o);
}
