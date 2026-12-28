# 배포와 복구
무료·무광고 정적 배포다. 서버 계정, 인증키나 데이터베이스 설정이 필요 없다.
station/asia/ 프리뷰만 공개한다. 루트와 기존 station/ 서비스는 배포 대상에서 제외한다.
저장소 루트에서 로컬 확인용으로 python3 -m http.server 3100을 실행한다. /station/asia/과 /station/asia/?install=1 및 /station/asia/preview/를 검사한다.
station/asia에서 node preview/build.cjs와 python3 preview/coverage.py로 색인을 갱신한다. QA_REPORT.md의 테스트를 실행한다.
index.html, hubs.js, sw.js의 릴리스 문자열을 함께 갱신한다. 정적 셸은 캐시가 모두 채워져야 활성화된다. preview는 별도 범위의 서비스워커에서 캐시한다.
main 최신 상태와 diff를 확인한 뒤 station/asia/만 커밋해 origin main에 푸시한다. Pages 반영 후 앱과 설치 주소의 버전, 서비스워커, 비교판을 확인한다.
복구 기준은 d960cbcd1a7006ef725ccf245afe4f2829552e4a 및 로컬 recovery/station-16a다. 복구 시 station/asia 전용 커밋만 되돌린다. 기존 앱의 캐시는 변경하지 않는다.

## 비교판 로컬 검사
preview/ 안에서 python qa.py http://localhost:3000/asia/preview/ 및 python recovery.py, python offline.py를 실행한다. 3000번 서버 루트는 원본 station/이다. 저장소 루트를 서비스하면 세 검사 모두 인자로 http://localhost:3100/station/asia/preview/ 를 넘긴다.
preview/sw.js는 비교판 전용이다. 파일 또는 데이터 변경 시 version 접미사를 올린다. 이전 탭을 모두 닫아 새 캐시로 전환한다. 기존 앱 sw.js는 비교판 경로를 처리하지 않는다.
