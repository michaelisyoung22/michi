# Daytrip 개발 문서

Vite + Three.js 웹앱입니다. 서버 코드는 없고, 장소 자료는 `public/d/<번호>.json` 682개(0–681)를 필요할 때 받습니다.

## 폴더와 모듈

| 경로 | 역할 |
|---|---|
| `main.js` | 도시 화면, 시간·재생, 도시 선택, 공유 링크 수신 |
| `planner.js`, `share.js`, `imports.js` | 일정·지도(Leaflet)·찜·경비·백업, 공유 링크 해석, 도시 목록과 좌표 유틸 |
| `streetUI.js`, `flight.js` | 거리 화면 조작, 하강 카메라와 거리 장면 준비 |
| `store.js` | 장소 파일 받기와 압축 해제, 최근 24곳 메모리 캐시 |
| `places.js`, `city.js` | 장소 한 곳의 3D 장면 조립, 도시 화면 받침판 |
| `arch.js`, `temple.js`, `trees.js` | 일반 건물 외피, 동아시아 목조 건물, 나무 |
| `ground.js`, `surroundings.js` | 지면·도로·물·고가, 주변 2.6 km 지형과 타일 밖 시가지 |
| `streetscape.js`, `streetmodels.js` | 거리의 차·사람·가게·전봇대 배치와 부재 형상 |
| `landmarks.js`, `details.js`, `monuments.js` | 코드로 만든 구조물 모형 |
| `palace.js`, `dome.js`, `panorama.js` | 근정전, 도쿄 돔, 360° 사진 투영 |
| `contact.js`, `courtyard.js` | 화면 후처리, 거리 장면의 높이 격자 |
| `pwa.js`, `public/sw.js`, `public/manifest.webmanifest` | 설치 안내, 뒤로가기, 오프라인, 설치 정보와 `share_target` |
| `scripts/data.mjs` | `public/d`가 없을 때 배포 폴더에서 복사 |
| `vite.config.mjs` | 빌드 설정, 서비스 워커에 버전과 저장 목록 기록 |
| `public/d`, `public/t`, `public/icons` | 장소 자료(360° 사진 5장 포함), 아스팔트 재질, 아이콘 |
| `regions.json`, `atlas.json` | 도시별 장소 목록(번호 `n`), 도시 이름·나라 |
| `pipeline/`, `plan-swoops.mjs`, `rebuild.sh`, `repack.sh` | 장소 자료 생성 |
| `verify.mjs`, `verify-app.mjs` | 검사 |
| `old/`, `android/`, `dev/` | 이전 버전 모듈, APK 빌드, 개발용 촬영 화면 |

`daytrip-src/`에는 `public/d`가 없습니다. `npm run dev`, `npm run build`, `npm test` 앞에서 `scripts/data.mjs`가 `public/d`가 없으면 `../daytrip/d`를 복사합니다(있으면 덮어쓰지 않습니다). 자료를 다시 만들었다면 빌드 결과의 `daytrip/d`도 함께 갱신합니다.

## 좌표계

- 장소 좌표계: 원점은 장소의 위도·경도, X 동, Y 위, Z 남, 단위 m. 상세 타일은 600 × 400 m(x ±300, z ±200)이고, 저해상도 주변 지형은 2.6 × 2.6 km입니다.
- 높이: `ground(x,z) = 1 + 0.2 × dem`(쌍선형에 가까운 삼각형 보간). `dem` 격자는 10 m(61×41) 또는 5 m(121×81) 간격입니다.
- 화면에서는 장소 그룹을 1/150 또는 0.01배로 줄여 다섯 칸(`slots`)에 놓습니다.

## 장소 파일 형식

`pipeline/pack.py`의 딕셔너리 `o`가 정합니다. `dem`, `far`, `b`, `r`, `a`, `t`, `l`은 gzip + base64 JSON이며 `store.js`가 풉니다. 건물·길·영역·나무·선로 좌표는 0.1 m 정수입니다.

| 키 | 내용 |
|---|---|
| `v`, `n`, `name`, `cult`, `lat`, `lng` | 형식 번호(2), 장소 번호, 이름, 외피 양식 코드, 원점 |
| `dem` | 중심 표고 격자(0.2 m 단위) |
| `far` | `[50 m 간격 높이 53×53, 블록 [x,z,w,d,h](m)]` |
| `b` | 건물 `[높이, 바닥높이, 지붕모양, 지붕높이, 벽색, 지붕색, flag, 외곽선, 구멍…]` |
| `r` | 길 `[폭, 종류, x,z,…]`. 종류 0 차도, 1 보행자길, 2 보행로, 3 계단, 다리는 8×층을 더함 |
| `a` | 영역 `[종류, 고리…]`. 1 녹지, 2 물, 3 모래, 4 운동장, 5 숲, 6 광장, 7 다리, 8 부두 |
| `t`, `l` | 나무 `x,z,크기` 나열, 선로 `[다리 여부, x,z,…]` |
| `hero` | 주인공 건물 `[x,z,폭,깊이,높이,이름]` |
| `route` | 도착점 `[x, z, 시선x, 시선z, 뒤로 물러나는 거리, 길 폭]` |
| `tilt`, `mode` | 도착 시 고개 각도(°), `beach`·`street`·`hero`·`open` |
| `sw` | 하강 각도 `[기본, 360° 사진]`. `plan-swoops.mjs`가 기록 |
| `lev`, `wl` | 바다·큰 물 높이, 물 다각형별 높이(있을 때) |
| `m` | 실측 삼각형 `[개수, 좌표+색, 그룹 수, 'PLATEAU' 또는 'CSDI']`(있을 때) |
| `x`, `q`, `dome`, `s` | 360° 사진, 근정전 자료, 도쿄 돔, 이전 자료에서 옮긴 값(있을 때) |

`flag` 비트: 1 기념 건물, 2 창 없는 구조물, 4 창고·공장, 8 지붕만, 16 전통 전각, 32 건물 부분, 64 유리, 128 종교 건물.

## 도착 지점 정하는 법

1. `pack.py`의 `CAM` 표에 이름이 있으면 `(서는 위도, 경도, 바라볼 위도, 경도, 고개 각도)`를 씁니다. 서는 곳이 막혀 있으면 ±90 m 안에서 6 m 간격으로 가까운 빈 자리를 찾습니다. `mode`는 `hero`입니다.
2. 없으면 `plan()`이 길, 광장, 공원 위의 후보에 점수를 매깁니다. 해변 이름은 물이 보이는 방향(`beach`), 거리·시장 등은 벽이 이어지는 길 방향(`street`), 그 밖에는 주인공 건물이 잘 보이는 곳(`hero`), 모두 실패하면 트인 방향(`open`)입니다.
3. 기존 6곳(0, 38, 66, 174, 191, 193)은 `routes0.json`의 경로를 그대로 씁니다.
4. `plan-swoops.mjs`가 34°부터 각도를 바꿔 가며 카메라 경로가 지붕에 걸리지 않는 값을 찾아 `sw`에 씁니다. 음수는 도착점 바로 뒤가 막혀 높은 곳에서 수평 이동을 먼저 끝내는 경우입니다.

## 지점 추가

준비물: Python(numpy, scipy, shapely, Pillow)과 작업 폴더(기본 `/home/user/build`). 작업 폴더에는 `overpass.py`, `dem.py`, `list.txt`, `regions0.json`, `routes0.json`, `baked/`, `geo/`, `dem/`가 필요합니다. `list.txt`와 스크립트는 `pipeline/`에 포함되어 있습니다. `regions0.json`, `routes0.json`, `baked/`는 `pipeline/`에 없으므로 따로 보관해야 합니다.

1. `pipeline/list.txt` **맨 끝에** `이름;구역;위도;경도` 줄을 넣습니다. 기존 도시는 앞에 `+도시이름`, 새 도시는 `@이름|TITLE|나라|양식코드` 줄을 둡니다. 중간에 넣으면 번호가 밀립니다. 새 나라는 `planner.js`의 `MONEY`에 통화도 넣습니다.
2. `list.txt`와 `pipeline/*.py`를 작업 폴더에 복사합니다.
3. `geo/<k>.json`의 `k`는 새 목록 다음에 기존 220곳이 이어지는 순번입니다. 끝에 N곳을 더하면 **기존 220곳의 `geo` 파일(지금의 462–681)을 뒤에서부터 N씩 옮겨야** 합니다. 옮기지 않으면 새 지점이 기존 파일을 자기 자료로 씁니다.
4. 작업 폴더에서 `python3 overpass.py`(지도), `python3 dem.py`(지형)를 실행합니다.
5. `rebuild.sh`, `verify.mjs`에 고정된 개수 682를 새 수로 바꿉니다.
6. 저장소 폴더에서 `./rebuild.sh <작업 폴더>`를 실행합니다. 지도 → 자료 파일 → `regions.json`·`atlas.json` → 하강 각도 순입니다. `regions.py`와 `repack.sh`는 `/home/user/build` 경로가 고정되어 있습니다.

일부만 다시 만들 때는 `./repack.sh 3,17,240`처럼 번호를 줍니다. 다시 만든 파일에는 `sw`가 없으므로(기존 6곳 제외) 같은 번호로 `node plan-swoops.mjs 0/1 3,17,240`을 반드시 실행합니다.

## 검사

`npm test`(`verify.mjs`)는 682곳을 실제 렌더 코드로 세워 봅니다. 최근 결과: 지점 682곳, 도시·지역 60곳, 건물 245,912동 통과.

- 개수(682), 번호 중복, 도시당 5곳 이상, 좌표와 이름 항목
- 랜드마크 이름이 목록에 있는지, 출처 표기 문구, 공유 링크 해석
- 자료 이름 일치, 도착점이 타일 안, 시선·진입 거리, `sw` 존재
- 좌표의 유효성(표본), 하강 중 다시 떠오르지 않음, 도착 눈높이 1.2–2.4 m
- 거리 소품 존재, 장소당 삼각형 100만 미만

`npm run test:app`(`verify-app.mjs`)은 `dist/`를 `/michi/daytrip/` 경로로 띄워 휴대폰 크기의 Chromium(SwiftShader)으로 확인합니다. 주소를 인자로 주면 그 주소를 검사하고, `SHOTS=폴더`를 주면 화면을 저장합니다.

- 도시 이동, 거리 화면, 뒤로가기, 마지막 도시 기억
- 일정 탭, 가로 넘침, 백업 복원과 저장, HTML 이스케이프, 콘솔 오류
- 설치 정보와 아이콘, 공유 받기, 오프라인 재실행, 받지 않은 도시의 안내

두 검사 모두 실기기 성능, 화면 품질, 아이폰 Safari는 확인하지 않습니다.

## 서비스 워커

- 개발 서버에서는 등록하지 않습니다. 빌드 때 `vite.config.mjs`가 `dist/sw.js`의 `__BUILD__`, `__DATA__`, `__SHELL__`을 채웁니다.
- 캐시는 `daytrip-app-<빌드>`와 `daytrip-data-<자료>` 둘입니다. 페이지는 네트워크 우선, 그 밖의 파일과 `d/`는 저장본 우선입니다. 새 버전이 켜지면 이름이 다른 `daytrip-` 캐시를 지웁니다.
- `public/d`가 하나라도 바뀌면 자료 캐시 전체가 새로 시작됩니다.
- `__BUILD__`는 `dist/assets`와 `index.html`로만 계산합니다. 매니페스트, 아이콘, `public/t`만 바꾸면 앱 캐시 이름이 그대로라 옛 파일이 남을 수 있습니다.
- 같은 주소의 상위 앱 michi(`/michi/sw.js`)는 새 버전이 켜질 때 자기 것 외의 **모든 캐시를 지웁니다.** Daytrip 저장본이 사라져도 요청할 때 다시 받아 저장하지만, 그 전까지 오프라인에서는 열리지 않을 수 있습니다.

## 출처와 라이선스

앱 안의 출처 창(`index.html`, 360° 사진 항목은 `panorama.js`가 추가)과 [PALACE.md](PALACE.md), [PLATEAU.md](PLATEAU.md)가 기준입니다.

| 자료 | 용도 | 조건·표기 |
|---|---|---|
| [OpenStreetMap](https://www.openstreetmap.org/copyright) 기여자 | 건물·도로·물·나무, 배경 지도 | ODbL 1.0. 장소별 파생 데이터베이스도 ODbL |
| OpenFreeMap, 국토지리원(GSI) | 지도(기존 자료 포함) | 각 제공자 표기 |
| [Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) (Mapzen/Tilezen, AWS Open Data) | 지형 | 원자료 기관 표기 |
| [PLATEAU](https://www.mlit.go.jp/plateau/) (일본 국토교통성) | 일본 실측 건물 | [이용 규약](https://www.mlit.go.jp/plateau/site-policy/), 가공 표기. 타일 목록은 PLATEAU.md |
| [홍콩 CSDI](https://portal.csdi.gov.hk/), Lands Department | 홍콩 실측 건물 | © The Government of the Hong Kong SAR, [이용 조건](https://portal.csdi.gov.hk/csdi-webpage/doc/TNC) |
| [3D東京ドーム](https://sketchfab.com/3d-models/3d-9aa9f785bb5a4972927e9401ebd7485c), koshikawa | 도쿄 돔 | CC BY 4.0, 일부 제외·조정 |
| 국가유산청(2023) 경복궁 근정전·근정문 및 행각, [Hwanhui02 웹 변환본](https://github.com/Hwanhui02/palace-of-time) | 근정전 일대 | 공공누리 제1유형, 축소·재배치 |
| Irvin Chen / Panoramax | 360° 사진 5곳 | CC BY-SA 4.0, 해상도 조정 |
| [Poly Haven](https://polyhaven.com/license) asphalt_02 | 노면 재질 | CC0 |
| Overture Maps, Microsoft Building Footprints, East Asian Buildings | 기존 220곳의 일부 높이·주변 블록 | CC BY 4.0, 각 제공자 표기 |
