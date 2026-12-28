# 배포와 복구
현재 배포 보류. 별도 명시적 배포 요청 전에는 원격 푸시와 Pages 게시를 하지 않는다.
저장소 루트에서 로컬 확인용으로 python3 -m http.server 3100을 실행한다. /station/asia/과 /station/asia/?install=1 및 /station/asia/preview/를 검사한다.
station/asia에서 node preview/build.cjs와 python3 preview/coverage.py로 색인을 갱신한다. QA_REPORT.md의 테스트를 실행한다.
index.html, hubs.js, sw.js의 릴리스 문자열을 함께 갱신한다. 정적 셸은 캐시가 모두 채워져야 활성화된다. preview는 오프라인 캐시 대상에서 제외한다.
main 최신 상태와 diff를 확인한 뒤 station/asia/만 커밋해 origin main에 푸시한다. Pages 반영 후 앱과 설치 주소의 버전, 서비스워커, 비교판을 확인한다.
복구 기준은 d960cbcd1a7006ef725ccf245afe4f2829552e4a 및 로컬 recovery/station-16a다. 복구 시 station/asia 전용 커밋만 되돌린다. 기존 앱의 캐시는 변경하지 않는다.
