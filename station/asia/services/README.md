# 서울·싱가포르 교통 정보 서버리스 어댑터

외부 패키지가 필요 없는 Fetch API 형식의 비공개 서버 모듈이다. GitHub Pages는 이 코드를 실행하지 않는다. 현재 서버 배포와 PWA 연결은 없으며 키도 발급·저장하지 않았다. 무료 할당량이 있는 Workers 계열 환경에서 내부 서비스 바인딩으로 실행하는 구조다. 무료 한도 초과를 막을 호출 제한과 운영기관 이용 조건은 실제 서버 연결 전에 확인한다.

## 동작과 안전장치

- 기본 내보내기는 서버 측의 `fetch(request, env)`다. `ENABLED`가 문자열 `true`이고 비밀 환경변수 `BACKEND_TOKEN`과 요청의 Bearer 인증이 일치할 때만 작동한다. 브라우저 Origin 헤더가 있으면 거부한다. 토큰과 운영기관 키를 정적 파일, 앱 코드, 공개 설정이나 로그에 넣지 않는다.
- 서버 내부에서만 `GET /kr/arrivals/서울` 또는 `GET /sg/alerts`를 요청한다. 사용자 임의 URL, 쿼리, 리디렉션, 캐시된 응답을 받지 않는다. 필요한 키가 없으면 외부 호출 없이 `unavailable`을 반환한다. 요청 제한은 6초, 응답 상한은 500,000바이트다.
- 상위 서버는 네트워크 장애, 오류 응답, `expiresAt` 경과 시 표기를 지우고 공식 조회 링크만 남긴다. 화면 복귀 때도 유효 시간을 재검사한다. 원본 키가 담길 수 있는 헤더와 응답 본문, 예외를 반환하지 않는다.

## 서울

[서울 열린데이터광장 OA-12764](https://data.seoul.go.kr/dataList/OA-12764/A/1/datasetView.do)와 [공식 명세](https://data.seoul.go.kr/dataList/openApiView.do?infId=OA-12764&srvType=A&infSeq=1)를 확인했다. 생성 시각 recptnDt에 초 단위 barvlDt를 더해 도착 예정 시각을 구한다. 생성 후 60초가 지났거나 이미 도착·출발한 열차는 제외한다. 조회 후보는 서울, 연신내, 고속터미널, 홍대입구, 명동, 강남, 김포공항이다. 실제 응답이 확인된 역 수를 뜻하지 않는다.

공식 문서의 예시는 HTTP이며 HTTPS 공개 샘플 조회는 연결 시간 초과로 실패했다. HTTPS 지원과 실제 JSON 형식이 확인될 때까지 `SEOUL_HTTPS_VERIFIED`를 설정하지 않는다. 이 값이 문자열 `true`이고 `SEOUL_API_KEY`가 있어야 호출한다. HTTP로 재시도하지 않는다. 공식 형식상 키가 요청 경로에 들어가므로 외부 요청 URL 로깅을 완전히 비활성화할 수 없는 환경에서는 사용하지 않는다.

## 싱가포르

[LTA DataMall 공식 가이드](https://datamall.lta.gov.sg/content/dam/datamall/datasets/LTA_DataMall_API_User_Guide.pdf) 6.11의 1장·2.11절과 [공개 예시](https://datamall.lta.gov.sg/content/dam/datamall/datasets/TrafficRelated/TrainServiceAlerts.zip)를 대조했다. `LTA_ACCOUNT_KEY`를 AccountKey 헤더로 보낸다. Status 1은 정상 또는 경미한 지연, 2는 장애 또는 중대한 지연이다. 네트워크 상태와 영향 구간을 반환한다. 응답 시각은 HTTP Date 기준이며 장애 발생 시각이나 개별 역의 운행을 보장하지 않는다. 60초만 유효하다.

공식 가이드 2.33절의 GTFS 실시간 Trip Updates는 운행 장애 시 제공되는 임시 다운로드 링크다. 일반 열차 도착 시각으로 사용하지 않는다. 15분 뒤 만료되는 서명 링크도 반환하지 않는다.

## 검사

Node.js 22 이상에서 `node transit-test.mjs`를 실행한다. 테스트는 가상의 응답만 사용하고 실제 기관 서버에 인증 요청을 보내지 않는다. 형식과 상태 처리, 시간 보정, 비밀값 미노출, 차단과 실패 동작을 검사한다. 실서비스 응답 및 배포 환경 검증은 남아 있다.

## 서버 요청 예산

기본 진입점은 D1 바인딩 TRANSIT_DB를 사용한다. 같은 인증키를 쓰는 모든 인스턴스가 하나의 DB를 공유해야 한다. quota.sql로 테이블을 만든다. 서울은 한국 시간 자정 기준 기본 950회, SEOUL_DAILY_LIMIT 상한 1000회다. 별도 앱에서 같은 키를 사용하면 그만큼 낮춘다. 싱가포르는 승인 조건 확인 후 LTA_DAILY_LIMIT를 양의 정수로 지정해야 한다. 별도 분당 제한은 게이트웨이에서 설정한다. 요청 전 원자적으로 차감하며 실패한 요청도 포함한다. 예산 초과 또는 설정 누락 시 조회하지 않는다. DB에는 기관, 날짜, 횟수만 기록한다. node quota-test.mjs로 SQLite에서 날짜 변경과 상한을 확인한다. 실제 D1 바인딩은 아직 배포하지 않았다.
