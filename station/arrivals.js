'use strict';
let manualTrain=null,demoKey12=null;
const daysCache=new Map();
function unpack(s){
 let i=0,time=0,result=[];
 const dig=()=>'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'.indexOf(s[i++]);
 while(i<s.length){
  const d=64*dig()+dig();
  time=d===4095?4096*dig()+64*dig()+dig():time+d;
  result.push(time)
 }
 return result
}
function trainStatus(key,now=Date.now()){
 if(manualTrain&&manualTrain.key===key&&manualTrain.entered<=now&&manualTrain.at>=now-17500)return {type:manualTrain.type,left:(manualTrain.at-now)/1000};
 if(!key||key!==demoKey12)return {type:'empty',left:Infinity};
 const kst=new Date(now+32400000);
 let s=kst.getUTCHours()*3600+kst.getUTCMinutes()*60+kst.getUTCSeconds()+kst.getUTCMilliseconds()/1000;
 if(s<10800){s+=86400;kst.setUTCDate(kst.getUTCDate()-1)}
 const type=kst.getUTCDay()===0?2:kst.getUTCDay()===6?1:0;
 const str=TIMES[key]?.[type];
 if(!str)return {type:'empty',left:Infinity};
 const id=key+':'+type;
 if(!daysCache.has(id))daysCache.set(id,unpack(str));
 const arrival=daysCache.get(id).find(t=>t>=s-16.8);
 return arrival?{type:'table',left:arrival-s}:{type:'empty',left:Infinity}
}
function trainText(obj){
 const d=obj.left,kind={board:tr('전광판 기준','Board','発車標','显示屏'),sample:tr('시연','Preview','デモ','演示'),manual:tr('직접 설정','Manual','手動','手动'),table:tr('시간표 예시','Timetable demo','時刻表例','时刻表示例')}[obj.type];
 if(!kind)return tr('열차 진입 보기','Train preview','入線を見る','列车进站');
 let left=Math.ceil(d);
 return kind+' · '+(left>0?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):d>=-10?tr('정차','Stopped','停車','停靠'):tr('출발','Leaving','発車','离站'))
}
function setTrain(s,type){
 if(!Number.isFinite(s)||s<0||s>3600||!['board','manual','sample'].includes(type))return;
 const entered=Date.now();
 demoKey12=null;manualTrain={key:currentKey(),at:entered+s*1000,entered,type}
}
function arrivalSource(){
 const status=trainStatus(currentKey());
 const labels={
  empty:tr('자동 도착 정보 없음','Automatic arrivals unavailable','自動到着情報なし','无自动到站信息'),
  board:tr('전광판 확인값 · 자동 갱신 안 됨','Board reading · No live updates','発車標の確認値・自動更新なし','已确认显示屏 · 不自动更新'),
  manual:tr('직접 설정한 시간','Manual countdown','手動タイマー','手动倒计时'),
  sample:tr('진입 시연','Preview','入線デモ','进站演示'),
  table:tr('2025.09 시간표 예시','Sep 2025 schedule preview','2025年9月の時刻表例','2025年9月时刻表示例')
 };
 const official=/^[1-8]$/.test(state.from)
 const note=official?tr('운행도는 별도 화면입니다. 지연되면 현장 전광판을 다시 확인하세요.','The official map is separate. Recheck the board if delayed.','公式運行図は別画面です。遅延時は発車標を再確認してください。','官方运行图单独显示。延误时请重新查看站内显示屏。'):tr('현장 전광판과 행선지를 확인하세요.','Check the platform display and destination.','発車標と行先を確認。','请确认站内显示屏和目的地。')
 return `<div role="status"><b>${labels[status.type]}</b><small>${note}</small></div>`
}
function arrivalDialog(){
 const text=tr('열차 진입','Train arrival','列車の入線','列车进站');
 show('arrive',text,`<div class="ded"><h3>${lineName(state.from)} · ${nm(S[nextDir()])}</h3>
 ${arrivalSource()}${arriveUI12()}<details class="field12"><summary>${tr('수동 입력 및 예시','Manual entry & demo','手入力・デモ','手动输入与演示')}</summary><p>${tr('실시간 자동 수신은 꺼져 있습니다. 2025년 9월 시간표 예시는 운행 변경과 공휴일을 반영하지 못해요.','No live feed. September 2025 schedule example excludes holidays and changes.','リアルタイム未接続。2025年9月の時刻表例は祝日・変更未反映です。','无实时数据。2025年9月时刻表示例不含节假日与变动。')}</p>
 ${bt('trainrun:preview',icon('train-front')+tr('진입 애니메이션 보기','Preview arrival','入線を再生','播放进站动画'),'primary')}
 <label for="sec">${tr('역 전광판의 남은 시간(초)','Seconds shown on the station board','駅の表示の残り時間（秒）','站内显示的剩余秒数')}</label>
 <input id="sec" type="number" min="1" max="3600" value="30" inputmode="numeric">
 ${bt('trainrun:input',tr('이 시간에 맞춰 재생','Sync to this countdown','残り時間に合わせる','按此倒计时播放'),'primary')}
 ${opt('cleartime','train-front',tr('이 방면 시간표 예시 보기','Use timetable example','時刻表例を見る','查看时刻表示例'))}
 </details>
 ${manualTrain?.key===currentKey()||demoKey12===currentKey()?opt('timerOff12','x',tr('열차 표시 초기화','Reset arrival','入線表示をリセット','重置进站显示')):''}</div>`)
}
