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
