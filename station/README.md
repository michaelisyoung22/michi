# Michi Station

[웹앱 열기](https://michaelisyoung22.github.io/michi/station/) · [수록 범위 CSV](coverage.csv)

서울·수도권 지하철에서 내린 뒤 이용하는 길찾기 도구입니다. 한국어, 영어, 일본어, 중국어 간체를 지원합니다. 역의 실제 표지와 현장 직원 안내를 우선하세요. 이 자료로 비상 대피, 무단차 접근, 엘리베이터 가동 여부나 열차 도착 시각을 보장할 수 없습니다.

## 사용하는 방법

1. 역이나 관광지를 검색합니다. 위치 권한은 주변 역을 찾을 때만 허용하면 됩니다.
2. 현재 승강장과 다음 역 방면, 문 번호를 입력합니다. 스크린도어를 바라볼 때 오른쪽 문 번호를 확인하면 좌우 방향을 함께 표시합니다.
3. 이동 중에는 **위치 보정**을 누릅니다. 다른 문 번호나 확인한 층, 출구를 입력하거나 승강기 스티커 번호를 대조합니다. 기기 번호는 여러 층에 걸쳐 있으므로 반드시 현재 층과 현장 표지를 함께 확인하세요.
4. 환승 중 방향이 다르면 현재 하차한 역을 다시 지정합니다. 다른 역으로 이동한 경우 기존 목적지를 유지합니다. 자동 실내 추적 기능은 없습니다.
5. 지구본에서 언어를 선택하고 설정에서 음성을 시험합니다. 음성 지원은 기기와 브라우저의 해당 언어 음성 설치 상태에 따라 다릅니다. 원본 도면과 역무원에게 보여 주는 요청 카드는 한국어 원문을 유지합니다.

## GTX-A와 건물 길찾기

[서울역 GTX-A → KTX](https://michaelisyoung22.github.io/michi/station/?gtx=0150&hub=3&run=1) · [동탄역 GTX-A → SRT](https://michaelisyoung22.github.io/michi/station/?gtx=0011&hub=dt&run=1) · [경부·영동선](https://michaelisyoung22.github.io/michi/station/?station=0329&hub=bus&run=1) · [호남선](https://michaelisyoung22.github.io/michi/station/?station=0329&hub=89&run=1)

[서울역 1호선 전용통로](https://michaelisyoung22.github.io/michi/station/?gtx=0150&to=0151&via=passage&run=1) · [서울역 1호선 엘리베이터 경로](https://michaelisyoung22.github.io/michi/station/?gtx=0150&to=0151&via=lift&run=1) · [서울교통공사 운행도 보기](https://michaelisyoung22.github.io/michi/station/?station=0150&line=4&live=1)

출발 승강장과 방면을 맞춘 후 역의 연결시설에서 목적지를 고르세요. 137개 역에서 연결시설 250건을 고를 수 있습니다. 연천역은 승강기 관리번호와 출구 표지로 찾는 경로 4건을 별도로 제공합니다. [추가 자료와 이용 범위](SOURCES.md)에서 환승, 건물 및 기기 내 숫자 인식의 적용 범위를 볼 수 있습니다.

## Data coverage

The public files are a snapshot. Open the source panel in the app, or check each station in [coverage.csv](coverage.csv). Counts refer to this build, not to a complete inventory of the Seoul network.

- 655 station entries, 24 line groups, 3,003 numbered exits with coordinates at 653 stations. Yeoncheon uses four signed exits with lift IDs. Incheon Airport Terminal 2 uses signs to the transportation center. Do not infer unrecorded exits.
- 277 original station drawings at 240 stations. The 3D interior is a procedural, first-person illustration. Structural details and tenant locations are not surveyed. A schematic is not a measured floor plan.
- 557 station, line and direction combinations across 250 stations have links between platform doors and facilities. Coverage varies by facility, platform and direction. An unlisted connection is unknown. Observed-floor mode is a preview based on the levels entered by the user.
- 265 stations have at least one connected pair of exits in the local passage data. Connections are approximate and are not proof of accessibility.
- Outdoor models are based on projected roads and building outlines, with inferred materials and signs. The shop layer contains points of interest, not verified storefront positions or opening hours. Ten exits have no nearby building geometry in the model. The Street View link opens a separate service, subject to its coverage.
- Train animation uses confirmed station board readings, a user-entered countdown or an opt-in demo. There is no automatic train feed. The independent Seoul Metro live map is available in the app and via an external link. Camera images for number recognition are processed on device. GPS is not used to guess indoor floors. The app does not send GPS fixes, door numbers or preferences to an application server. External maps, device speech services and the hosting service have their own privacy practices.

## Source acknowledgements

- [서울교통공사 역 안내도](https://data.seoul.go.kr/dataList/OA-11984/S/1/datasetView.do), [승강장 구조](https://data.seoul.go.kr/dataList/OA-13305/F/1/datasetView.do), [승강기](https://data.seoul.go.kr/dataList/OA-12514/S/1/datasetView.do), [9호선 2·3단계 엘리베이터](https://data.seoul.go.kr/dataList/OA-22464/F/1/datasetView.do), [에스컬레이터](https://data.seoul.go.kr/dataList/OA-22486/F/1/datasetView.do), [환승 위치](https://data.seoul.go.kr/dataList/OA-22521/F/1/datasetView.do), [시간표](https://data.seoul.go.kr/dataList/OA-22522/F/1/datasetView.do), [상가 임대 자료](https://data.seoul.go.kr/dataList/OA-12927/S/1/datasetView.do). Tenant records were filtered by the recorded lease period and reduced to line, unit and category. They do not establish current tenancy.
- [서울시](https://data.seoul.go.kr/), [서울 교통데이터](https://t-data.seoul.go.kr/), [서울시 지하통로](https://data.seoul.go.kr/dataList/OA-21213/S/1/datasetView.do), [Visit Seoul](https://english.visitseoul.net/), [K-Sub](https://www.k-sub.com/ko/), [K지하철](https://kjihacheol.com/fast-exit). Station exit and door references are simplified. Original sources and further links are available inside the app.
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via [Geofabrik](https://download.geofabrik.de/asia/south-korea.html). OSM-derived street geometry and points of interest in [areas](areas/) are available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Coordinates were transformed and rounded. See areas.js to resolve a station ID to its file.
- [GlobalBuildingAtlas](https://doi.org/10.5194/essd-17-6647-2025), Zhu et al. (2025), [GBA.LoD1](https://huggingface.co/datasets/zhu-xlab/GBA.LoD1), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). The separate supplemental building layer in heights.json is cropped, reprojected, simplified and rounded. This is a free, non-commercial preview. Commercial reuse of this layer is not authorized by that license.
- [Lucide](LUCIDE-LICENSE.txt), [Pretendard](font-license.txt). No endorsement by the operators or data providers is implied.

## Deployment

Static files live exclusively under the station directory. The install manifest and service worker are scoped to this subdirectory. No backend or embedded API keys are required. The cache stores the main app and previously requested maps when supported. Network access is required for the first load and uncached areas. Start from the public HTTPS link, or serve the repository root with a static HTTP server. Test examples are available for [stairs](https://michaelisyoung22.github.io/michi/station/?michi=stairs), [elevator](https://michaelisyoung22.github.io/michi/station/?michi=lift), [escalator](https://michaelisyoung22.github.io/michi/station/?michi=escalator), [turn](https://michaelisyoung22.github.io/michi/station/?michi=turn) and [Exit 6](https://michaelisyoung22.github.io/michi/station/?michi=exit6).


## 방면별 층 확인

[김포공항역 공항철도](https://michaelisyoung22.github.io/michi/station/?station=2513&line=A&exit=1&run=1)와 [9호선](https://michaelisyoung22.github.io/michi/station/?station=2513&line=9&exit=1&run=1)에서 ‘문 번호 입력’을 누르고 승강장에 적힌 다음 역을 고르세요. ‘방면으로 층 확인’은 문 번호를 입력하지 않아도 됩니다. 열차 행선지와 다음 역은 다를 수 있습니다. 3D 화면의 ‘예시’는 실내 위치 확인 전 상태입니다.

## 경로 검사

저장소의 station 폴더에서 `node test-routes.cjs`로 주요 환승, 방면별 승강장 층, 여러 언어와 이동 수단 조합을 검사할 수 있습니다. 이 검사는 데이터와 경로 생성 코드의 일관성을 확인합니다. 현장 실사와 각 열차의 운행 상태는 검사 범위에 포함되지 않습니다.

### 자동 음성 입력 (16k / 17s / 프리뷰 26)

입력칸 아래의 ‘자동 음성 입력’에서 설명을 읽고 ‘켜기’를 선택합니다. 브라우저의 마이크 사용 권한이 필요합니다. 같은 탭에서 입력칸을 열거나 다시 선택하면 항목을 읽고 3초 뒤 한 번 듣습니다. ‘중지’는 현재 시도만, ‘자동 입력 끄기’는 이후 자동 시작까지 끕니다. 인식이 끝나면 입력값을 듣고 확인하세요. 검색 결과, 출발 위치와 경로는 직접 선택해야 합니다.

- 예를 들어 ‘사 다시 이’, ‘엠 공 팔’, ‘공일공이 다시 칠공구’로 문 번호, 역 코드, 관리번호를 입력할 수 있습니다. 시간은 ‘삼십 초’ 또는 전광판 숫자 확인 칸에서 ‘이 분 삼십 초’로 말합니다.
- 자동 입력은 문자·숫자 편집 칸에만 적용합니다. 촬영, 사진 선택, 목록 선택, 경로 시작 버튼에는 적용하지 않습니다. 브라우저가 음성을 외부 서비스로 보낼 수 있습니다. 앱은 음성 녹음과 인식 기록을 별도로 저장하지 않습니다.
- 실기기 검수 시 HTTPS 브라우저에서 실제 마이크, VoiceOver 및 TalkBack 병행 사용과 권한 거부를 확인하세요. 자동화 검사는 브라우저 음성 API를 모의합니다.
- voice.js는 asia/voice.js와 동일하게 유지합니다. node test-voice-values.cjs, python voice-test.py, python welcome-test.py로 검사합니다.

### 핸즈프리 (16n / 17v / 프리뷰 29)

첫 화면에서 ‘핸즈프리’를 누르고 설명을 확인한 뒤 ‘켜기’를 선택합니다. 첫 안내 시작 3초 뒤에 인식을 요청하며 브라우저 마이크 권한이 필요합니다. 이후 지원 기기는 안내 도중에도 말할 수 있습니다. 중간 인식 결과는 읽기를 멈추고 최종 결과가 선택을 제안합니다. 동시 사용이 거부되면 안내 후 듣기를 시도합니다. 다른 앱으로 전환하거나, 직접 입력하거나, 화면의 다른 버튼을 터치하면 중단합니다. 마이크는 앱이 앞에 있을 때만 사용하며 새로고침 후에는 다시 켜야 합니다. 브라우저의 외부 음성 처리 및 네트워크가 필요할 수 있습니다.

- “서울역” → “일” → “확인” → “승강기” → “확인”. 호선, 열차 방면, 문 번호를 하나씩 선택한 뒤 “위치 설정”이라고 말합니다. 현장에서 확인한 내용만 입력하세요.
- “환승”, “1호선 시청 방면”, “출구”, “1번 출구”, “다시 듣기”, “다음”, “도움 요청” 등으로 화면에 있는 항목을 실행합니다. “확인” 또는 확인 단계의 1번 전에는 실행하지 않습니다. “취소”로 선택을 취소합니다.
- 역 선택 후에도 매 단계에서 번호 1~4로 화면에 표시한 항목을 고릅니다. 확인 안내가 들리면 1은 실행, 2는 취소입니다. 다른 항목이 있으면 5는 다음 목록, 6은 이전 목록입니다. 노선 번호와 선택 번호는 다를 수 있습니다. “4호선”은 실제 호선 이름이고 “4”는 현재 네 번째 항목입니다. 문 번호는 “사 다시 이”처럼 두 숫자를 함께 말하세요.
- 스피커 소리가 마이크에 들어가는 기기에서는 이어폰을 권장합니다. 반향 제거와 인식 품질은 기기마다 다릅니다. 화면의 위치와 방향을 확인하고 진행하세요.
- 검색 결과는 역명 위주로 읽고 동명이면 운영사 등으로 구분합니다. 번호가 보이면 “일”, “1번”, “하나”로 첫 결과를 선택하고 “확인”으로 결정하세요. 네 개씩 읽어 주는 목록은 “선택 일”, “선택 이”, “다음 목록”, “이전 목록”으로 탐색합니다. 검색어를 고칠 때는 “검색 서울역”처럼 말합니다. “핸즈프리 종료” 또는 “중지”로 끝냅니다. 무응답·인식 실패가 세 번 반복되거나 음성 권한이 거부되면 중단합니다.
- 해외판 예시 명령은 “Umeda”, “select one”, “confirm”, “find a lift”, “start”, “repeat”, “next”, “stop listening”입니다. 언어별 이용 가능 여부는 기기와 브라우저에 따라 다릅니다.
- 마이크 사용 승인, 운영체제 권한 창, 사진 촬영, 파일 선택, 외부 사이트는 이 기능으로 조작할 수 없습니다. 실제 측위나 장애물 감지 기능이 없습니다. 계단 없는 이동이 필요하면 직원과 동선을 확인하세요.
- 명령 패턴 해석은 [annyang v3.1.1](https://github.com/TalAter/annyang/blob/616fb0e9c4b7355ede19d5909cbcf7b6c9783cac/src/annyang.ts)에서 commandToRegExp와 관련 상수를 가져와 타입 표기만 제거했습니다. MIT 허가문을 hands.js와 asia/hands.js에 포함했습니다. 별도 인식 엔진을 중복 실행하지 않도록 브라우저의 음성 API는 한 곳에서 제어합니다.
- python hands-test.py와 python hands-test.py --numbers는 Chromium 모의 인식으로 검증합니다. 실제 마이크 환경과 화면 읽기 도구의 동시 사용은 별도 기기에서 검증해야 합니다.

음성 도중 응답 검사는 python interrupt-test.py, python interrupt-test.py --languages, python interrupt-test.py --fallback 으로 실행합니다. 중간 인식과 최종 인식, 권한 거부, 늦은 응답, 번호 페이지 변경을 브라우저에서 모의 검사합니다.
