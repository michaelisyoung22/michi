# Michi Station 자료와 이용 범위

[역별 수록 현황](coverage.csv) · [사용 방법과 기존 자료 출처](README.md) · [앱](https://michaelisyoung22.github.io/michi/station/asia/)

수도권 655개 역의 스냅샷입니다. 0이나 빈칸은 이 앱에서 대조할 기록이 없다는 의미입니다. 공사, 통제, 개찰구 운영, 폐점, 승강기 고장과 임시 승강장 변경은 현장 안내를 따르세요. 모든 층을 직접 측량한 지도나 비상 대피용 도면으로 사용하면 안 됩니다.

## 환승과 승강장

- 국토교통부 [승강장](https://www.data.go.kr/data/15130553/fileData.do)과 [환승 동선](https://www.data.go.kr/data/15130556/fileData.do), [빠른 환승](https://www.data.go.kr/data/15151816/fileData.do)을 역, 도착 노선과 방면, 갈아탈 노선과 방면으로 맞췄습니다. 101개 역 951건의 환승 기록, 74개 역 433건의 빠른 환승 기록을 수록했습니다. 빠른 환승 위치가 휠체어 이용에 적합한지는 별도 확인이 필요합니다.
- 서울역 1호선 환승은 [국토교통부 전용 환승통로 위치도](https://gits.gg.go.kr/web/newboard/3386.do?idx=196356932&mode=view&pageIndex=1&pageUnit=8&schType=list)와 국토교통부 교통약자 환승 자료를 구분해 반영했습니다. 1호선 전용 통로에서는 B1을 거치지 않습니다. 엘리베이터 우선은 B1 환승대합실 경유입니다. [운행 구간 참고](https://mediahub.seoul.go.kr/archives/2020438)
- [GTX-A 운영사 역 정보](https://www.gtx-a.com/stationIF.do)와 현장 안내도를 대조할 때 역번호와 층을 함께 확인하세요. 운정중앙~서울역, 수서~동탄 구간을 구분합니다. GTX-A의 승강장 층과 중간 이동층은 경로에 따라 달라집니다. 8량, 한쪽 3문 형식은 문 번호 입력용입니다. 특정 문 앞에서 어떤 승강기가 보이는지 모를 때는 현장 번호를 추가로 확인합니다.
- [한국철도공사 승강설비](https://www.data.go.kr/data/15171070/fileData.do)의 관리번호 3,009개, [철도역 화장실](https://www.data.go.kr/data/15165846/fileData.do), [서울교통공사 광고 시설](https://data.seoul.go.kr/dataList/OA-22465/S/1/datasetView.do)을 역 단위로 연결했습니다. 광고 수량으로 개별 광고의 위치나 현재 내용을 알 수는 없습니다.

## 연결시설과 주변 지도

- [서울교통공사 지하철역 연결 건물](https://data.seoul.go.kr/dataList/OA-22533/S/1/datasetView.do)과 개별 운영사 교통 안내를 이용했습니다. 건물명, 표지, 인접 출구 번호, 연결층 등의 자료를 조합했습니다. 서울교통공사 자료 설명의 기준 시점은 2024년 10월입니다. 한 건물에 여러 통로가 있을 수 있습니다. 선택지 250건 중 일부는 실외 이동이나 도착 시 표지를 대조할 지점까지 안내합니다.
- 출구 번호는 해당 출구 방향을 찾는 데 쓰입니다. 지상으로 올라가야 하는 곳과 지하 연결통로를 따르는 곳을 구분하세요. KTX, SRT, 고속버스의 탑승 위치는 발권 정보와 당일 전광판이 기준입니다.
- [passages.js](passages.js)는 © [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright) 자료를 [Geofabrik](https://download.geofabrik.de/asia/south-korea.html)에서 추출해 역 주변으로 자르고 좌표를 변환하고 단순화한 자료입니다. [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)을 적용합니다. 237개 역 주변의 통로, 계단, 승강장 선형 1,565건과 566개 역 주변 이름 후보 4,259건이 있습니다. 여러 층이 겹치며, 상호와 건물 재질은 현장과 다를 수 있습니다. 건물 높이 자료 이용 조건은 README를 참조하세요.

## 열차와 카메라

- [서울교통공사 열차 운행도](https://smss.seoulmetro.co.kr/traininfo/traininfoUserView.do)는 외부 서비스입니다. 앱에 표시되지 않으면 새 창에서 여세요. 서울 열린데이터광장 [열차 위치](https://data.seoul.go.kr/dataList/OA-12601/A/1/datasetView.do) 및 [도착정보](https://data.seoul.go.kr/dataList/OA-12764/A/1/datasetView.do) API의 인증키는 포함하지 않습니다.
- 전광판의 남은 시간은 카메라, 사진 또는 직접 입력으로 맞춥니다. 사용자가 확인한 시각을 기준으로 화면이 재생됩니다. 지연되거나 열차가 바뀌면 다시 입력해야 합니다. 2025년 9월 시간표 예시는 선택한 방면에만 적용되며 기본으로 꺼져 있습니다.
- 숫자 인식은 기기에서 실행합니다. 판독값을 현장과 대조한 뒤 적용하세요. 최초 인식 시 추가 파일이 필요합니다. [Tesseract.js 5.1.1](https://github.com/naptha/tesseract.js), [tesseract.js-core 5.1.1](https://github.com/naptha/tesseract.js-core), [영문 인식 자료](https://github.com/naptha/tessdata)와 [Apache 2.0 라이선스](ocr/LICENSE.txt), [브라우저 코드 고지](ocr/tesseract.min.js.LICENSE.txt), [워커 고지](ocr/worker.min.js.LICENSE.txt)를 포함합니다.

## 역 위치와 출구 안내

- 653개 역에서 좌표가 있는 출구 3,003개를 지도에 표시합니다. 광명 1~8번, 도농 1~2번, 청산 1~2번은 OpenStreetMap의 철도역 출입구 위치를 반영했습니다. [광명](https://www.openstreetmap.org/node/3406666686), [도농](https://www.openstreetmap.org/node/3406590620), [청산](https://www.openstreetmap.org/node/13065763301)에서 대표 좌표를 확인할 수 있습니다. 청산·야목·인천공항2터미널의 기준점과 인접 도로도 조정했습니다. 지도 데이터는 © OpenStreetMap 기여자, ODbL 1.0입니다.
- 연천 1~4번은 좌표를 특정할 수 없어 승강기 표지로 안내합니다. 1·2번은 2273-431을 함께 씁니다. 3번은 2273-426, 4번은 2273-425입니다. [인천공항2터미널](https://www.airport.kr/ap_ko/984/subview.do)은 교통센터와 여객터미널 표지로 안내합니다. 역별 표의 facility_choices에는 이 연천역 4건과 137개 역 연결시설 250건이 포함됩니다.
- 층 정보가 불충분하면 숫자 대신 대합실 표지를 확인하도록 안내합니다. 승강기와 에스컬레이터 관리번호는 같은 위치에 있는 설비를 구분하는 단서입니다. 가동 여부와 계단 없는 전체 동선은 현장 확인이 필요합니다.

## 승강장과 대합실 표지를 구분하는 방법

- 국가철도공단이 2026년 6월 30일 기준으로 공개한 [코레일 승강장](https://www.data.go.kr/data/15041187/fileData.do), [코레일 역 구조](https://www.data.go.kr/data/15041150/fileData.do), [2호선 역 구조](https://www.data.go.kr/data/15092329/fileData.do)와 [2호선](https://www.data.go.kr/data/15041195/fileData.do), [3호선](https://www.data.go.kr/data/15041193/fileData.do), [4호선](https://www.data.go.kr/data/15041194/fileData.do), [공항철도](https://www.data.go.kr/data/15041169/fileData.do) 승강장 자료를 국토교통부 환승 경로와 대조했습니다.
- 역별 현황표의 added_platform_levels는 이번에 추가한 163개 역의 노선별 승강장 층 179건입니다. direction_specific_levels는 김포공항역의 노선 및 다음 역 코드 조합입니다. 공항철도 마곡나루와 9호선 공항시장 방면은 B3, 공항철도 계양과 9호선 개화 방면은 B4입니다. 방향을 선택할 때만 반영합니다.
- concourse_levels와 passage_levels는 각각 대합실과 연결통로의 층을 나타냅니다. 표지와 대조하는 데 사용하며, 두 곳을 오가는 승강기가 확인된 경우와 구분합니다. 예를 들어 광명역은 B2 승강장, B1 연결통로, 1F 대합실입니다. 대곡역의 3호선과 경의중앙선·서해선은 GTX-A에서 각 노선으로 갈아타는 국토교통부 이동 경로를 우선했습니다.
- 층이 일치하지 않아 정확한 번호를 정하기 어려운 경우에는 지상과 지하만 구분하거나 표시를 생략합니다. platform_grade_only의 g는 지상 또는 고가, u는 지하입니다. 청산역의 두 층 표기는 서로 달라 지상과 승강기 표지를 사용합니다. 지상 승강장의 지붕, 선로, 가공선, 조명, 기둥과 역명판은 이해를 돕기 위해 모델링한 예시입니다.
