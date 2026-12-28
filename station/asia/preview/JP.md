# 일본 자료 대조 기록

2026-12-28 실행 환경에서 운영사 공지, 역별 접근성 안내와 역사도를 확인했다. jp.json 각 행의 source_url은 원문이다. 지도나 그림 파일은 포함하지 않는다. JR West effective_date는 도면에 표기된 기준일이다. 영문·한국어 검색 별칭은 앱 편집 정보다. 역 코드와 대표 노선은 일부만 수록했다.

33개 운영사별 항목, 영문 역명 기준 29곳이다. 30개 운영사 항목에서 기존 steps 11건과 추가 routes 45건을 확인했다. 각 배열은 한 방향의 표지·시설 또는 이동 요약이며 시나리오마다 출발 조건이 다르다. 각 항목은 순번으로 구별한다. 같은 이름의 승강기를 합치면 안 된다. official은 기재된 사실의 출처를 가리킨다. 운행 여부, 공사, 보행 거리, 현장 시야, 무단차 이동 전 구간은 검증하지 않았다.

## 신주쿠와 도쿄

- [신주쿠 M08](https://www.tokyometro.jp/station/shinjuku/accessibility/index.html) 마루노우치선 이케부쿠로 쪽 승강장 끝과 동쪽 개찰구 안쪽의 승강기, 개찰구 바깥 B12a 승강기를 연결했다. 이케부쿠로 쪽은 승강장 내 위치다. A6와 B11은 06–23시 제한이 있어 기본 경로에서 제외했다. A12는 서쪽 개찰구 쪽이다.
- [JR 신주쿠](https://www.jreast.co.jp/estation/station/info.aspx?StationCd=866)의 東改札은 도쿄메트로 동명 개찰구와 분리한다. 東南改札, 中央東改札 등도 각각 별도다. 사업자 간 환승 동선과 별도 운임은 미확인이다.
- 시부야는 한조몬선 오시아게 쪽에서 B4F 연결 통로, B3F 히카리에 1 개찰구를 거쳐 15번 출입구로 간다. 긴자선에는 적용하지 않는다. 도쿄 M17의 M10은 오아조 안 출입구 이름이며 05시 10분부터 막차까지다.

## 오사카와 우메다

[JR 오사카 도면](https://www.westjr.co.jp/global/en/timetable/pdf/station_osaka.pdf)의 우메키타 지하 개찰구와 서쪽 개찰구 사이 개찰 내 통로는 해당 두 지점 간 이동 전용이다. 우메다 공용 지하상가로 연결하지 않는다. 한큐, 한신 오사카우메다와 기타신치, 지하철은 별도 역사다.

[우메다 M16](https://subway.osakametro.co.jp/station_guide/M/m16/index.php) 1번 승강장 2번 경로를 골랐다. 북쪽 개찰구와 요도바시 건물 승강기를 경유한다. 히가시우메다 T20 남쪽 개찰구와 니시우메다 Y11 남쪽 개찰구는 다른 노드다. 나머지 Osaka Metro 항목은 해당 노선 공식 무장애 출입 경로 첫 번째 순서를 대조했다. 난바 M20 15-B는 난바 HIPS를 지나며 JR난바 경로로 쓰지 않는다.

### M16에서 사업자별 환승 방향 선택

[우메다 M16 역 구내도](https://subway.osakametro.co.jp/station_guide/station/M16_%E6%A2%85%E7%94%B0_%E6%A7%8B%E5%86%85%E5%9B%B3_1.pdf)와 역 정보의 승강장별 경로를 대조했다. 1·2번 승강장별로 다섯 방향, 총 10개 항목을 추가했다. 검색 결과에서 우메다 M16을 열고 환승을 선택하면 승강장과 목적지를 함께 선택할 수 있다. 한큐 삼번가 상가 방문은 출구 메뉴에 유지한다.

| 환승 대상 | M16 개찰구 | 대조할 표지 |
| --- | --- | --- |
| [한큐 오사카우메다](https://www.hankyu.co.jp/station/umeda.html) | 북쪽 | 1번 출구·한큐 삼번가, 阪急電車 방면 |
| [JR 오사카](https://www.westjr.co.jp/global/en/timetable/pdf/station_osaka.pdf) | 북쪽 | 3A 출구, JR線 방면 |
| [한신 오사카우메다](https://www.hanshin.co.jp/uploads/guidemap/umeda.pdf) | 남쪽 | 阪神梅田駅 방면 |
| [히가시우메다 T20](https://subway.osakametro.co.jp/station_guide/T/t20/index.php) | 남쪽 | 13번 출구·지하철 히가시우메다 방면 |
| [니시우메다 Y11](https://subway.osakametro.co.jp/station_guide/Y/y11/index.php) | 남쪽 | 17번 출구·지하철 니시우메다 방면 |

북쪽은 승강기와 경사로를 이용한다. 남쪽은 1번 승강장에서 출발할 경우 E 계단 앞에서 2번 승강장 쪽으로 연결되는 지점을 먼저 확인한다. E 계단 자체는 이용하지 않는다.

모든 추가 경로의 범위는 M16 바깥 방향을 판단하는 표지까지다. 출구 번호는 표지 대조용이며 지상으로 올라가라는 지시가 아니다. 환승 대상 역사까지의 전체 보행 경로, 한큐 공사 중 통로, 개찰구별 운임 및 시간 조건, 무단차 연속성은 미검증으로 남긴다. 이 항목은 partial로 표시하고 대상 역사 자료는 destination_source에 별도로 보관한다.

## 추가 동선의 적용 범위

- [JR 신주쿠](https://www.jreast.co.jp/estation/stations/866.html)의 전동스쿠터 안내에서 나리타 익스프레스 5·6번 승강장과 야마노테선 사이의 직접 환승 제약을 확인했다. 사이쿄선·쇼난신주쿠선 승강장을 거쳐 남쪽 대합실 승강기를 이용하는 경유 순서다. [바스타 신주쿠](https://shinjuku-busterminal.co.jp/access/) 경로는 신남 개찰구에서 출발한다. 05시 45분부터 자정까지 이용 가능하며 이외 시간에는 남쪽 출구를 확인한다.
- 도쿄메트로의 역별 접근성 표에서 승강장 쪽과 개찰 안팎 승강기 연결을 대조했다. 표기된 개찰구 방면은 승강장 위치 설명이다. 롯폰기 힐스는 다음 날 00시 20분까지다. 영업 시간을 실시간 판정하지 않는다.
- [교토타워](https://www.kyoto-tower.jp/access/) 지상 경로는 재래선 서쪽 개찰구에서 시작한다. 지하 경로는 교토 포르타 출발이며 타워 지하 입구는 11시부터 23시까지다. 신칸센 중앙 출구 경로는 재래선 서쪽 개찰구와 구별한다.
- [하카타](https://subway.city.fukuoka.lg.jp/eki/stations/hakata.php)의 입체도와 승강기 안내를 함께 확인했다. 지하 3층 공항선 승강장, 지하 2층 중앙 개찰구, 1층 JR 대합실 구간이다. 지하 5층 나나쿠마선에 적용하지 않는다.
- [마이하마](https://www.tokyodisneyresort.jp/tdl/access/railway_bus.html)는 지바현 우라야스시 소재로 도쿄 수도권 검색에 포함한다. 디즈니랜드는 도보 시간 요약, 디즈니씨는 별도 철도 이용 개요다. 출구부터의 세부 방향이나 추가 운임을 확인한 경로에 포함하지 않는다.
- [JR 서일본 노선도](https://www.westjr.co.jp/global/en/timetable/pdf/ubn_en.pdf)에서 유니버설시티역과 유메사키선을 확인했다. [USJ](https://osaka-info.jp/spot/universal-studios-japan/)는 검색 별칭으로만 제공한다. [도톤보리](https://osaka-info.jp/spot/dotonbori/)는 난바역 인근 관광지다. 15-B 출구를 관광지 최단 출구로 선정한 근거는 없다.

## 층별 구조 대조와 경로 범위

2026-12-28에 15개 경로를 추가했다. 추가 경로의 floors는 steps와 인덱스를 맞춘다. 층 변경 동작은 도착층을 쓰며 해당 층의 근거가 부족한 값은 null로 둔다. 표지만 확인한 구간에서 상세 보행 궤적을 보간하지 않는다. 아래는 B등급 모델을 만들기 위한 근거이며 구현 또는 현장 검증을 의미하지 않는다.

| 대상 | 대조한 도면과 기준 | 범위와 주의점 |
| --- | --- | --- |
| [JR 신주쿠](https://www.jreast.co.jp/estation/stations/866.html) | 2026년 8월 1F 및 B1F | 1층 야마노테선 15번 승강장 쪽 N 승강기는 지하 1층 서쪽 개찰구 근처로 내려간다. 동쪽 개찰구도 개찰 안 통로로 이어진다. 동서 자유 통로는 개찰구 밖이다. 중앙 동·서 개찰구와 혼동하지 않는다. 공사로 변동 가능하다. 경로는 출구 쪽 JR 개찰구까지다. |
| [JR 오사카](https://www.westjr.co.jp/global/en/timetable/pdf/station_osaka.pdf) | 2026-01-14 입체도 1F | 미도스지 개찰구에서 북쪽은 한큐 오사카우메다, 남쪽은 미도스지선 방향이다. 각 방향 표지까지만 제공한다. 실제 타사 개찰구까지 보행 구간과 별도 승차권 조건은 미확인이다. |
| [JR 신오사카](https://www.westjr.co.jp/global/en/timetable/pdf/station_shin-osaka.pdf) | 2026-12-15 입체도 3F 및 4F | 3층 재래선 대합실, 전용 환승 개찰구, 신칸센 대합실을 대조했다. 운영사 주석에 명시된 4층 20번 승강장 연결 승강기만 사용한다. 승차권과 전광판을 확인해야 하며 다른 승강장에는 적용하지 않는다. |
| [간사이공항](https://www.westjr.co.jp/global/en/travel/shopping/access/train.html) | [2020-07-31 도면](https://www.westjr.co.jp/global/en/timetable/pdf/station_kansai-airport.pdf)과 JR West 이용 안내 | 1터미널 쪽 연결 다리에서 파란색 JR 개찰구로 향한다. 빨간색 난카이와 구분한다. 과거 도면에서 역사 2층 대합실과 1층 승강장을 확인했으나 최신 층별 구조 대조 전까지 층과 승강장 번호는 안내하지 않는다. |

## 공항 터미널 구분

- [나리타 공항 철도 접근](https://www.narita-airport.jp/ja/access/train/)에 따라 지바현 두 역을 도쿄권으로 분리해 수록했다. [T1](https://www.narita-airport.jp/ja/access/train/railway-route-1/) 국제선은 개찰구 오른쪽 안쪽에서 1층으로 오른다. 4층행 왼쪽 에스컬레이터는 남쪽 윙, 오른쪽은 북쪽 윙이다. 국내선은 개찰구 왼쪽에서 출발한다.
- 공항 제2빌딩역에서 [T2 국제선](https://www.narita-airport.jp/ja/access/train/railway-route-2/)은 자동문 앞 오른쪽으로 3층까지 오른다. [T3 도보](https://www.narita-airport.jp/ja/access/train/railway-route-3/)는 같은 자동문 앞 왼쪽에서 1층으로 오른 뒤 파란 통로를 지나 2층 연결 통로를 이용한다. 공항 내부 안내는 개찰구에서 시작하며 게이세이와 JR의 유료 구역을 연결하지 않는다.
- [하네다 T3](https://tokyo-haneda.com/access/train/index.html)에서 도쿄 도심·요코하마 방면 게이큐 개찰구는 2층 도착 로비에 있다. T1·T2 방면은 게이큐 지하 2층으로 다르다. 방향 식별용이며 승강장까지의 경로는 제공하지 않는다.

## 후속 검증

한큐·한신·난카이·게이오·오다큐의 개찰구 간 이동과 상업시설 운영 시간, 각사 운행 공지의 재이용 조건을 확인한다. 실시간 시설 가동, 정확한 거리, 휠체어 전 구간 연결을 보증하지 않는다.
