# 홍콩 자료 대조 기록

2026-12-28 UTC에 확인한 공식 공개 자료의 사실 항목만 수록했다. 원본 도면과 API 응답은 배포하지 않는다. 한국어 음역은 검색용이다. verified_at은 문서 대조일이며 현장 검증 기록은 없다. 전체 경로의 검증 상태는 부분 확인이다. 정밀 측위, 개찰구 조건, 보행 거리, 엘리베이터 가동, 무단차 이용 여부는 모두 미검증이다.

## 홍콩

[MTR 역 목록](https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv)의 영문·번체·노선·역 코드를 19곳에 적용했다. 같은 역의 방향별 레코드는 역 코드로 묶었다. 서구룡 고속철은 Austin 안내도 표기로만 추가해 총 20곳이다. 별도 역 코드가 확인되지 않아 비워 두었다.

- [Central](https://www.mtr.com.hk/archive/en/services/layouts/cen.pdf) L2의 Island Line 3번 승강장과 Hong Kong 연결 표지를 대조했다. 연결역 안의 공항철도 개찰구까지 안내하지 않는다. D1·D2와 J1·J2·J3는 서로 다른 출구다.
- [Austin](https://www.mtr.com.hk/archive/en/services/layouts/aus.pdf) C, B4, D4에 서구룡 고속철 연결 표기가 있다. 세 가지 출구별 표지 예시를 구분했다. 출입국 심사 및 열차 탑승 안내는 포함하지 않는다.

## 추가 표지 경로 검증

각 routes 항목의 source_url에서 직접 대조했다. 실제 통행 여부를 판단할 수 없어 위치 표지의 순서만 제공한다. 공식 자료의 원본 재배포 권한은 포함하지 않는다.

- 홍콩 7곳에 11개 경로를 추가했다. Admiralty는 L2와 L3의 같은 층 환승을 분리했다. Hong Kong의 Central 연결과 공항철도 승강장은 별도 경로다. Airport는 터미널별 L5 시내 방면을 구분했다. Sunny Bay는 1번에서 3번으로 이동하는 경우다. Tsim Sha Tsui와 East Tsim Sha Tsui는 개찰구 밖 이동을 구분하고 별도 운임이나 환승 혜택은 보장하지 않는다. Austin은 B4와 D4를 추가했다.

## 시간표와 안내 페이지

해외 열차 도착 예측, 지연·운행 변경 조회, 잔여 시간 계산 및 자동 갱신 기능을 제거했다. 열차 API를 호출하지 않는다. live.mjs의 기존 진입점은 앱 호환을 위해 유지하며 외부 공식 페이지 링크와 점검표 해설만 생성한다. 페이지를 열기 전에는 운영사로 조회 요청을 보내지 않는다.

- 홍콩 MTR 역 코드가 있는 19곳에서는 [첫차·막차 검색](https://www.mtr.com.hk/en/customer/services/service_hours_search.php)을 연다. 역과 목적지는 운영사 페이지에서 직접 선택한다. 서구룡 고속철역에 도시철도 시간표를 연결하지 않는다.
- 한국은 [서울교통공사 운행도](https://smss.seoulmetro.co.kr/traininfo/traininfoUserView.do)를 확인했다. 공식 웹 화면으로 연결하며 내부 통신은 이용하지 않는다. AREX, 코레일, Cyber Station은 일반 조회용이다. 모든 민자 노선의 역별 시간표가 보장되지는 않는다. 기존 times.js의 385역 예시에는 적용일을 확인하지 못해 현재 운행표로 채택하지 않았다.
- 일본은 [도쿄메트로 신주쿠](https://www.tokyometro.jp/station/shinjuku/timetable/index.html), [JR 동일본 신주쿠](https://timetables.jreast.co.jp/timetable/list0866.html)의 역별 시간표 주소 형식을 확인했다. [JR 서일본](https://www.jr-odekake.net/railroad/)의 교토·오사카·신오사카 역 ID를 대조했다. 오사카메트로 우메다와 후쿠오카시 하카타는 역 페이지의 時刻表를 이용한다. 그 밖의 공항·관광지 등은 철도 이용 안내가 포함된 공식 페이지를 연결한다. 모든 링크의 HTTP 응답을 검증하지는 않았다.

## 엘리베이터 운휴 확인

2026-12-28 UTC에 도쿄메트로 12개 역의 공식 역 페이지에서 운휴 표의 위치를 확인했다. 신주쿠, 시부야, 도쿄, 이케부쿠로, 우에노, 아사쿠사, 긴자, 아키하바라, 오모테산도, 롯폰기, 신바시, 오시아게에 적용한다. 예를 들어 [신주쿠역 운휴표](https://www.tokyometro.jp/station/shinjuku/index.html#evStopInfo)는 해당 월과 다음 달 점검 일정을 제공한다. 休止는 표시된 기간의 종일 운휴, 点検은 일시 정지 가능성을 뜻한다. 공식 표로 이동하고 일본어를 읽기 어려우면 앱의 표 해설과 역무원 요청 문장을 이용한다.

자료를 자동으로 가져오는 기능은 없다. 도쿄메트로의 조회 응답에서 다른 출처의 읽기 권한을 확인하지 못했고 역 페이지의 프레임 삽입도 제한된다. 원본을 저장하거나 복제하지 않는다. 월별 계획에 없는 고장은 반영되지 않을 수 있다. 운행 가능 여부, 접근성 판정, 경로 가중치는 바꾸지 않는다.

## 자료 이용과 검증

MTR Corporation Limited가 제공하는 자료는 출처 링크를 유지한다. [DATA.GOV.HK 이용 약관](https://data.gov.hk/en/terms-and-conditions)은 출처와 권리자 표시 등을 조건으로 정부 포털 자료의 무료 상업 이용을 허용한다. MTR에서 직접 제공한 역 목록, 웹사이트, 안내도, 로고와 PDF에는 해당 조건을 일괄 적용할 수 없다. 역과 노선 등 사실 정보를 대조한 자료의 원본은 복제하지 않는다. 공개 자료의 개별 조건은 상업 배포 전에 다시 검토한다.

- node live-test.mjs는 5개 언어의 공식 링크, 도쿄메트로 승강기 안내, 홍콩 서구룡 고속철역 예외 및 모듈 내 자동 요청과 조회 버튼 부재를 검사한다. 실제 열차 운행 또는 승강기 가동 여부를 검사하는 테스트는 아니다.
- python journey-test.py http://localhost:3450/station/asia/preview/ 에서 신주쿠역 시간표와 점검표, 홍콩 Central의 첫차·막차 페이지 연결을 확인한다.
