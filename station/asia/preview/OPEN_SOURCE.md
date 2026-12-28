# 보행 감지 구현과 라이선스

[MaximilianBuegler/node-pedometer](https://github.com/MaximilianBuegler/node-pedometer/blob/master/src/pedometer.js) 0.0.5의 package.json, README 및 소스에서 MIT 조건을 확인했다. 저작권 표시와 허가문은 [PEDOMETER-LICENSE.txt](PEDOMETER-LICENSE.txt)에 있다. [Capacitor Pedometer](https://github.com/Cap-go/capacitor-pedometer)도 비교했다. MPL 2.0 기반 네이티브 플러그인이라 정적 웹앱에서 별도 빌드 없이 실행할 수 있는 전자를 선택했다.

원본의 1초 창, 가변 임계값, 국소 최대 검사, 최소 300ms 간격 및 세 번 연속일 때 합산하는 원리를 적용했다. 브라우저에서 기기 자세 권한을 별도로 요구하지 않도록 중력 포함 가속도 크기에서 표준 중력을 뺀 값으로 입력을 바꿨다. 실시간 입력의 직전 1초만 사용하고 느린 보행을 고려해 최대 간격은 950ms로 잡았다. 외부 패키지 설치와 센서 원본 저장, 서버 전송은 없다.

버튼으로 시작하고 화면 숨김·페이지 이동·정지·신호 중단 시 센서 구독을 해제한다. HTTPS와 지원 기기가 필요하다. 흔들림이나 열차 진동으로 과대 계측될 수 있고, 휠체어나 느린 보행은 누락될 수 있다. 위치·방향·거리·도착은 판정하지 않는다.

node steps-test.mjs로 합성 가속도, 작은 흔들림, 충격, 두 걸음만 감지된 경우, 권한 거부, 백그라운드 진입과 해제를 검사했다. 실제 기기 오차는 미측정이다.
