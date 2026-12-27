const locales=['ko','en','ja','zh'],langNames=['한국어','English','日本語','简体中文'];
const getLocal=(k,f)=>{try{return JSON.parse(localStorage.getItem('michi-station-'+k))??f}catch{return f}},putLocal=(k,v)=>{try{localStorage.setItem('michi-station-'+k,JSON.stringify(v))}catch{}};
let lang=locales.indexOf(getLocal('language',(navigator.language||'ko').slice(0,2))); if(lang<0)lang=1;
const tr=(...w)=>w[lang]??w[1]??w[0];
const dict=Object.fromEntries(`
search|역 이름, 관광지 검색|Search stations or landmarks|駅名・観光地を検索|搜索车站或景点
loc|내 위치|Locate me|現在地|我的位置
gps|가까운 역 찾기|Find nearby stations|最寄り駅を探す|查找附近车站
gpsnote|지하에서는 오차가 커요. 층과 승강장은 직접 선택해 주세요.|GPS can drift underground. Choose your floor and platform manually.|地下では誤差が出ます。階とホームを選択してください。|地下定位有偏差，请手动选择楼层和站台。
gpsfail|위치를 확인할 수 없어요. 브라우저 위치 권한을 확인하거나 역을 검색해 주세요.|Location unavailable. Allow location access or search for a station.|位置情報を許可するか、駅を検索してください。|无法定位。请允许位置权限或搜索车站。
wait|위치 확인 중…|Locating…|測位中…|正在定位…
acc|위치 오차 약|Accuracy ±|精度 約|误差约
saved|저장한 역|Saved stations|保存した駅|收藏的车站
save|역 저장|Save station|駅を保存|收藏车站
unsave|저장 해제|Unsave|保存を解除|取消收藏
nosave|역 이름 옆의 별을 눌러 저장하세요.|Tap the star next to a station to save it.|駅名の横の星で駅を保存できます。|点击站名旁边的星号收藏。
settings|설정|Settings|設定|设置
night|다크 모드|Dark mode|ダークモード|深色模式
motion|모션 줄이기|Reduce motion|動きを減らす|减少动态效果
voice|음성 안내|Voice prompts|音声案内|语音提示
silent|기기에서 이 언어의 음성을 사용할 수 없어요.|Your device could not play this voice.|端末で音声を再生できません。|设备无法播放该语音。
go|안내 시작|Start guide|案内を開始|开始引导
exits|출구 찾기|Exits|出口|找出口
transfer|환승·탑승|Trains|乗換・乗車|换乘乘车
fac|편의시설|Facilities|駅設備|设施
from|출발|From|出発|出发
to|도착|To|到着|到达
start|출발 위치 선택|Where are you?|現在の場所|选择起点
end|목적지 선택|Choose a destination|目的地を選択|选择目的地
pickExit|출구 선택|Choose an exit|出口を選択|选择出口
platform|승강장|platform|ホーム|站台
hall|대합실|Concourse|改札階|站厅
lift|엘리베이터|Elevator|エレベーター|电梯
escalator|에스컬레이터|Escalator|エスカレーター|扶梯
priority|엘리베이터 우선|Prefer elevators|エレベーター優先|电梯优先
hint|짐이 많다면 6번 출구 쪽 엘리베이터를 이용하세요.|With luggage, look for the elevator near Exit 6.|大きな荷物があれば6番出口付近のエレベーターへ。|携带行李时可使用6号出口附近的电梯。
avoid|목적지 근처에 엘리베이터가 확인되지 않아요.|An elevator near this exit is unconfirmed.|この出口付近のエレベーターは未確認です。|尚未确认此出口附近有电梯。
nearLift|엘리베이터 인근 출구|Exits near elevators|エレベーター付近の出口|靠近电梯的出口
checkLift|엘리베이터 위치와 운행 여부를 현장에서 확인하세요.|Check elevator access and service on site.|現地で位置と運転状況をご確認ください。|请现场确认电梯位置和运行情况。
unconfirmed|확인된 위치 정보가 없어요. 역 안내판이나 역무실을 확인해 주세요.|No confirmed location. Check signs or ask station staff.|位置情報がありません。案内板や駅員にご確認ください。|暂无确认信息，请查看指示牌或咨询工作人员。
wc|화장실|Restroom|トイレ|卫生间
locker|물품보관함|Lockers|ロッカー|储物柜
gate|개찰구|Gates|改札|闸机
inside|개찰구 안|Inside gates|改札内|闸机内
outside|개찰구 밖|Outside gates|改札外|闸机外
3d|입체 약도|3D plan|立体図|立体图
2d|출구 지도|Exit map|出口地図|出口地图
station|역 주변|Station area|駅周辺|车站周边
original|원본 안내도|Floor plans|構内図|原图
lineMap|노선도|Line map|路線図|线路图
photo|현장 안내도|On-site photo|案内板の写真|现场照片
here|출발 위치|Start point|出発地点|出发位置
exit|출구|Exit|出口|出口
route|이동 경로|Route|ルート|路线
walk|지하 통로|Passage|地下通路|地下通道
city|서울교통공사|Seoul Metro|ソウル交通公社|首尔交通公社
src|데이터 출처|Data sources|データ出典|数据来源
about|지도 정보|Map info|地図情報|地图信息
simple|층별 구조를 단순화한 약도|Schematic · not to scale|実際の縮尺とは異なります|楼层示意图，非等比例
notwalk|위치 참고용 · 보행 경로 미확인|Locations only · walk unverified|位置のみ・経路未確認|仅供定位，步行路线待确认
approx|출구 연결 추정 · 현장 표지 우선|Approximate links · check signs|接続は推定・現地の案内を優先|连接为推测，请看现场指示
notime|일반열차 기준 · 실시간 운행 정보 미반영|Local stops · no live departures|各駅停車基準・リアルタイム情報なし|按普通列车计算，无实时运营数据
old|공사와 노선 개통으로 일부 안내도가 달라질 수 있어요.|Plans may predate construction or new lines.|工事・開通により図が異なる場合があります。|部分图纸可能早于施工或新线开通。
open|자세히 보기|Details|詳細を見る|查看详情
close|닫기|Close|閉じる|关闭
zoomIn|확대|Zoom in|拡大|放大
zoomOut|축소|Zoom out|縮小|缩小
reset|지도 초기화|Fit map|全体表示|重置地图
full|지도 크게 보기|Expand map|地図を拡大|全屏地图
small|안내 보기|Show guide|案内に戻る|显示引导
popular|주요 역|Popular stations|主な駅|热门车站
poi|관광지|Landmarks|観光地|景点
all|전체|All|すべて|全部
recent|최근 검색|Recent|履歴|最近搜索
none|검색 결과가 없어요.|No results.|検索結果がありません。|无搜索结果。
dest|도착역 검색|Search destination|到着駅を検索|搜索目的站
next|다음|Next|次へ|下一步
prev|이전|Back|戻る|上一步
finish|안내 종료|Finish|終了|结束
step|단계별 안내|Step by step|ステップ案内|分步指引
confirm|표지판을 확인한 뒤 다음을 눌러 주세요.|Check signs, then tap Next.|案内板を確認して次へ。|确认指示牌后点击下一步。
tap|교통카드 태그|Tap your transit card|交通系ICカードをタッチ|刷交通卡
taphelp|나가는 개찰구의 단말기에 카드를 대세요.|Tap the reader at the exit gate.|出口改札の読取機にタッチしてください。|将卡贴近出站闸机读卡区。
demo|태그 시연|Tap demo|タッチの例|刷卡演示
routeFail|경로가 연결되지 않아요. 다른 도착역을 선택해 주세요.|No connected route. Choose a different station.|経路がありません。別の駅を選択してください。|路线不通，请更换目的站。
nextstop|다음 역|Next stop|次の駅|下一站
stops|개 역| stops|駅|站
change|환승|Transfer|乗換|换乘
board|탑승|Board|乗車|乘车
alight|하차|Get off|下車|下车
arrive|도착역 보기|View arrival station|到着駅を表示|查看到达站
ways|탑승 방향|Direction|乗車方向|乘车方向
same|출발역과 도착역이 같아요.|Already at this station.|同じ駅です。|起点与终点相同。
short|다음 역과 정차역을 전광판에서 함께 확인하세요.|Check the next stop and destination on the train display.|電光掲示板で次の駅と停車駅を確認してください。|请在电子屏上确认下一站及停靠站。
direction|방면|toward|方面|方向
notice|현장 안내판을 우선해 주세요.|Follow station signage first.|現地の案内を優先してください。|以现场指示为准。
mapmore|안내도 열기|Open floor plan|構内図を開く|打开站内图
viewExit|출구 지도 보기|See exits|出口地図を見る|查看出口地图
noexit|번호별 출구 위치를 확인 중이에요. 주변 노선과 역 위치를 표시합니다.|Numbered exits unavailable. Showing station and nearby lines.|出口番号は未確認です。駅と周辺路線を表示します。|暂无编号出口，显示车站和附近线路。
only|표지 기준 안내 · 세부 통로 미확인|Sign-based guide · corridors unverified|案内板基準・通路未確認|按标牌引导，通道待确认
away|직선거리|straight-line distance|直線距離|直线距离
origin|출발역|Start station|出発駅|起点站
tourlink|관광 정보|Visitor info|観光案内|景点信息
show|지도에서 보기|Locate on map|地図で見る|地图上查看
more|펼치기|Expand|開く|展开
less|접기|Collapse|閉じる|收起
`.trim().split('\n').map(line=>{const [k,...r]=line.split('|');return [k,r]}));
const t=k=>dict[k]?.[lang]??k;
const esc=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(s,size=20,fill=false)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[s]||ICONS.info}</svg>`;
const exitName=n=>tr(n+'번 출구','Exit '+n,n+'番出口',n+'号出口');
const S=DB.stations,L=DB.lines,all=Object.values(S),Y='0311';
L['3'][2]='#f27824';L['6'][2]='#b76b29';L.GTX[2]='#92559c';L.K[1]='Gyeongui–Jungang';L.W[1]='Ui-Sinseol';L.A[1]='AREX';
const nm=(s,long=false)=>{
 if(!s)return '';
 const name=tr(s.n,s.en,s.alias.find(x=>/[\u3040-\u30ff]/.test(x)),s.zh||s.alias.find(x=>/^[\u3400-\u9fff]/.test(x)&&!/[가-힣]/.test(x)))||s.n;
 return long?tr(name+(name.endsWith('역')?'':'역'),name+(name.endsWith('Station')?'':' Station'),name.endsWith('駅')?name:name+'駅',name.endsWith('站')?name:name+'站'):name;
};
const lineName=k=>lang===0?L[k]?.[0]||k:/^\d$/.test(k)?tr('', 'Line '+k,k+'号線',k+'号线'):foreignLine(k);
const badge=k=>`<span class="badge ${/^\d$/.test(k)?'':'wide'}" style="--line:${L[k][2]}">${/^\d$/.test(k)?k:esc(lineName(k))}</span>`;
const badges=a=>a.l.map(badge).join('');
