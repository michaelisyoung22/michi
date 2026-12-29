// Columns match languages in words.mjs. The Japanese source is the sign text.
const signs = new Map()
function jp(raw, en, ko, hans, hant) {
  signs.set(raw, [en, ko, raw, hans, hant])
}

jp('丸ノ内線 ホーム（池袋寄り）', 'Marunouchi Line · Ikebukuro end of platform', '마루노우치선 승강장 · 이케부쿠로 쪽', '丸之内线站台靠池袋一端', '丸之內線月台靠池袋一端')
jp('エレベーター', 'Elevator', '엘리베이터', '电梯', '升降機')
jp('東改札', 'East gate', '동쪽 개찰구', '东检票口', '東閘口')
jp('B12a 出入口', 'Exit B12a', 'B12a번 출구', 'B12a 出口', 'B12a 出口')
jp('半蔵門線 ホーム（押上寄り）', 'Hanzomon Line · Oshiage end of platform', '한조몬선 승강장 · 오시아게 쪽', '半藏门线站台靠押上一端', '半藏門線月台靠押上一端')
jp('副都心線連絡通路 B4F', 'B4F · Fukutoshin Line passage', '지하 4층 · 후쿠토신선 연결 통로', 'B4F · 副都心线连接通道', 'B4F · 副都心線連接通道')
jp('渋谷ヒカリエ1改札 B3F', 'B3F · Shibuya Hikarie gate 1', '지하 3층 · 시부야 히카리에 1 개찰구', 'B3F · 涩谷 Hikarie 1 号检票口', 'B3F · 澀谷 Hikarie 1 號閘口')
jp('15番出入口', 'Exit 15', '15번 출구', '15 号出口', '15 號出口')
jp('丸ノ内線 ホーム（中央）', 'Marunouchi Line · Middle of platform', '마루노우치선 승강장 중앙', '丸之内线站台中部', '丸之內線月台中央')
jp('改札', 'Ticket gate', '개찰구', '检票口', '閘口')
jp('M10 出入口（オアゾ内 5:10～終車時）', 'Exit M10 · Inside Oazo, 05:10 to last train', 'M10 출구 · 오아조 안, 05시 10분부터 막차까지', 'M10 出口 · Oazo 内，05:10 至末班车', 'M10 出口 · Oazo 內，05:10 至尾班車')
jp('1番線ホーム', 'Platform 1', '1번 승강장', '1 号站台', '1 號月台')
jp('スロープ・北改札口', 'Ramp · North gate', '경사로 · 북쪽 개찰구', '坡道 · 北检票口', '斜道 · 北閘口')
jp('ヨドバシカメラ梅田ビルエレベーター', 'Yodobashi Camera Umeda building elevator', '요도바시 카메라 우메다 빌딩 엘리베이터', '友都八喜梅田大楼电梯', '友都八喜梅田大樓升降機')
jp('地上', 'Street level', '지상', '地面', '地面')
jp('北東改札口', 'Northeast gate', '북동쪽 개찰구', '东北检票口', '東北閘口')
jp('15-B号出入口', 'Exit 15-B', '15-B번 출구', '15-B 号出口', '15-B 號出口')
jp('なんばHIPSエレベーター', 'Namba HIPS elevator', '난바 HIPS 엘리베이터', '难波 HIPS 电梯', '難波 HIPS 升降機')
jp('1･2番線ホーム', 'Platforms 1 and 2', '1·2번 승강장', '1、2 号站台', '1、2 號月台')
jp('北改札', 'North gate', '북쪽 개찰구', '北检票口', '北閘口')
jp('北南改札', 'North–South gate', '북남 개찰구', '北南检票口', '北南閘口')
jp('北中～北北連絡通路', 'North Central to North North passage', '북중~북북 연결 통로', '北中至北北连接通道', '北中至北北連接通道')
for (const letter of ['B', 'K']) {
  jp(letter+'階段(エレベーター)', 'Elevator at stairs '+letter, letter+' 계단 쪽 엘리베이터', letter+' 楼梯旁的电梯', letter+' 樓梯旁的升降機')
}
jp('北改札口', 'North gate', '북쪽 개찰구', '北检票口', '北閘口')
jp('クリスタ長堀(エレベーター)', 'Crysta Nagahori elevator', '크리스타 나가호리 엘리베이터', 'Crysta 长堀电梯', 'Crysta 長堀升降機')
jp('スロープ・東改札口', 'Ramp · East gate', '경사로 · 동쪽 개찰구', '坡道 · 东检票口', '斜道 · 東閘口')
jp('4号出口', 'Exit 4', '4번 출구', '4 号出口', '4 號出口')
jp('近鉄広場エレベーター', 'Kintetsu Plaza elevator', '긴테쓰 광장 엘리베이터', '近铁广场电梯', '近鐵廣場升降機')
jp('地上(あびこ筋南側)', 'Street level · South side of Abiko-suji', '지상 · 아비코스지 남쪽', '地面 · 我孙子筋南侧', '地面 · 我孫子筋南側')
jp('南改札口', 'South gate', '남쪽 개찰구', '南检票口', '南閘口')
jp('駅コンコース', 'Station concourse', '역 대합실', '站厅', '車站大堂')
jp('スロープ', 'Ramp', '경사로', '坡道', '斜道')
jp('梅田地下街', 'Umeda underground mall', '우메다 지하상가', '梅田地下街', '梅田地下街')
jp('富国生命ビル内エレベーター', 'Elevator inside Fukoku Seimei Building', '후코쿠 생명 빌딩 안 엘리베이터', '富国生命大楼内电梯', '富國生命大樓內升降機')
jp('吉本ビルディング(リフト)', 'Yoshimoto Building lift', '요시모토 빌딩 리프트', '吉本大楼升降机', '吉本大樓升降機')
jp('吉本ビルディング', 'Yoshimoto Building', '요시모토 빌딩', '吉本大楼', '吉本大樓')
jp('地下街', 'Underground mall', '지하상가', '地下街', '地下街')

signs.set('L2 · Island Line 3 · Chai Wan 柴灣', ['L2 · Island Line · Platform 3 for Chai Wan', 'L2 · 홍콩섬선 3번 승강장 · 차이완 방면', 'L2 · 港島線 3番ホーム · 柴湾方面', 'L2 · 港岛线 3 号站台 · 往柴湾', 'L2 · 港島綫 3 號月台 · 往柴灣'])
signs.set('To Hong Kong Station 往香港站', ['To Hong Kong Station', '홍콩역 방면', '香港駅方面', '往香港站', '往香港站'])
signs.set('Hong Kong 香港', ['Hong Kong Station', '홍콩역', '香港駅', '香港站', '香港站'])
signs.set('Austin 柯士甸 · Tuen Ma Line', ['Austin · Tuen Ma Line', '오스틴역 · 튄마선', '柯士甸駅 · 屯馬線', '柯士甸站 · 屯马线', '柯士甸站 · 屯馬綫'])
signs.set('Exit C', ['Exit C', 'C 출구', 'C出口', 'C 出口', 'C 出口'])
signs.set('High Speed Rail 高速鐵路 · Hong Kong West Kowloon 香港西九龍站', ['High Speed Rail · Hong Kong West Kowloon', '고속철도 · 홍콩 서구룡역', '高速鉄道 · 香港西九龍駅', '高速铁路 · 香港西九龙站', '高速鐵路 · 香港西九龍站'])
signs.set('Terminal 2 · Level 3', ['Terminal 2 · Level 3', '제2터미널 3층', '第2ターミナル 3階', '2 号航站楼 3 层', '2 號航廈 3 樓'])
signs.set('Link bridge', ['Link bridge', '연결 보행교', '連絡橋', '连接天桥', '連接天橋'])

export function sign(raw, lang) {
  return signs.get(raw)?.[lang] ?? mtrSign(raw,lang)
}

// Additional operator and destination routes
for (const row of `成田エクスプレス 5・6番線|Narita Express · Platforms 5 and 6|나리타 익스프레스 5·6번 승강장|成田特快 5、6 号站台|成田特快 5、6 號月台
埼京線・湘南新宿ライン ホーム経由|Via the Saikyo and Shonan-Shinjuku platforms|사이쿄선·쇼난신주쿠선 승강장 경유|经埼京线、湘南新宿线站台|經埼京線、湘南新宿線月台
南コンコース エレベーター|South concourse elevator|남쪽 대합실 엘리베이터|南站厅电梯|南大堂升降機
山手線ホーム|Yamanote Line platform|야마노테선 승강장|山手线站台|山手線月台
新南改札 5:45～24:00|New South gate 05:45–24:00|신남 개찰구 05:45~24:00|新南检票口 05:45–24:00|新南閘口 05:45–24:00
バスタ新宿|Shinjuku Expressway Bus Terminal|바스타 신주쿠|新宿高速巴士总站|新宿高速巴士總站
4F 高速バスのりば|4F · Express bus departures|4층 고속버스 타는 곳|4 楼高速巴士乘车处|4 樓高速巴士乘車處
うめきた地下口|Umekita Underground gate|우메키타 지하 개찰구|梅北地下检票口|梅北地下閘口
改札内連絡通路|Connecting walkway inside the gates|개찰구 안 연결 통로|闸内连接通道|閘內連接通道
西口|West gate|서쪽 개찰구|西检票口|西閘口
在来線西口改札を出て右へ|Exit the local lines’ West gate and turn right|일반 철도 서쪽 개찰구에서 나와 오른쪽으로|出普通铁路西检票口后右转|出普通鐵路西閘口後右轉
伊勢丹を左に直進|Go straight with Isetan on your left|이세탄을 왼쪽에 두고 직진|沿左侧伊势丹直行|沿左側伊勢丹直行
エスカレーターで下る|Take the escalator down|에스컬레이터로 내려가기|乘扶梯下楼|乘扶手電梯下樓
中央口で右へ|Turn right at the Central exit|중앙 출구에서 오른쪽으로|在中央出口右转|在中央出口右轉
信号を渡る|Cross at the traffic lights|신호등에서 길 건너기|在红绿灯处过马路|在交通燈處過馬路
ニデック京都タワー 正面入口|Nidec Kyoto Tower · Main entrance|니덱 교토타워 정문|京都塔正门|京都塔正門
京都ポルタ|Kyoto Porta|교토 포르타|京都 Porta 地下街|京都 Porta 地下街
東エリア 地下鉄改札口|East area · Subway gates|동쪽 구역 지하철 개찰구|东区地铁检票口|東區地鐵閘口
ニデック京都タワー前地下道|Underpass by Nidec Kyoto Tower|니덱 교토타워 앞 지하도|京都塔前地下通道|京都塔前地下通道
ニデック京都タワー 地下入口 11:00～23:00|Nidec Kyoto Tower · Underground entrance 11:00–23:00|니덱 교토타워 지하 입구 11:00~23:00|京都塔地下入口 11:00–23:00|京都塔地下入口 11:00–23:00
空港線 ホーム B3F|B3F · Airport Line platform|지하 3층 공항선 승강장|B3F 机场线站台|B3F 機場線月台
中央改札口 B2F|B2F · Central gate|지하 2층 중앙 개찰구|B2F 中央检票口|B2F 中央閘口
JRコンコース 1F|1F · JR concourse|1층 JR 대합실|1 楼 JR 站厅|1 樓 JR 大堂
JR舞浜駅|JR Maihama Station|JR 마이하마역|JR 舞滨站|JR 舞濱站
東京ディズニーランド|Tokyo Disneyland|도쿄 디즈니랜드|东京迪士尼乐园|東京迪士尼樂園
リゾートゲートウェイ・ステーション|Resort Gateway Station|리조트 게이트웨이역|度假区总站|度假區總站
ディズニーリゾートライン|Disney Resort Line|디즈니 리조트 라인|迪士尼度假区线|迪士尼度假區線
東京ディズニーシー・ステーション|Tokyo DisneySea Station|도쿄 디즈니씨역|东京迪士尼海洋站|東京迪士尼海洋站
東京ディズニーシー|Tokyo DisneySea|도쿄 디즈니씨|东京迪士尼海洋|東京迪士尼海洋
阪急三番街方面|Toward Hankyu Sanbangai|한큐 삼번가 방면|往阪急三番街|往阪急三番街
スロープ・中北東改札口|Ramp · Central North East gate|경사로 · 중앙 북동 개찰구|坡道 · 中北东检票口|斜道 · 中北東閘口
通路|Passage|통로|通道|通道
梅田地下街方面|Toward Umeda underground mall|우메다 지하상가 방면|往梅田地下街|往梅田地下街
有楽町線 ホーム（和光市寄り）|Yurakucho Line · Wakoshi end of platform|유라쿠초선 승강장 와코시 쪽|有乐町线站台靠和光市一端|有樂町線月台靠和光市一端
南通路西改札|South passage · West gate|남쪽 통로 서쪽 개찰구|南通道西检票口|南通道西閘口
4番出入口（エソラ）|Exit 4 · Esola|4번 출구 · 에솔라|4 号出口 · Esola|4 號出口 · Esola
銀座線 ホーム（浅草寄り）|Ginza Line · Asakusa end of platform|긴자선 승강장 아사쿠사 쪽|银座线站台靠浅草一端|銀座線月台靠淺草一端
JR上野駅方面改札|Gate for JR Ueno Station|JR 우에노역 방면 개찰구|往 JR 上野站检票口|往 JR 上野站閘口
JR上野駅コンコース|JR Ueno concourse|JR 우에노역 대합실|JR 上野站站厅|JR 上野站大堂
吾妻橋方面改札|Gate for Azuma Bridge|아즈마바시 방면 개찰구|往吾妻桥检票口|往吾妻橋閘口
浅草寺・雷門方面改札|Gate for Senso-ji and Kaminarimon|센소지·가미나리몬 방면 개찰구|往浅草寺、雷门检票口|往淺草寺、雷門閘口
銀座四丁目交差点改札|Ginza 4-chome crossing gate|긴자 4초메 교차로 개찰구|银座四丁目路口检票口|銀座四丁目路口閘口
日比谷線 ホーム（北千住寄り）|Hibiya Line · Kita-senju end of platform|히비야선 승강장 기타센주 쪽|日比谷线站台靠北千住一端|日比谷線月台靠北千住一端
JR秋葉原駅方面改札|Gate for JR Akihabara Station|JR 아키하바라역 방면 개찰구|往 JR 秋叶原站检票口|往 JR 秋葉原站閘口
3～6番線ホーム（中央）|Platforms 3–6 · Middle|3~6번 승강장 중앙|3 至 6 号站台中部|3 至 6 號月台中央
青山学院・青山通り方面改札|Gate for Aoyama Gakuin and Aoyama-dori|아오야마학원·아오야마도리 방면 개찰구|往青山学院、青山通检票口|往青山學院、青山通閘口
日比谷線 ホーム（中目黒寄り）|Hibiya Line · Naka-meguro end of platform|히비야선 승강장 나카메구로 쪽|日比谷线站台靠中目黑一端|日比谷線月台靠中目黑一端
西麻布方面改札|Gate for Nishi-Azabu|니시아자부 방면 개찰구|往西麻布检票口|往西麻布閘口
六本木ヒルズ 6:00～24:20|Roppongi Hills 06:00–00:20 next day|롯폰기 힐스 06:00~다음 날 00:20|六本木新城 06:00 至次日 00:20|六本木新城 06:00 至翌日 00:20
JR新橋駅方面改札|Gate for JR Shimbashi Station|JR 신바시역 방면 개찰구|往 JR 新桥站检票口|往 JR 新橋站閘口
エレベーター専用口|Elevator-only exit|엘리베이터 전용 출구|电梯专用出口|升降機專用出口
半蔵門線 ホーム（中央）|Hanzomon Line · Middle of platform|한조몬선 승강장 중앙|半藏门线站台中部|半藏門線月台中央
押上方面改札|Gate for Oshiage|오시아게 방면 개찰구|往押上检票口|往押上閘口`.split('\n')) jp(...row.split('|'))
for (const id of ['1','3','A7','B3','A1']) jp(id+'番出入口','Exit '+id,id+'번 출구',id+' 号出口',id+' 號出口')
for (const n of [1,2,5]) jp('徒歩 約'+n+'分','Walk about '+n+' min','도보 약 '+n+'분','步行约 '+n+' 分钟','步行約 '+n+' 分鐘')

// JR transfer gates and airport terminal routes
for (const row of `山手線 15番線 1F|1F · Yamanote Line, platform 15|1층 야마노테선 15번 승강장|1 楼山手线 15 号站台|1 樓山手線 15 號月台
N エレベーターで B1F へ|Take elevator N down to B1F|N 엘리베이터로 지하 1층까지 내려가기|乘 N 电梯下至 B1F|乘 N 升降機往 B1F
東改札 B1F|B1F · East gate|지하 1층 동쪽 개찰구|B1F 东检票口|B1F 東閘口
西改札 B1F|B1F · West gate|지하 1층 서쪽 개찰구|B1F 西检票口|B1F 西閘口
東改札外 B1F|B1F · Outside the East gate|지하 1층 동쪽 개찰구 밖|B1F 东检票口外|B1F 東閘口外
東西自由通路|East–West public passage|동서 자유 통로|东西自由通道|東西自由通道
西改札前 B1F|B1F · In front of the West gate|지하 1층 서쪽 개찰구 앞|B1F 西检票口前|B1F 西閘口前
御堂筋口 1F|1F · Midosuji gate|1층 미도스지 개찰구|1 楼御堂筋检票口|1 樓御堂筋閘口
御堂筋北口|Midosuji North exit|미도스지 북쪽 출구|御堂筋北出口|御堂筋北出口
御堂筋南口|Midosuji South exit|미도스지 남쪽 출구|御堂筋南出口|御堂筋南出口
阪急大阪梅田駅方面|Toward Hankyu Osaka-Umeda Station|한큐 오사카우메다역 방면|往阪急大阪梅田站|往阪急大阪梅田站
地下鉄御堂筋線方面|Toward the Midosuji subway line|지하철 미도스지선 방면|往地铁御堂筋线|往地鐵御堂筋線
在来線コンコース 3F|3F · Conventional JR lines concourse|3층 JR 일반 열차 대합실|3 楼普通铁路站厅|3 樓普通鐵路大堂
新幹線乗換改札口 3F|3F · Shinkansen transfer gate|3층 신칸센 환승 개찰구|3 楼新干线换乘检票口|3 樓新幹線轉乘閘口
新幹線コンコース 3F|3F · Shinkansen concourse|3층 신칸센 대합실|3 楼新干线站厅|3 樓新幹線大堂
エレベーターで 4F へ|Take the elevator up to 4F|엘리베이터로 4층까지 올라가기|乘电梯上至 4 楼|乘升降機往 4 樓
新幹線 20番線 4F|4F · Shinkansen platform 20|4층 신칸센 20번 승강장|4 楼新干线 20 号站台|4 樓新幹線 20 號月台
新幹線中央口を出て右へ|Exit the Shinkansen Central gate and turn right|신칸센 중앙 개찰구를 나와 오른쪽으로|出新干线中央检票口后右转|出新幹線中央閘口後右轉
南北自由通路 エスカレーターで上へ|Take the North–South passage escalator up|남북 자유 통로 에스컬레이터로 올라가기|乘南北自由通道扶梯上楼|乘南北自由通道扶手電梯上樓
第1ターミナル 連絡橋|Terminal 1 · Connecting bridge|제1터미널 연결 다리|1 号航站楼连接桥|1 號航廈連接橋
関西空港駅|Kansai Airport Station|간사이공항역|关西机场站|關西機場站
青色のJR改札口|Blue JR ticket gate|파란색 JR 개찰구|蓝色 JR 检票口|藍色 JR 閘口
JRホーム|JR platform|JR 승강장|JR 站台|JR 月台
第3ターミナル 到着ロビー 2F|Terminal 3 · Arrivals, 2F|제3터미널 2층 도착 로비|3 号航站楼 2 楼到达大厅|3 號航廈 2 樓抵達大堂
京急線|Keikyu Line|게이큐선|京急线|京急線
都心・横浜方面改札口 2F|2F · Gate for central Tokyo and Yokohama|2층 도쿄 도심·요코하마 방면 개찰구|2 楼往东京市区、横滨检票口|2 樓往東京市區、橫濱閘口
改札を出て右奥へ|Exit the gate and head to the far right|개찰구에서 나와 오른쪽 안쪽으로|出闸后往右前方走|出閘後往右前方走
左のエスカレーターで 4F へ|Take the left escalator up to 4F|왼쪽 에스컬레이터로 4층까지 올라가기|乘左侧扶梯上至 4 楼|乘左側扶手電梯上至 4 樓
右のエスカレーターで 4F へ|Take the right escalator up to 4F|오른쪽 에스컬레이터로 4층까지 올라가기|乘右侧扶梯上至 4 楼|乘右側扶手電梯上至 4 樓
案内表示に沿って直進|Follow the signs straight ahead|안내 표지를 따라 직진|按指示牌直行|按指示牌直行
T1 南ウイング 国際線出発ロビー|T1 South Wing · International departures|T1 남쪽 윙 국제선 출발 로비|T1 南翼国际出发大厅|T1 南翼國際出發大堂
T1 北ウイング 国際線出発ロビー|T1 North Wing · International departures|T1 북쪽 윙 국제선 출발 로비|T1 北翼国际出发大厅|T1 北翼國際出發大堂
改札を出て左へ|Turn left after the gate|개찰구에서 나와 왼쪽으로|出闸后左转|出閘後左轉
右側の T1 国内線出発ロビー|T1 domestic departures on the right|오른쪽 T1 국내선 출발 로비|右侧 T1 国内出发大厅|右側 T1 國內出發大堂
改札を出て T2 方面へ|Exit the gate and head toward T2|개찰구에서 나와 T2 방면으로|出闸后往 T2 方向走|出閘後往 T2 方向走
自動ドア手前 右のエスカレーターで 3F へ|Before the automatic doors, take the right escalator up to 3F|자동문 앞 오른쪽 에스컬레이터로 3층까지 올라가기|在自动门前乘右侧扶梯上至 3 楼|在自動門前乘右側扶手電梯上至 3 樓
T2 国際線チェックインカウンター|T2 · International check-in|T2 국제선 체크인 카운터|T2 国际值机柜台|T2 國際航班報到櫃檯
自動ドア手前 左のエスカレーターで 1F へ|Before the automatic doors, take the left escalator up to 1F|자동문 앞 왼쪽 에스컬레이터로 1층까지 올라가기|在自动门前乘左侧扶梯上至 1 楼|在自動門前乘左側扶手電梯上至 1 樓
青い通路を直進|Go straight along the blue walkway|파란색 통로를 따라 직진|沿蓝色通道直行|沿藍色通道直行
連絡通路を進む|Follow the connecting passage|연결 통로로 이동|沿连接通道前行|沿連接通道前行
T3 出発ロビー|T3 · Departures|T3 출발 로비|T3 出发大厅|T3 出發大堂`.split('\n')) jp(...row.split('|'))
for (const n of [1,2]) jp('エスカレーターで '+n+'F へ','Take the escalator up to '+n+'F','에스컬레이터로 '+n+'층까지 올라가기','乘扶梯上至 '+n+' 楼','乘扶手電梯上至 '+n+' 樓')

// M16 transfer guidance stops at wayfinding signs outside the Metro gates.
jp('2番線ホーム', 'Platform 2', '2번 승강장', '2 号站台', '2 號月台')
jp('E階段手前で2番線ホーム側へ', 'Before stairs E, cross to the platform 2 side', 'E 계단 앞에서 2번 승강장 쪽으로 이동', '在 E 楼梯前转至 2 号站台一侧', '在 E 樓梯前轉往 2 號月台一側')
jp('南改札口へのエレベーター', 'Elevator to the South gate', '남쪽 개찰구로 가는 엘리베이터', '前往南检票口的电梯', '往南閘口的升降機')
jp('1号出口・阪急三番街方面', 'Toward exit 1 and Hankyu Sanbangai', '1번 출구·한큐 삼번가 방면', '往 1 号出口及阪急三番街', '往 1 號出口及阪急三番街')
for (const n of ['3A','13','17']) jp(n+'号出口方面', 'Toward exit '+n, n+'번 출구 방면', '往 '+n+' 号出口', '往 '+n+' 號出口')
jp('JR大阪駅方面', 'Toward JR Osaka Station', 'JR 오사카역 방면', '往 JR 大阪站', '往 JR 大阪站')
jp('阪神大阪梅田駅方面', 'Toward Hanshin Osaka-Umeda Station', '한신 오사카우메다역 방면', '往阪神大阪梅田站', '往阪神大阪梅田站')
jp('谷町線 東梅田駅 T20 方面', 'Toward Higashi-Umeda T20 · Tanimachi Line', '다니마치선 히가시우메다역 T20 방면', '往谷町线东梅田站 T20', '往谷町線東梅田站 T20')
jp('四つ橋線 西梅田駅 Y11 方面', 'Toward Nishi-Umeda Y11 · Yotsubashi Line', '요츠바시선 니시우메다역 Y11 방면', '往四桥线西梅田站 Y11', '往四橋線西梅田站 Y11')

// Hankyu Kanko Bus terminal and JR Shibuya station
jp('阪急三番街バスターミナルの案内表示','Follow signs for Hankyu Sanbangai Bus Terminal','한큐 삼번가 버스터미널 표지 따라가기','沿阪急三番街巴士总站指示前行','沿阪急三番街巴士總站指示前行')
jp('1F 紀伊國屋書店の北側','1F · North of Kinokuniya bookstore','1층 기노쿠니야 서점 북쪽','1 楼纪伊国屋书店北侧','1 樓紀伊國屋書店北側')
jp('阪急高速バス大阪梅田ターミナル（阪急三番街）','Hankyu Expressway Bus Terminal · Osaka-Umeda, Hankyu Sanbangai','한큐 고속버스 오사카우메다 터미널 · 한큐 삼번가','阪急高速巴士大阪梅田总站（阪急三番街）','阪急高速巴士大阪梅田總站（阪急三番街）')
jp('阪急百貨店側へ横断歩道を渡る','Use the crosswalk toward Hankyu Department Store','한큐 백화점 쪽으로 횡단보도 건너기','过人行横道前往阪急百货一侧','經斑馬線往阪急百貨一側')
jp('渡ってすぐ左へ（北）','Turn left immediately after crossing · North','건너자마자 왼쪽으로 · 북쪽','过马路后立即向左转（北）','過馬路後立即向左轉（北）')
jp('ガード下を直進','Go straight under the railway bridge','철도 고가 아래로 직진','从铁路桥下直行','從鐵路橋下直行')
jp('スクランブル交差点の通りを右へ（東）','Turn right onto the street with the diagonal crossing · East','대각선 횡단보도가 있는 길로 우회전 · 동쪽','右转进入有对角人行横道的街道（东）','右轉進入有對角斑馬線的街道（東）')
jp('阪急電鉄のガード下','Under the Hankyu railway bridge','한큐 전철 고가 아래','阪急铁路桥下','阪急鐵路橋下')
jp('山手線 1・2番線 2F','2F · Yamanote Line, platforms 1 and 2','2층 야마노테선 1·2번 승강장','2 楼山手线 1、2 号站台','2 樓山手線 1、2 號月台')
jp('JR 3・4番線 2F','2F · JR platforms 3 and 4','2층 JR 3·4번 승강장','2 楼 JR 3、4 号站台','2 樓 JR 3、4 號月台')
jp('ハチ公改札 1F','1F · Hachiko gate','1층 하치코 개찰구','1 楼八公检票口','1 樓八公閘口')
jp('中央改札 3F','3F · Central gate','3층 중앙 개찰구','3 楼中央检票口','3 樓中央閘口')
jp('新南改札 3F','3F · New South gate','3층 신남 개찰구','3 楼新南检票口','3 樓新南閘口')
for (const id of 'ABCDEF') {
 const level='BC'.includes(id)?1:3
 jp(id+' エレベーターで '+level+'F へ','Take elevator '+id+' to '+level+'F',id+' 엘리베이터로 '+level+'층까지 이동','乘 '+id+' 电梯往 '+level+' 楼','乘 '+id+' 升降機往 '+level+' 樓')
}

// Kintetsu Kyoto · distances are operator estimates after leaving the gates.
jp('近鉄ホーム前方の改札口を出る','Leave through the gate at the end of the Kintetsu platform','긴테쓰 승강장 앞쪽 개찰구로 나가기','从近铁站台前方的检票口出站','從近鐵月台前方的閘口出站')
jp('正面へ約10 m','Go straight about 10 m','앞으로 약 10 m','向前约 10 米','向前約 10 米')
jp('JR新幹線中央口','JR Shinkansen Central gate','JR 신칸센 중앙 개찰구','JR 新干线中央检票口','JR 新幹線中央閘口')
jp('左へ約30 m','Turn left and walk about 30 m','왼쪽으로 약 30 m','向左走约 30 米','向左走約 30 米')
jp('階段右のエレベーターで1階分上がる','Take the elevator to the right of the stairs up one level','계단 오른쪽 엘리베이터로 한 층 올라가기','乘楼梯右侧电梯上行一层','乘樓梯右側升降機上一層')
jp('約50 m直進','Go straight about 50 m','약 50 m 직진','直行约 50 米','直行約 50 米')
jp('右手のJR在来線西改札口','JR conventional lines · West gate on your right','오른쪽 JR 일반 열차 서쪽 개찰구','右侧 JR 普通铁路西检票口','右側 JR 普通鐵路西閘口')
jp('右へ約30 m','Turn right and walk about 30 m','오른쪽으로 약 30 m','向右走约 30 米','向右走約 30 米')
jp('左側の階段の右脇を約20 m進む','Find the stairs on your left. Take the passage on their right for about 20 m','왼쪽에 계단이 보이면 계단 오른쪽 통로로 약 20 m 이동','看到左侧楼梯后，沿楼梯右边的通道走约 20 米','看到左側樓梯後，沿樓梯右邊的通道走約 20 米')
jp('エレベーターで地上へ','Take the elevator down to street level','엘리베이터로 지상까지 내려가기','乘电梯下到地面','乘升降機下到地面')
jp('約5 m先の左側の横断歩道を渡る','Walk about 5 m and cross at the crosswalk on your left','약 5 m 앞 왼쪽 횡단보도 건너기','向前约 5 米，走左侧人行横道过街','向前約 5 米，經左側斑馬線過馬路')
jp('右へ曲がり約100 m直進','Turn right and go straight about 100 m','오른쪽으로 돌아 약 100 m 직진','右转后直行约 100 米','右轉後直行約 100 米')
jp('エレベーターで地下通路へ','Take the elevator down to the underpass','엘리베이터로 지하 통로까지 내려가기','乘电梯下到地下通道','乘升降機下到地下通道')
jp('通路を約50 m進み左へ','Follow the passage for about 50 m, then turn left','통로를 따라 약 50 m 이동 후 왼쪽으로','沿通道走约 50 米后左转','沿通道走約 50 米後左轉')
jp('地下鉄烏丸線 京都駅改札口','Kyoto Station · Karasuma subway line gate','지하철 가라스마선 교토역 개찰구','地铁乌丸线京都站检票口','地鐵烏丸線京都站閘口')

// Kintetsu transfers in Osaka
for(const row of `近鉄西改札口を出る|Exit through the Kintetsu West gate|긴테쓰 서쪽 개찰구로 나가기|从近铁西检票口出站|從近鐵西閘口出站
右へ約50 m|Turn right and walk about 50 m|오른쪽으로 약 50 m|向右走约 50 米|向右走約 50 米
階段右のエレベーターで下へ|Take the elevator on the right of the stairs down|계단 오른쪽 엘리베이터로 내려가기|乘楼梯右侧的电梯下楼|乘樓梯右側的升降機下樓
右手の御堂筋線西改札口|Midosuji Line West gate on your right|오른쪽 미도스지선 서쪽 개찰구|右侧御堂筋线西检票口|右側御堂筋線西閘口
右斜め前へ|Bear right|오른쪽 대각선 방향으로|往右前方走|往右前方走
商業施設内を約50 m直進|Go straight through the shopping area for about 50 m|상가 안에서 약 50 m 직진|在商场内直行约 50 米|在商場內直行約 50 米
谷町線入口を右へ|Turn right at the Tanimachi Line entrance|다니마치선 입구에서 우회전|在谷町线入口右转|在谷町線入口右轉
エレベーターで下へ|Take the elevator down|엘리베이터로 내려가기|乘电梯下楼|乘升降機下樓
直進して谷町線改札口へ|Continue straight to the Tanimachi Line gate|다니마치선 개찰구까지 직진|直行到谷町线检票口|直行至谷町線閘口
階段左のエレベーターで1階分上がる|Take the elevator left of the stairs up one level|계단 왼쪽 엘리베이터로 한 층 올라가기|乘楼梯左侧电梯上一层|乘樓梯左側升降機上一層
右手のJR中央改札口|JR Central gate on your right|오른쪽 JR 중앙 개찰구|右侧 JR 中央检票口|右側 JR 中央閘口
左折して通路を直進|Turn left and go straight along the passage|왼쪽으로 돌아 통로를 따라 직진|左转后沿通道直行|左轉後沿通道直行
突き当たりを右へ|Turn right at the end|통로 끝에서 우회전|走到尽头右转|走到盡頭右轉
すぐ右のエレベーターで1階分上がる|Take the elevator immediately on your right up one level|바로 오른쪽 엘리베이터로 한 층 올라가기|乘紧靠右侧的电梯上一层|乘緊靠右側的升降機上一層
約20 m先の阪堺電車 天王寺駅前駅改札口|Hankai tram · Tennoji-ekimae gate about 20 m ahead|약 20 m 앞 한카이 전차 덴노지에키마에역 개찰구|前方约 20 米，阪堺电车天王寺站前站检票口|前方約 20 米，阪堺電車天王寺站前站閘口
奈良方面 1・2番のりば|Platforms 1 and 2 toward Nara|나라 방면 1·2번 승강장|往奈良 1、2 号站台|往奈良 1、2 號月台
大阪上本町・大阪難波方面 3・4番のりば|Platforms 3 and 4 toward Osaka-Uehommachi and Osaka-Namba|오사카우에혼마치·오사카난바 방면 3·4번 승강장|往大阪上本町、大阪难波 3、4 号站台|往大阪上本町、大阪難波 3、4 號月台
後方のエレベーターで西改札口へ下りる|Take the elevator at the rear down to the West gate|열차 뒤쪽 엘리베이터로 서쪽 개찰구까지 내려가기|乘车尾方向的电梯下至西检票口|乘車尾方向的升降機下至西閘口
前方のエレベーターで西改札口へ下りる|Take the elevator at the front down to the West gate|열차 앞쪽 엘리베이터로 서쪽 개찰구까지 내려가기|乘车头方向的电梯下至西检票口|乘車頭方向的升降機下至西閘口
右手の西改札口を出る|Exit through the West gate on your right|오른쪽 서쪽 개찰구로 나가기|从右侧西检票口出站|從右側西閘口出站
左へ約2 m|Turn left and walk about 2 m|왼쪽으로 약 2 m|向左走约 2 米|向左走約 2 米
右側の通路を約50 m直進|Take the passage on the right for about 50 m|오른쪽 통로로 약 50 m 직진|沿右侧通道直行约 50 米|沿右側通道直行約 50 米
右側のJR鶴橋駅入口へ|Use the JR Tsuruhashi entrance on your right|오른쪽 JR 쓰루하시역 입구로 이동|前往右侧 JR 鹤桥站入口|前往右側 JR 鶴橋站入口
JR大阪環状線改札口|JR Osaka Loop Line gate|JR 오사카 순환선 개찰구|JR 大阪环状线检票口|JR 大阪環狀線閘口
この千日前線入口は通過（EVなし）|Go past this Sennichimae Line entrance. There is no elevator here.|이 센니치마에선 입구에는 엘리베이터가 없어요. 이 입구를 지나가세요.|此千日前线入口没有电梯，请经过这个入口。|此千日前線入口沒有升降機，請經過這個入口。
JR鶴橋駅コンコースを通り抜ける|Walk through the JR Tsuruhashi concourse|JR 쓰루하시역 대합실 통과|穿过 JR 鹤桥站站厅|穿過 JR 鶴橋站大堂
駅を出て左へ|Turn left outside the station|역에서 나와 왼쪽으로|出站后左转|出站後左轉
交差点を渡る|Cross the intersection|교차로 건너기|穿过路口|穿過路口
千日前線 鶴橋駅改札口|Sennichimae Line · Tsuruhashi gate|센니치마에선 쓰루하시역 개찰구|千日前线鹤桥站检票口|千日前線鶴橋站閘口`.split('\n')) jp(...row.split('|'))

// Operator names listed by Tokyo Metro
jp('都営地下鉄','Toei Subway','도에이 지하철','都营地铁','都營地鐵')
jp('JR東日本','JR East','JR 동일본','JR 东日本','JR 東日本')
jp('JR東海','JR Central','JR 도카이','JR 东海','JR 東海')
jp('京王電鉄','Keio','게이오 전철','京王电铁','京王電鐵')
jp('小田急電鉄','Odakyu','오다큐 전철','小田急电铁','小田急電鐵')
jp('東急電鉄','Tokyu','도큐 전철','东急电铁','東急電鐵')
jp('東武鉄道','Tobu Railway','도부 철도','东武铁道','東武鐵道')
jp('西武鉄道','Seibu Railway','세이부 철도','西武铁道','西武鐵道')
jp('京成電鉄','Keisei','게이세이 전철','京成电铁','京成電鐵')
jp('つくばエクスプレス','Tsukuba Express','쓰쿠바 익스프레스','筑波快线','筑波快線')
jp('ゆりかもめ','Yurikamome','유리카모메','百合海鸥线','百合海鷗線')

// M17 · moving between the Tokyo Metro and JR paid areas
jp('エレベーターで B1F へ','Take the elevator up to B1F','엘리베이터로 지하 1층까지 올라가기','乘电梯上至 B1F','乘升降機上至 B1F')
jp('東京メトロ中央改札を出る','Exit through the Tokyo Metro Central gate','도쿄메트로 중앙 개찰구로 나가기','从东京地铁中央检票口出站','從東京地下鐵中央閘口出站')
jp('JR線の案内に従う','Follow signs for JR lines','JR 노선 표지 따라가기','沿 JR 线指示前行','沿 JR 線指示前行')
jp('JR丸の内地下中央口','JR Marunouchi Underground Central gate','JR 마루노우치 지하 중앙 개찰구','JR 丸之内地下中央检票口','JR 丸之內地下中央閘口')
jp('JR乗車券を確認して入場','Check your JR ticket before entering','JR 승차권을 확인한 뒤 입장','确认 JR 车票后进站','確認 JR 車票後入閘')
jp('中央地下通路・スクエア ゼロ','Central underground passage · Square Zero','중앙 지하 통로 · 스퀘어 제로','中央地下通道 · Square Zero','中央地下通道 · Square Zero')
jp('3番線 京浜東北線 上野・大宮方面','Platform 3 · Keihin-Tohoku Line toward Ueno and Omiya','3번 승강장 · 게이힌토호쿠선 우에노·오미야 방면','3 号站台 · 京滨东北线往上野、大宫','3 號月台 · 京濱東北線往上野、大宮')
jp('4番線 山手線 上野・池袋方面','Platform 4 · Yamanote Line toward Ueno and Ikebukuro','4번 승강장 · 야마노테선 우에노·이케부쿠로 방면','4 号站台 · 山手线往上野、池袋','4 號月台 · 山手線往上野、池袋')
jp('5番線 山手線 品川・渋谷方面','Platform 5 · Yamanote Line toward Shinagawa and Shibuya','5번 승강장 · 야마노테선 시나가와·시부야 방면','5 号站台 · 山手线往品川、涩谷','5 號月台 · 山手線往品川、澀谷')
jp('6番線 京浜東北線 蒲田・関内方面','Platform 6 · Keihin-Tohoku Line toward Kamata and Kannai','6번 승강장 · 게이힌토호쿠선 가마타·간나이 방면','6 号站台 · 京滨东北线往蒲田、关内','6 號月台 · 京濱東北線往蒲田、關內')
for(const id of ['C','E'])jp(id+' エレベーターで 2F へ','Take elevator '+id+' up to 2F',id+' 엘리베이터로 2층까지 올라가기','乘 '+id+' 电梯上至 2 楼','乘 '+id+' 升降機上至 2 樓')
jp('新幹線改札前へのエレベーターで 1F へ','Take the elevator for the Shinkansen gates up to 1F','신칸센 개찰구 앞행 엘리베이터로 1층까지 올라가기','乘开往新干线检票口的电梯上至 1 楼','乘往新幹線閘口的升降機上至 1 樓')
jp('東海道・山陽新幹線 中央のりかえ口','Tokaido and Sanyo Shinkansen · Central transfer gate','도카이도·산요 신칸센 중앙 환승 개찰구','东海道、山阳新干线中央换乘口','東海道、山陽新幹線中央轉乘口')
jp('東北・山形・秋田・北海道・上越・北陸新幹線 北のりかえ口','North transfer gate · Tohoku, Yamagata, Akita, Hokkaido, Joetsu and Hokuriku Shinkansen','도호쿠·야마가타·아키타·홋카이도·조에쓰·호쿠리쿠 신칸센 북쪽 환승 개찰구','东北、山形、秋田、北海道、上越、北陆新干线北换乘口','東北、山形、秋田、北海道、上越、北陸新幹線北轉乘口')

// Keep original signs alongside translations in the step view.
for(const row of `
Airport Express 2 · To city 往市區|공항철도 2번 · 도심 방면|機場快線 2番 · 市内方面|机场快线 2号 · 往市区|機場快綫 2號 · 往市區
Airport Express 4 · To city 往市區|공항철도 4번 · 도심 방면|機場快線 4番 · 市内方面|机场快线 4号 · 往市区|機場快綫 4號 · 往市區
Disneyland Resort Line 3 · Disneyland Resort 迪士尼|디즈니랜드선 3번 · 디즈니랜드 방면|ディズニーランド線 3番 · ディズニーランド方面|迪士尼线 3号 · 往迪士尼|迪士尼綫 3號 · 往迪士尼
East Tsim Sha Tsui · Unpaid area|이스트침사추이 · 개찰구 밖|尖東 · 改札外|尖东 · 非付费区|尖東 · 非付費區
East Tsim Sha Tsui 尖東 · Tuen Ma Line|이스트침사추이 · 튄마선|尖東 · 屯馬線|尖东 · 屯马线|尖東 · 屯馬綫
G · In-town Check-in|G층 · 도심 체크인|G階 · インタウンチェックイン|G层 · 市区预办登机|G層 · 市區預辦登機
L2 · Airport Express 1 · Airport / AsiaWorld-Expo|L2 · 공항철도 1번 · 공항·아시아월드엑스포 방면|L2 · 機場快線 1番 · 空港・博覧館方面|L2 · 机场快线 1号 · 往机场及博览馆|L2 · 機場快綫 1號 · 往機場及博覽館
L2 · Tsuen Wan Line 4 · Central 中環|L2 · 췬완선 4번 · 센트럴 방면|L2 · 荃湾線 4番 · 中環方面|L2 · 荃湾线 4号 · 往中环|L2 · 荃灣綫 4號 · 往中環
L3 · Island Line 2 · Kennedy Town 堅尼地城|L3 · 아일랜드선 2번 · 케네디타운 방면|L3 · 港島線 2番 · 堅尼地城方面|L3 · 港岛线 2号 · 往坚尼地城|L3 · 港島綫 2號 · 往堅尼地城
L3 · Tsuen Wan Line 1 · Tsuen Wan 荃灣|L3 · 췬완선 1번 · 췬완 방면|L3 · 荃湾線 1番 · 荃湾方面|L3 · 荃湾线 1号 · 往荃湾|L3 · 荃灣綫 1號 · 往荃灣
L3 · Tung Chung Line Concourse|L3 · 퉁충선 대합실|L3 · 東涌線コンコース|L3 · 东涌线大堂|L3 · 東涌綫大堂
L4 · Tung Chung Line 東涌綫|L4 · 퉁충선|L4 · 東涌線|L4 · 东涌线|L4 · 東涌綫
To Central Station 往中環站|센트럴역 방면|中環駅方面|往中环站|往中環站
Tsim Sha Tsui · Unpaid area|침사추이 · 개찰구 밖|尖沙咀 · 改札外|尖沙咀 · 非付费区|尖沙咀 · 非付費區
Tsim Sha Tsui 尖沙咀 · Tsuen Wan Line|침사추이 · 췬완선|尖沙咀 · 荃湾線|尖沙咀 · 荃湾线|尖沙咀 · 荃灣綫
Tung Chung Line 1 · Tung Chung 東涌|퉁충선 1번 · 퉁충 방면|東涌線 1番 · 東涌方面|东涌线 1号 · 往东涌|東涌綫 1號 · 往東涌
`.trim().split('\n')){
 const fields=row.split('|')
 signs.set(fields[0],fields)
}
for(const s of ['B4','D4','1','B','C / D','E'])signs.set('Exit '+s,['Exit '+s,s+' 출구',s+' 出口',s+' 出口',s+' 出口'])
for(const i of [1,2])signs.set('Terminal '+i+' · L5',['Terminal '+i+' · L5',i+'터미널 · L5','第'+i+'ターミナル · L5',i+'号客运大楼 · L5',i+'號客運大樓 · L5'])

for(const row of `後方のエレベーターで西改札口へ上がる|Take the rear lift up to West Gate|승강장 뒤쪽 승강기로 서쪽 개찰구 층까지 올라가세요|乘后方电梯上楼至西检票口|搭後方升降機上樓至西閘口
阪神なんば線方面 3番のりば|Platform 3 toward Hanshin Namba Line|한신 난바선 방면 3번 승강장|阪神难波线方向 3号站台|阪神難波線方向 3號月台
前方のエレベーターで西改札口へ上がる|Take the front lift up to West Gate|승강장 앞쪽 승강기로 서쪽 개찰구 층까지 올라가세요|乘前方电梯上楼至西检票口|搭前方升降機上樓至西閘口
西改札口を出て約10 m直進|Leave West Gate and continue straight about 10 m|서쪽 개찰구를 나와 약 10 m 직진하세요|出西检票口直行约10米|出西閘口直行約10米
右手の大阪メトロなんば駅改札口|Osaka Metro Namba gates on your right|오른쪽 오사카메트로 난바역 개찰구|右侧大阪地铁难波站检票口|右側大阪地鐵難波站閘口
エスカレーター右のエレベーターで1階分上がる|Go up one level in the lift right of the escalator|에스컬레이터 오른쪽 승강기로 한 층 올라가세요|乘扶梯右侧电梯上一层|搭扶手梯右側升降機上一層
正面のなんばウォークを突き当たりまで直進|Walk straight through Namba Walk to the end|정면 난바워크를 따라 끝까지 직진하세요|沿前方难波地下街直行到底|沿前方難波地下街直行到底
右斜め前の通路を直進|Continue along the passage ahead on the right|오른쪽 앞 대각선 통로로 직진하세요|沿右前方通道直行|沿右前方通道直行
北西・北東改札口を通過し頭上の案内板で右折|Pass Northwest and Northeast gates. Turn right at the overhead sign|북서·북동 개찰구를 지나 머리 위 표지판에서 오른쪽으로 도세요|经过西北、东北检票口，在上方指示牌处右转|經過西北、東北閘口，在上方指示牌處右轉
右側の南北・南南改札を通り過ぎ直進|Walk past both gates on the right marked 南北 and 南南|오른쪽 南北·南南 개찰구를 지나 직진하세요|直行经过右侧南北、南南检票口|直行經過右側南北、南南閘口
左斜め前のスロープを上がる|Go up the ramp ahead on the left|왼쪽 앞 경사로로 올라가세요|沿左前方坡道上行|沿左前方斜路上行
正面の階段右のエレベーターで1階分上がる|Go up one level in the lift right of the stairs ahead|정면 계단 오른쪽 승강기로 한 층 올라가세요|乘前方楼梯右侧电梯上一层|搭前方樓梯右側升降機上一層
南海コンコースでエスカレーター右のエレベーターで3階へ上がる|In Nankai concourse take the lift right of the escalator up to 3F|난카이 대합실 에스컬레이터 오른쪽 승강기로 3층까지 올라가세요|在南海大厅乘扶梯右侧电梯上3楼|在南海大堂搭扶手梯右側升降機上3樓
南海なんば駅 3F 改札口|Nankai Namba gates · 3F|난카이 난바역 3층 개찰구|南海难波站3楼检票口|南海難波站3樓閘口
降りたら背後に回り右側の通路を約5 m進む|After exiting, double back and take the passage on the right for about 5 m|내린 뒤 승강기 뒤로 돌아 오른쪽 통로를 약 5 m 가세요|出电梯后绕到后面沿右侧通道走约5米|出升降機後繞到後方沿右側通道走約5米
地下鉄きっぷうりば右の通路を約50 m直進|Continue about 50 m to the right of the metro ticket office|지하철 매표소 오른쪽 통로로 약 50 m 직진하세요|沿地铁售票处右侧通道直行约50米|沿地鐵售票處右側通道直行約50米
動く歩道を抜ける|Continue past the moving walkway|무빙워크 구간을 지나세요|通过自动步道区|經過自動行人道區
通路奥のエレベーターで B1F へ上がる|Take the lift at the far end up to B1|통로 끝 승강기로 지하 1층까지 올라가세요|乘通道尽头电梯上至地下1层|搭通道盡頭升降機上至地下1樓
左斜め前方へ約20 m進む|Continue about 20 m diagonally left|왼쪽 앞 대각선으로 약 20 m 가세요|向左前方走约20米|向左前方走約20米
JR難波駅改札口|JR Namba gates|JR 난바역 개찰구|JR难波站检票口|JR難波站閘口`.split('\n')){
 const [ja,en,ko,cn,tw]=row.split('|')
 signs.set(ja,[en,ko,ja,cn,tw])
}

jp('メトロプロムナード 東改札付近','Metro Promenade near East Gate','동쪽 개찰구 인근 메트로 프롬나드','东检票口附近的地下步道','東閘口附近的地下步道')
jp('中北西改札口','Central northwest gate','중앙 북서 개찰구','中央西北检票口','中央西北閘口')
jp('中改札口','Central gate','중앙 개찰구','中央检票口','中央閘口')
jp('南北改札口','South area · north gate','남쪽 구역 북측 개찰구','南区北检票口','南區北閘口')
jp('南南改札口','South area · south gate','남쪽 구역 남측 개찰구','南区南检票口','南區南閘口')
jp('北西改札口','Northwest gate','북서 개찰구','西北检票口','西北閘口')
jp('22号出入口','Exit 22','22번 출구','22号出口','22號出口')
jp('なんばウォーク','Namba Walk','난바워크','难波地下街','難波地下街')
jp('千日前線1･2番線ホーム','Sennichimae Line · platforms 1 and 2','센니치마에선 1·2번 승강장','千日前线 1、2 号站台','千日前線 1、2 號月台')
for(const [raw,en,ko,sc,tc] of [
 ['阪神百貨店横','By Hanshin Department Store','한신백화점 옆','阪神百货旁','阪神百貨旁'],
 ['阪急百貨店横','By Hankyu Department Store','한큐백화점 옆','阪急百货旁','阪急百貨旁'],
 ['近鉄難波ビル','Kintetsu Namba Building','긴테쓰 난바 빌딩','近铁难波大厦','近鐵難波大廈'],
 ['1号出入口','Exit 1','1번 출구','1号出口','1號出口'],
 ['24号出入口御堂筋グランドビル','Exit 24 · Midosuji Grand Building','24번 출구 미도스지 그랜드 빌딩','24号出口 御堂筋Grand大厦','24號出口 御堂筋Grand大廈'],
 ['10号出入口難波御堂筋センタービル','Exit 10 · Namba Midosuji Center Building','10번 출구 난바 미도스지 센터 빌딩','10号出口 难波御堂筋中心大厦','10號出口 難波御堂筋中心大廈'],
 ['13号出入口難波御堂筋ビル','Exit 13 · Namba Midosuji Building','13번 출구 난바 미도스지 빌딩','13号出口 难波御堂筋大厦','13號出口 難波御堂筋大廈'],
])jp(raw+'エレベーター',en+' · elevator',ko+' 엘리베이터',sc+' 电梯',tc+' 升降機')
jp('エレベーターで B3F へ','Take the lift to B3','엘리베이터로 지하 3층 이동','乘电梯到地下3层','乘升降機往地庫3樓')
jp('副都心線 ホーム（渋谷寄り）','Fukutoshin Line · Shibuya end','후쿠토신선 승강장 시부야 쪽','副都心线站台涩谷侧','副都心線月台澀谷側')
jp('副都心線 ホーム（中央）','Fukutoshin Line · platform centre','후쿠토신선 승강장 중앙','副都心线站台中央','副都心線月台中央')
jp('中二階','Mezzanine','중간층','夹层','夾層')
jp('西通路東改札','West passage · east gate','서쪽 통로 동쪽 개찰구','西通道东检票口','西通道東閘口')
for(const code of ['C9','C1b'])jp(code+'番出入口','Exit '+code,code+'번 출구',code+'号出口',code+'號出口')
jp('エレベーターで 1F JR総合案内所付近へ','Lift to 1F near JR information','엘리베이터로 1층 JR 종합안내소 부근까지 이동','乘电梯到1楼JR综合服务台附近','乘升降機往1樓JR綜合服務台附近')
jp('七隈線連絡通路 B4F','B4 · Nanakuma Line transfer passage','지하 4층 나나쿠마선 연결통로','地下4层 七隈线换乘通道','地庫4樓 七隈線轉乘通道')
jp('動く歩道 B4F','B4 · Moving walkway landmark','지하 4층 무빙워크 표지 확인','地下4层 留意自动步道','地庫4樓 留意自動行人道')
jp('七隈線改札口付近 B4F','B4 · Near Nanakuma gate · stay inside','지하 4층 나나쿠마선 개찰구 부근 · 나가지 마세요','地下4层 七隈线检票口附近，不出站','地庫4樓 七隈線閘口附近，請勿出閘')
jp('七隈線 ホーム B5F','B5 · Nanakuma Line platform','지하 5층 나나쿠마선 승강장','地下5层 七隈线站台','地庫5樓 七隈線月台')

for(const letter of 'ABCDEFN')jp(letter+' エレベーター','Lift '+letter,letter+' 승강기',letter+' 电梯',letter+' 升降機')
jp('階段右のエレベーター','Lift to the right of the stairs','계단 오른쪽 승강기','楼梯右侧电梯','樓梯右側升降機')
jp('後方のエレベーター','Lift at the rear','뒤쪽 승강기','后方电梯','後方升降機')
jp('前方のエレベーター','Lift at the front','앞쪽 승강기','前方电梯','前方升降機')
const mtrWords=[
 ['月台','Platform','승강장','ホーム','站台'],['大堂','Concourse','대합실','コンコース','站厅'],
 ['客務中心','Customer service','고객센터','案内所','客服中心'],['列車圖示','Train icon on map','도면의 열차 기호','図面の列車記号','图中列车标志'],
 ['洗手間','Toilets','화장실','トイレ','洗手间'],['出口','Exit','출구','出口','出口'],
 ['升降機','Lift','승강기','エレベーター','电梯']]
function mtrSign(raw,lang){
 if(!/^(?:L\d+ · )?月台 |^大堂$|^L\d+$|升降機$/.test(raw)||lang===4)return raw
 return mtrWords.reduce((s,words)=>s.replace(words[0],words[1+lang]),raw)
}
