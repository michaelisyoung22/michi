# 홍콩 자료 대조 기록

2026-12-28 UTC에 확인한 공식 공개 자료의 사실 항목만 수록했다. 원본 도면과 API 응답은 배포하지 않는다. 한국어 음역은 검색용이다. verified_at은 문서 대조일이며 현장 검증 기록은 없다. 전체 경로의 검증 상태는 부분 확인이다. 정밀 측위, 개찰구 조건, 보행 거리, 엘리베이터 가동, 무단차 이용 여부는 모두 미검증이다.

## 홍콩

[MTR 역 목록](https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv)의 영문·번체·노선·역 코드를 19곳에 적용했다. 같은 역의 방향별 레코드는 역 코드로 묶었다. 서구룡 고속철은 Austin 안내도 표기로만 추가해 총 20곳이다. 별도 역 코드가 확인되지 않아 비워 두었다.

- [Central](https://www.mtr.com.hk/archive/en/services/layouts/cen.pdf) L2의 Island Line 3번 승강장과 Hong Kong 연결 표지를 대조했다. 연결역 안의 공항철도 개찰구까지 안내하지 않는다. D1·D2와 J1·J2·J3는 서로 다른 출구다.
- [Austin](https://www.mtr.com.hk/archive/en/services/layouts/aus.pdf) C, B4, D4에 서구룡 고속철 연결 표기가 있다. 세 가지 출구별 표지 예시를 구분했다. 출입국 심사 및 열차 탑승 안내는 포함하지 않는다.
- [정부 도착 API](https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line=TWL&sta=CEN)에서 GET 및 교차 출처 허용을 확인했다. 아래 검증 기록 참조.

## 추가 표지 경로 검증

각 routes 항목의 source_url에서 직접 대조했다. 실제 통행 여부를 판단할 수 없어 위치 표지의 순서만 제공한다. 공식 자료의 원본 재배포 권한은 포함하지 않는다.

- 홍콩 7곳에 11개 경로를 추가했다. Admiralty는 L2와 L3의 같은 층 환승을 분리했다. Hong Kong의 Central 연결과 공항철도 승강장은 별도 경로다. Airport는 터미널별 L5 시내 방면을 구분했다. Sunny Bay는 1번에서 3번으로 이동하는 경우다. Tsim Sha Tsui와 East Tsim Sha Tsui는 개찰구 밖 이동을 구분하고 별도 운임이나 환승 혜택은 보장하지 않는다. Austin은 B4와 D4를 추가했다.

## MTR 조회 검증

[DATA.GOV.HK 제공 정보](https://data.gov.hk/en-data/dataset/mtr-data2-nexttrain-data) 및 MTR 데이터 사전 v1.7 기준이다. 홍콩 19역에서 사용자가 요청하면 해당 노선과 역 코드만 정부 API에 보낸다. 인증 정보와 참조 URL은 제외한다. 브라우저가 통신에 필요한 IP 주소는 서버에 전달한다. 동일 역·노선의 조회 간격은 페이지 내 10초다. 자동 조회와 응답 저장은 하지 않는다.

시각은 HKT다. 도착 또는 출발 예측이며 실측 열차 위치를 뜻하지 않는다. status와 시각을 검사한다. valid 및 ttnt는 공식 명세상 판단 근거가 아니다. 60초 지난 응답, 10초 넘게 미래인 서버 시각, 이미 지난 열차는 제외한다. 지연 상태는 별도 표기한다. 터널 등 통신 장애 시 8초 후 정보 없음으로 전환한다.

2026-12-28 로컬 Chromium 320×568에서 Central의 Tsuen Wan Line 한국어 버튼을 눌러 실제 4개 예측과 승강장이 표시되는 것을 확인했다. 나머지 조합은 일괄 호출하지 않았다. node live-test.mjs로 결측, 만료, 잘못된 시각, 순서, 지연과 목적지 검색을 검사한다.


2026-12-28 UTC에 공식 조회 경로를 검토했다. 홍콩 이외의 역은 사용자가 펼쳐야 공식 교통 정보 링크가 표시된다. 실시간 도착 예측이나 현재 열차 위치를 자체 생성하지 않는다.

- 한국은 [서울교통공사 운행도](https://smss.seoulmetro.co.kr/traininfo/traininfoUserView.do)를 확인했다. 공식 웹 화면으로 연결하며 내부 통신은 이용하지 않는다. AREX, 코레일, Cyber Station은 일반 조회용이다. 모든 민자 노선의 역별 시간표가 보장되지는 않는다. 기존 times.js의 385역 예시에는 적용일을 확인하지 못해 현재 운행표로 채택하지 않았다.
- 일본은 [도쿄메트로 신주쿠](https://www.tokyometro.jp/station/shinjuku/timetable/index.html), [JR 동일본 신주쿠](https://timetables.jreast.co.jp/timetable/list0866.html)의 역별 시간표 주소 형식을 확인했다. [JR 서일본](https://www.jr-odekake.net/railroad/)의 교토·오사카·신오사카 역 ID를 대조했다. 오사카메트로 우메다와 후쿠오카시 하카타는 역 페이지의 時刻表를 이용한다. 그 밖의 공항·관광지 등은 철도 이용 안내가 포함된 공식 페이지를 연결한다. 모든 링크의 HTTP 응답을 검증하지는 않았다.

## 도쿄 도에이 운행 공지와 외부 운행 조회 추가

2026-12-28 UTC에 [도쿄도 교통국 운행 공지](https://ckan.odpt.org/dataset/r_train_status-toei)와 [공개 역 목록](https://api-public.odpt.org/api/v4/odpt:Station?odpt:operator=odpt.Operator:Toei)을 대조했다. 제공처는 東京都交通局 및 ODPT이며 운행 공지의 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)에 따라 역과 노선을 연결하고 15분 이상 지연 보고가 없다는 정형 문구만 번역했다. 그 외 공지는 오역을 피하려고 일본어 원문 그대로 표시한다.

- 신주쿠 E-27·S-01, 아사쿠사 A-18, 오시아게 A-20, 신바시 A-10, 롯폰기 E-23의 도에이 운행 공지를 해당 지역의 상세 화면에 추가했다. JR·도쿄메트로 운행 상태로 해석하지 않는다. 역을 합치거나 이동 가능 경로를 추론하지 않았다.
- [ODPT 공개 API](https://api-public.odpt.org/api/v4/odpt:TrainInformation?odpt:operator=odpt.Operator:Toei)를 사용자가 버튼을 눌렀을 때만 호출한다. 키와 쿠키를 사용하지 않고 선택한 역·사용자 위치도 보내지 않는다. 응답의 발행 시각과 명시된 유효기간을 확인하며 최대 5분이 지나면 숨긴다. 연결 실패, 시각 이상, 누락은 정보 없음이다. 열차 도착 예정 시각 및 실측 위치는 제공하지 않는다.
- 로컬 Chromium 320×568에서 23:32 JST 신주쿠 E-27·S-01의 최신 공지를 실제로 조회했다. node live-test.mjs는 운영사·노선 불일치와 잘못된 날짜, 미래 시각 및 만료 공지를 검사한다.

## 엘리베이터 운휴 확인

2026-12-28 UTC에 도쿄메트로 12개 역의 공식 역 페이지에서 운휴 표의 위치를 확인했다. 신주쿠, 시부야, 도쿄, 이케부쿠로, 우에노, 아사쿠사, 긴자, 아키하바라, 오모테산도, 롯폰기, 신바시, 오시아게에 적용한다. 예를 들어 [신주쿠역 운휴표](https://www.tokyometro.jp/station/shinjuku/index.html#evStopInfo)는 해당 월과 다음 달 점검 일정을 제공한다. 休止는 표시된 기간의 종일 운휴, 点検은 일시 정지 가능성을 뜻한다. 공식 표로 이동하고 일본어를 읽기 어려우면 앱의 표 해설과 역무원 요청 문장을 이용한다.

자료를 자동으로 가져오는 기능은 없다. 도쿄메트로의 조회 응답에서 다른 출처의 읽기 권한을 확인하지 못했고 역 페이지의 프레임 삽입도 제한된다. 원본을 저장하거나 복제하지 않는다. 월별 계획에 없는 고장은 반영되지 않을 수 있다. 운행 가능 여부, 접근성 판정, 경로 가중치는 바꾸지 않는다.

## MTR의 상업적 이용 및 출처 표시

2026-12-28 UTC에 [DATA.GOV.HK 이용 약관](https://data.gov.hk/en/terms-and-conditions)과 [실시간 MTR 데이터셋](https://data.gov.hk/en-data/dataset/mtr-data2-nexttrain-data)의 권리자 및 갱신 주기를 확인했다. 정부 포털 자료는 약관을 준수하는 경우 상업·비상업 목적 모두 무료로 이용할 수 있다. 이 데이터셋의 지식재산권자는 MTR Corporation Limited다. HKSAR Government와 DATA.GOV.HK를 함께 명시하고, 화면 및 배포본에서 자료 출처와 권리자 표시를 유지한다. 데이터는 현 상태로 제공되며 정확성이나 지속 제공을 보장하지 않는다. 사용·복제·배포 관련 제삼자 권리 침해 주장 등에 따른 정부와 관련 기관에 대한 배상 조항이 있다. 이용 약관이 바뀔 수 있어 출시 전 다시 검토한다.

- 예측 시각은 © MTR Corporation Limited, HKSAR Government / DATA.GOV.HK 제공이다. 데이터 제공자와 Michi 사이의 제휴 또는 보증 관계를 의미하지 않는다.
- 정부 포털 밖의 MTR 웹사이트와 PDF, 역 안내도, 로고, 다른 CSV에는 해당 조건을 일괄 적용하지 않는다. 외부 자료의 저작물 배포 허가를 확인하지 못했으므로 원본 도면과 문서, 상표를 복제하지 않는다. 역 명칭과 방면 등 사실 정보를 대조한 출처는 위에 기록했다. MTR 자체 호스팅 자료의 별도 상업적 재배포는 개별 약관 확인이 필요하다.
- [실시간 API 사양 v1.7](https://opendata.mtr.com.hk/doc/Next_Train_API_Spec_v1.7.pdf)의 특별 운행 사례는 status가 0이고 cur_time과 특별 운행 공지 URL이 있다. 일반 오류도 status가 0이라, 60초 이내의 시각과 명세에 나온 고정 HTTPS 주소를 함께 확인한 경우에만 공지 링크를 표시한다. 시각이 없거나 만료된 응답은 정보 없음으로 전환한다. 외부 메시지를 HTML로 삽입하지 않는다.
- [MTR 운행시간 검색](https://www.mtr.com.hk/en/customer/services/service_hours_search.php)은 역과 목적지를 이용자가 선택하는 공식 페이지로 연결한다. 현지 예상 시각과 함께 남은 분을 올림으로 표시하고 분 경계에서 기기 내에서 다시 계산한다. 앱이 자동으로 열차 조회 요청을 반복하지 않는다.
- node live-test.mjs에서 19역 × 5개 언어의 버튼과 출처, 남은 시간 및 변조된 공지 주소와 만료 시각을 검사했다. 로컬 Chromium 320 × 568에서는 19개 역마다 예측 또는 특별 운행 모의 응답을 한 번씩 주입해 사용자가 누르기 전의 무요청과 표시, 가로 넘침을 확인했다. 실제 운행 장애 발생 시의 종단 검증은 남아 있다.
