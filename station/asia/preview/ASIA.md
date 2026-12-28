# 홍콩과 싱가포르 자료 대조 기록

2026-12-28 UTC에 확인한 공식 공개 자료의 사실 항목만 수록했다. 원본 도면과 API 응답은 배포하지 않는다. 한국어 음역은 검색용이다. verified_at은 문서 대조일이며 현장 검증 기록은 없다. 전체 경로의 검증 상태는 부분 확인이다. 정밀 측위, 개찰구 조건, 보행 거리, 엘리베이터 가동, 무단차 이용 여부는 모두 미검증이다.

## 홍콩

[MTR 역 목록](https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv)의 영문·번체·노선·역 코드를 19곳에 적용했다. 같은 역의 방향별 레코드는 역 코드로 묶었다. 서구룡 고속철은 Austin 안내도 표기로만 추가해 총 20곳이다. 별도 역 코드가 확인되지 않아 비워 두었다.

- [Central](https://www.mtr.com.hk/archive/en/services/layouts/cen.pdf) L2의 Island Line 3번 승강장과 Hong Kong 연결 표지를 대조했다. 연결역 안의 공항철도 개찰구까지 안내하지 않는다. D1·D2와 J1·J2·J3는 서로 다른 출구다.
- [Austin](https://www.mtr.com.hk/archive/en/services/layouts/aus.pdf) C, B4, D4에 서구룡 고속철 연결 표기가 있다. C를 예시로 사용했다. 출입국 심사 및 열차 탑승 안내는 포함하지 않는다.
- [정부 도착 API](https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line=TWL&sta=CEN)에 GET을 보내 TWL-CEN의 예측 시각·승강장·유효 플래그를 확인했다. 홍콩 시간 기준 curr_time과 sys_time 차이가 6초였다. 운영 전 호출 조건과 브라우저 교차 출처 허용 여부를 확인하고 지연·결측·유효기간 초과 시 표시를 중지한다.

## 싱가포르

[LTA 철도망과 운영사](https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/rail_network.html)의 SM-26-02-EN 및 SM-26-02-CH를 대조해 20곳의 코드와 현지 표기를 정리했다. 노선별 운영사는 NS·EW·CG·CC·TE가 SMRT, NE·DT가 SBS Transit이다. 구판 Bayfront와 Marina Bay 코드와 혼용하지 않는다.

- [창이공항 터미널 이동](https://www.changiairport.com/en/at-changi/transport-and-directions/transferring-between-terminals-jewel.html)의 T2 3층 연결교에서 Jewel까지가 보행 예시다. CG2 승강장부터 T2까지는 별도 검증이 필요하다.
- [도심 방향](https://www.changiairport.com/en/at-changi/transport-and-directions/leaving-the-airport.html)은 Tanah Merah에서 Tuas Link 방면으로 환승한다. rail_steps는 철도 이동이므로 도보 그래프에 넣지 않는다.
- [LTA DataMall](https://datamall.lta.gov.sg/content/datamall/en/dynamic-data.html)에 GTFS Realtime Train Trip Updates 및 Train Service Alerts가 있다. 공개 ZIP의 JSON은 2026-07-31 예시다. 만료되는 서명 링크와 인증키는 저장소에 넣지 않는다. 실제 피드 연결 전에는 실시간 표시를 사용하지 않는다.
