# 상용화 자료 점검 · 2026-12-28 UTC

[접속 기록](audit/access.tsv)의 200은 해당 문서나 파일을 읽은 결과다. 계약, 인증, 배포 허가 또는 전체 데이터의 정확성을 보증하지 않는다. 0은 HTTP 응답 전 연결 실패다.

## 제품에 반영한 항목

- 국토교통성 [PLATEAU](https://www.mlit.go.jp/plateau/open-data/)의 2025 지하상가 3D Tiles 4개 권역. [정책](https://www.mlit.go.jp/plateau/site-policy/)의 출처·가공 명시 및 제3자 권리와 개별 법령 예외를 확인한다. Michi가 [원본 목록](preview/geometry/source.json)의 하위 타일 227개에서 DracoPy로 압축을 풀고 바닥·내벽·문·내부설비만 추출했다. glTF Y-up에서 ECEF 상대 좌표와 RTC 중심을 합산한 뒤 각 구역의 지역 동북상 좌표로 회전하고 중심을 옮겼다. 4개 정점 수(uint32 LE) 뒤 삼각형의 XYZ 좌표(int16 LE, 단위 0.025 m)를 담았다. 저장 단위는 측량 정확도를 뜻하지 않는다. 원본 고도와 통행 가능성, 역 시설 경계는 표시하지 않는다. 경로 엔진과 분리했다.
- [Tesseract.js](https://github.com/naptha/tesseract.js) 및 [tessdata_fast](ocr/MODELS.txt) 언어 4종. Apache-2.0 고지와 원본 해시를 제공한다. 첫 사진 처리 때 해당 모델만 내려받고 사진을 전송하지 않는다. 브라우저가 저장 공간을 정리하면 다시 내려받아야 한다. OCR 결과로 이동을 확정하지 않는다.
- [홍콩](preview/ASIA.md)과 [일본](preview/JP.md)의 공식 정차·운행 정보 조건은 개별 문서 참조. [서울](services/README.md)의 실시간 도착 정보는 HTTPS 정상 응답과 서버 설정 전에는 꺼 둔다.
- OSM 기여자 표시와 ODbL 의무는 [기존 출처](SOURCES.md) 참조. 데이터베이스 파생물과 지도 출력의 배포 조건이 다르다. 역별 원본 도면, 3D 자료와 외부 사진의 상업적 재배포 권리는 별도 검토한다.

## 대안과 한계

- G공간정보센터 403 이후 [공식 카탈로그](https://api.plateauview.mlit.go.jp/datacatalog/plateau-datasets)에서 지하상가 자료 확보. VWorld 503 이후 공공데이터포털의 환승 이동경로 자료와 서울 승강기 현황 자료 확인. 동일 범위의 실내 좌표는 확보되지 않았다.
- Wheelmap 403 이후 OSM wheelchair 태그, 실내 태깅 표준과 Geofabrik 배포처 확인. 지역 단위 태그로 전체 접근성을 보장할 수 없다. 홍콩 CSDI는 포털 접근만 확인했다.
- Transitland 및 GTFS 문서 접근 제한 이후 Transitland 라이브러리와 GTFS Validator 저장소 확인. 운영기관의 유효한 피드를 확보하기 전에는 경로 엔진을 대체하지 않는다.
- Wikimedia 자료와 Mapillary, KartaView, YouTube의 영상·사진은 개별 이용 허가가 있어야 복원 입력으로 사용한다. 이번 배포에는 외부 영상과 사진 원본을 포함하지 않는다.

## 배포

[GitHub Pages 제한](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)에 따라 상거래나 상용 SaaS가 주목적인 서비스로 전환하기 전에 별도 호스팅을 마련한다. 현재 주소는 프리뷰다. python bundle.py NEW_DIRECTORY 로 새 디렉터리에 정적 검수본을 만든다. 서버 모듈, 비밀값과 테스트를 제외한다. 기존 /station/asia/ 경로와 하위 서비스워커를 유지한다. [Cloudflare Pages 제한](https://developers.cloudflare.com/pages/platform/limits/)을 기준으로 파일 수와 개별 크기를 검사한다. 계정 연결·도메인 선택·권리 확인 전에는 이전하거나 과금하지 않는다. 호스트 변경 시 기존 설치와 로컬 저장은 자동 이전되지 않는다.

## 오픈소스 검토

저장소 라이선스와 실제로 묶어서 배포하는 의존성, 모델, 학습 자료의 권리는 구분한다. 아래는 조회한 소스 기준이며 Tesseract.js 외 라이브러리는 이번 웹 번들에 추가하지 않았다.

|프로젝트|확인한 라이선스|판단|
|---|---|---|
|COLMAP|BSD 3-Clause|의존성 확인 및 촬영 허가 필요|
|Nerfstudio|Apache-2.0|허가된 다중 시점 촬영 필요|
|Open3D|MIT|향후 점군 정합 검토|
|Meshroom|MPL-2.0|수정 파일 공개 의무 및 AliceVision 검토|
|Blender|GPL|별도 제작 도구 후보|
|Tesseract.js|Apache-2.0|기존 엔진 확장|
|PaddleOCR, OpenCV, MediaPipe|Apache-2.0|추가 모델과 모바일 성능 별도 검토|
|ONNX Runtime|MIT|모델별 권리 검토 필요|
|OpenTripPlanner|LGPL-3.0-or-later|서버 운영과 피드 검토 필요|
|MOTIS, Valhalla|MIT|대중교통·보행 경로 비교 후보|
|GTFS Validator, GraphHopper|Apache-2.0|데이터 검증과 보행 비교 후보|
