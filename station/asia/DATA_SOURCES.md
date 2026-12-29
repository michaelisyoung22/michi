# 17q · 프리뷰 캐시 23
서울교통공사 역사 안내도 maps/m4-104.webp 및 m1-009.webp에서 서울역 대합실과 승강장 및 환승통로 상대 배치를 확인했다. [우메다](https://subway.osakametro.co.jp/station_guide/M/m16/index.php)와 [난바](https://subway.osakametro.co.jp/station_guide/M/m20/index.php)의 역 구내도, [서니베이](https://www.mtr.com.hk/archive/en/services/layouts/sun.pdf)의 승강장 위치를 대조했다. 원본 PDF는 추가 배포하지 않는다. 난바역 구도면의 공사 기간 경과와 난카이 환승 상충 정보는 현장 검증 필요. 약도 회전값과 높이는 보행 지시로 사용하지 않는다.

[국제뉴스](https://www.gukjenews.com/news/articleView.html?idxno=3595633)에서 관광공사 교통 안내 콘텐츠의 형식을 확인했다. VISITKOREA의 [교통카드](https://english.visitkorea.or.kr/svc/contents/infoBscView.do?vcontsId=140663), [교통 앱](https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=1590034), [지하철](https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140660), [버스](https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140659), [택시](https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140661) 영문 안내를 대조해 자체 문장으로 요약했다. 해외카드 사용 여부는 수단과 결제 방법별로 다르다. 모든 결제수단의 사용 가능 여부를 확정하지 않는다. 원본 결제현황판과 공항 이동도 2종은 미확보. 기간권 유입 통계는 실내 동선의 근거로 사용하지 않는다.

# 17p · 프리뷰 캐시 22
일본은 기존 운영사별 경로에서 첫 승강기 앞까지 분리했다. 홍콩은 MTR 공개 Station layout PDF 19개에서 같은 층 승강기 기호와 표지를 대조했다. 도면은 링크만 제공한다. DIS 도면은 A 출구 부근 교체 공사를 표시하므로 직원 문의만 제공한다. 도면은 현재 공사 여부를 보장하지 않는다. 출처와 위치 단서는 LIFT_COVERAGE.csv, 생성 명령은 node preview/lift-coverage.mjs다. 홍콩 도면 열차 기호는 도면 안에서 대조하며 현장 표지로 단정하지 않는다.

# 해외 프리뷰 17
[JR 서일본 하루카 시간표](https://www.westjr.co.jp/travel-information/en/train-usage-guide/howto/pdf/haruka_timetable.pdf) 2026-03-14 개정판에서 평일과 휴일의 교토~간사이공항 정차 순서만 수동 대조했다. 연장 구간과 실시간 운행은 포함하지 않는다.

## 이전 기록

# 한국 16j · 글로벌 17i · 해외 캐시 16
preview/*-lines.mjs의 source 참조. 홍콩 MTR 노선 CSV, 일본 운영사 노선도 기반으로 정차 순서를 정리했다. JR·사철 등 일부 구간은 수동 입력으로 독립 대조가 남았다. 운휴, 직통, 운임, 시각별 정차 여부와 승강장 번호는 계산하지 않는다. 정거장당 1, 환승당 8의 탐색 가중치는 분 단위가 아니다. 상용 재이용 조건 재검토 필요.

## 이전 기록

# 한국 16h · 글로벌 17g
도쿄메트로·JR동일본·JR도카이의 M17 근거 지도와 한계는 preview/JP.md, 운영사별 메타데이터는 preview/jp.json 참조. 오프라인 검사 도구는 audit/README.md와 audit/LICENSE.md에 출처 및 재사용 조건을 기록했다.

## 이전 기록

# 한국 16f · 글로벌 17e
서울교통공사 [승강기 가동현황](https://data.seoul.go.kr/dataList/OA-15994/S/1/datasetView.do)은 매시간 갱신되는 공식 자료를 직접 확인하도록 연결한다. 도쿄메트로 점검 예정표는 preview/ASIA.md, 긴테쓰 교토 환승은 preview/JP.md 참조.

## 이전 기록

# 데이터와 권리
한국은 [기존 출처](SOURCES.md)와 [권리 안내](README.md)를 참조한다. 기존 data.js에서 검색 필드만 추출한다. 조회일과 검증일을 모르면 null로 둔다. 상용화 전 heights.json의 CC BY-NC 자료를 교체하고 ODbL 표시와 공유 조건을 재검토한다.
일본은 [운영사별 대조](preview/JP.md), 홍콩은 [공식 자료와 운행 피드](preview/ASIA.md)를 참조한다. 원본 재배포 없이 사실과 링크를 기록했다. 각 국가 JSON의 verified_at은 문서 확인일이다.
검증 상태는 official(공식), cross(교차), partial(부분), estimated(추정), unknown(미확인), closed(폐쇄 가능)로 관리한다. 공식 문서가 있어도 표지 간 보행은 부분 확인으로 제한한다.
STATION_COVERAGE.csv의 빈 값은 미확인이다. 한국 출구·문·환승·통로 열은 각각 번호 출구 수, 연결된 방면 수, 환승 기록 수, 통로 기록 수다. 노선별 층은 기존 coverage.csv를 참조한다. C는 개략 표현, D는 미지원이다.

## 열차 정보 연동 판단
- 국내 자동 도착 API는 사용하지 않는다. [서울교통공사 공식 운행도](https://smss.seoulmetro.co.kr/traininfo/traininfoUserView.do)는 1~8호선에서 사용자가 열 때 제공하는 외부 화면이다. 전광판 확인값, 직접 입력, 시간표 예시와 시연은 자동 갱신되지 않는다.
- 일본은 [운영기관별 안내](preview/JP.md)와 정적 정차 정보를 사용한다.
- [홍콩](preview/ASIA.md)은 인증키 없이 요청 단위 GET이 가능하다. 실제 Chromium 교차 출처 응답 확인. 서버리스 중계 없이 10초 조회 간격과 60초 만료를 자체 적용한다. 운영사 호출 한도·상업 재사용 권리와 정확한 갱신 보장은 별도 검토한다.

## 위치 신호
GPS는 한국 역 근접 정렬 전용이다. 기기 회전은 HTTPS 지원 환경에서 사용자가 요청한 이후의 상대각이며 절대 방위나 역내 좌표로 쓰지 않는다. 보행 감지·사진 랜드마크·지도 매칭은 실측 지도와 오차 검증이 없어 비활성이다. QR은 BarcodeDetector 지원 시 사진 속 단일 문자·숫자 코드만 후보로 제시한다. QR URL은 열지 않는다. OCR은 기존 로컬 영어 모델을 사용한다. 사진은 외부 전송하지 않는다. 결과는 직접 수정하고 경유지를 탭해야 반영된다.

## 17m · 일본 3D 위치 대조

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · ODbL 1.0. 가공 데이터 [anchors.mjs](preview/anchors.mjs)의 source 각 항목은 https://www.openstreetmap.org/ 뒤에 붙이는 지물 ID다. 2026-12-28 UTC 수집 및 문서 대조. 적용일 미상. 신뢰도는 표지와 평면 좌표의 부분 일치로 한정한다. 운영사 표지 출처와 제한은 [jp.json](preview/jp.json)에, 별도의 지하상가 원본은 [PLATEAU 목록](preview/geometry/source.json)에 기록한다.

OSM map XML 범위는 서·남·동·북 순으로 아래와 같다. 보관한 추출본으로 `python preview/verify-anchors.py 지도파일들`을 실행하면 좌표와 연속된 노드 쌍을 재검사한다. 좌표 변경 시 자동 갱신하지 말고 운영사 안내와 다시 대조한다.

- 139.699,35.687,139.703,35.689
- 139.699,35.689,139.703,35.693
- 139.700,35.657,139.704,35.661
- 139.708,35.727,139.712,35.731
- 139.763,35.680,139.768,35.684

높이 0의 수평 좌표만 동북 방향으로 투영한다. 승강장 전체 윤곽은 탑승 위치를 의미하지 않는다. 도쿄역 마루노우치 환승 구간은 야에스 지하상가 모델 외부다. 신주쿠 동서자유통로 서쪽 끝에서 서쪽 개찰구까지 떨어진 부분은 이어 그리지 않는다. 대조용 선을 경로 비용이나 휠체어 통과 근거로 쓰지 않는다.

## 17n · 연속 3D 미리보기

2026-12-28 UTC에 재조회했다. 공식 사이트의 시설 순서와 층, 통로 관계만 사용하며 원본 도면과 사진을 배포하지 않는다. 도면상 배치와 모델의 높이, 카메라, 시점, 보행 속도, 폭, 조명, 벽과 재질은 예시다. 시설 정상 가동이나 무단차 통행을 확정하지 않는다.

- [신주쿠](https://www.tokyometro.jp/station/shinjuku/accessibility/index.html), [도쿄](https://www.tokyometro.jp/station/tokyo/accessibility/index.html). 기존 ODbL 데이터에 B2 승강장 접근선 두 개와 [프롬나드](https://www.openstreetmap.org/way/670992442) 일부를 추가했다. 17m 검증 도구로 25개 지물을 확인한다. 도쿄 7개 경로의 앞부분은 같은 보행선이다. 도쿄는 JR 개찰구, 신주쿠 B12a는 동쪽 개찰구, JR 신주쿠 동서통로는 서쪽 개찰구 전까지만 지도에 맞춘다. 프롬나드는 B12a 출구로 이어 그리지 않는다.
- [JR 시부야](https://www.jreast.co.jp/estation/stations/808.html) 2026년 11월 안내도의 A~F 승강기별 개찰구 연결, [메트로 시부야](https://www.tokyometro.jp/station/shibuya/yardmap/index.html), [이케부쿠로](https://www.tokyometro.jp/station/ikebukuro/yardmap/index.html) 층별 구조를 대조했다. JR 하치코 부근의 OSM 승강기 노드 8401492103은 B/C 구분이 없어 연결하지 않는다.
- [우메다](https://subway.osakametro.co.jp/station_guide/M/m16/index.php) 13개, [난바](https://subway.osakametro.co.jp/station_guide/M/m20/index.php) 25개 표지 경로 추가. source_route는 운영사 경로 번호다. 우메다 6·15번은 외부 승강기 식별 부족으로 보류했다. 난카이 환승은 웹 1F 안내와 M20 PDF의 4번 출입구 B1F 안내가 달라 사용자가 직원에게 확인하도록 했다. 미도스지선과 센니치마에선 환승은 별도다.
- [긴테쓰](https://www.kintetsu.co.jp/station/station_info/pdf/Osaka-Namba_BF_01.pdf) 오사카난바 1·2번 승강장 뒤쪽 및 3번 앞쪽 승강기, 서쪽 개찰구 이후 약 10 m 이동과 오른쪽 메트로 개찰구. 교토 BF-01, BF-02의 개찰구와 승강기 관계는 jp.json의 원본 링크를 참고한다.
- [하카타](https://subway.city.fukuoka.lg.jp/eki/stations/hakata.php) 역 입체도 2장. 공항선 B3F → 환승통로 B4F → 나나쿠마선 B5F와 반대 방향 모두 무빙워크를 확인 지점으로 쓴다. 탑승 방향은 지정하지 않는다. 중앙 개찰구 B2F를 통과하는 JR 경로와 분리한다.
- [홍콩 MTR 금종역](https://www.mtr.com.hk/archive/en/services/layouts/adm.pdf) L2의 3·4번 및 L3의 1·2번 승강장 쌍을 같은 층으로 모델링했다. 선로 횡단이나 승강기 이동을 가정하지 않는다. 나머지 홍콩 5개 연결은 표지 순서다.
