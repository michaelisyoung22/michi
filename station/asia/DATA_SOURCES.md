# 데이터와 권리
한국은 [기존 출처](SOURCES.md)와 [권리 안내](README.md)를 참조한다. 기존 data.js에서 검색 필드만 추출한다. 조회일과 검증일을 모르면 null로 둔다. 상용화 전 heights.json의 CC BY-NC 자료를 교체하고 ODbL 표시와 공유 조건을 재검토한다.
일본은 [운영사별 대조](preview/JP.md), 홍콩·싱가포르는 [공식 자료와 운행 피드](preview/ASIA.md)를 참조한다. 원본 재배포 없이 사실과 링크를 기록했다. 각 국가 JSON의 verified_at은 문서 확인일이다.
검증 상태는 official(공식), cross(교차), partial(부분), estimated(추정), unknown(미확인), closed(폐쇄 가능)로 관리한다. 공식 문서가 있어도 표지 간 보행은 부분 확인으로 제한한다.
STATION_COVERAGE.csv의 빈 값은 미확인이다. 한국 출구·문·환승·통로 열은 각각 번호 출구 수, 연결된 방면 수, 환승 기록 수, 통로 기록 수다. 노선별 층은 기존 coverage.csv를 참조한다. C는 개략 표현, D는 미지원이다.
