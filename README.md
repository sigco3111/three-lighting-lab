# 광원 연구실 · Three Lighting Lab

게임의 3D 장면에서 어떤 빛이 어울리는지 시험하고, 선택한 연출을 Three.js로 가져갈 수 있는 웹 데모입니다. v1.0에는 인물·영화·도시·제품 조명이 각각 9종씩, 모두 36종 들어 있습니다. 같은 장면과 카메라에서 적용 전후를 비교하고, 강도·방향·색상을 바꾼 뒤 설정 코드나 조명 모듈을 내려받을 수 있습니다.

**[공개 데모 열기](https://sigco3111.github.io/three-lighting-lab/)** · [조명 모듈](lighting.mjs) · [에셋 출처](ASSETS.md)

## 한눈에 보기

| 기능 | 할 수 있는 일 |
| --- | --- |
| 조명 카탈로그 | 네 분류의 36개 프리셋을 골라 실제 3D 피사체에서 확인 |
| 적용 전후 | 모델과 카메라를 고정한 채 조명 효과와 데모의 보정이 만드는 차이 비교 |
| 실시간 조절 | 강도·방향·색상 조절, 프리셋 기본값 복원, 번개 수동 재생 |
| 게임 연동 | 설정 코드 복사, 단일 ES 모듈 다운로드, 기존 씬·렌더 루프에서 재사용 |
| 접근성 | 모바일 프리셋 선택, 동작 줄이기 설정, WebGL2를 못 쓸 때 정지 이미지와 설정 코드 |

**목차:** [실제 실행 화면](#실제-실행-화면) · [데모 사용법](#데모-사용법) · [설치와 실행](#설치와-실행) · [구현된 시스템 상세](#구현된-시스템-상세) · [기술 상세](#기술-상세) · [검증 상태](#검증-상태) · [알려진 한계](#알려진-한계) · [라이선스와 크레딧](#라이선스와-크레딧)

## 실제 실행 화면

공개 GitHub Pages의 WebGL2 화면에서 직접 캡처했습니다. 아래 인물 사진 두 장은 카메라와 구도를 그대로 두고 효과만 껐다 켠 비교입니다.

| 적용 전 | 적용 후 |
| --- | --- |
| [![나뭇잎 사이 햇빛 적용 전: 은은한 기본 조명 아래 대리석 흉상과 양치식물](lab-leaf-off.jpg)](lab-leaf-off.jpg) | [![나뭇잎 사이 햇빛 적용 후: 흉상과 배경 벽 위에 드러난 잎 그림자](lab-leaf-on.jpg)](lab-leaf-on.jpg) |

**영화 · [촛불](https://sigco3111.github.io/three-lighting-lab/#candlelight)**

![황동 촛대의 불꽃이 화병과 바닥의 표면을 비추는 영화 장면](lab-candle-on.jpg)

**도시 · [빗속 헤드라이트](https://sigco3111.github.io/three-lighting-lab/#rain-headlights)**

![정면의 차량 두 헤드라이트와 젖은 골목의 반사 띠, 빗줄기](lab-rain-on.jpg)

**제품 · [황금빛 투과광](https://sigco3111.github.io/three-lighting-lab/#gold-transmission)**

![호박색 액체를 담은 유리병과 대리석 받침대 뒤에서 비추는 따뜻한 빛](lab-glass-on.jpg)

## 데모 사용법

1. **프리셋 목록**에서 조명을 고릅니다. 좁은 화면에서는 미리보기 아래의 선택 메뉴를 쓸 수 있습니다. 주소의 `#프리셋-ID`를 공유하면 같은 프리셋이 열립니다.
2. **적용 전 / 적용 후**를 눌러 비교합니다. 같은 프리셋에서는 모델과 카메라를 고정합니다. 배경·안개·기본광까지 별도 보정하는 프리셋은 적용 전으로 돌아가면 기준값으로 복원됩니다.
3. **강도**(`0~175%`, 5%p씩), **방향**(`−90°~90°`, 5°씩), **색상**을 조절합니다. 색상은 주광과 연동된 효과에 적용되며 일부 보조광은 원래 색을 유지합니다. **초기화**는 프리셋 기본색, 강도 `100%`, 방향 `0°`, 적용 후 상태를 복원합니다.
4. **번개 재생**은 번개 프리셋을 켜고 장면이 준비된 상태에서만 작동합니다. 프리셋 선택만으로 반복 점멸하지 않습니다.
5. **설정 코드 복사**로 현재 ID·강도·방향·색을 옮기고 **모듈 받기**로 `lighting.mjs`를 받습니다. 브라우저가 클립보드 쓰기를 허용하지 않으면 선택된 텍스트 상자가 열립니다.

## 설치와 실행

이 데모에는 패키지 설치나 빌드가 필요 없습니다. 로컬에서 확인할 때는 저장소 루트에서 정적 서버를 실행하세요.

```sh
git clone https://github.com/sigco3111/three-lighting-lab.git
cd three-lighting-lab
python -m http.server 8000
```

`http://localhost:8000/`을 엽니다. ES 모듈과 GLB/텍스처를 로드하므로 `file://`로 HTML을 직접 열지 않습니다. 모듈 테스트는 `node --test lighting.test.mjs`로 실행합니다.

## 구현된 시스템 상세

### 1. 프리셋과 데모 장면

`PRESETS`가 화면의 목록, 순서, 한국어·영어 이름, 기본색, 설명, 효과 기법, 애니메이션 여부를 결정합니다. 기존 8개 프리셋 ID는 v1.0에서도 동일합니다. 프리셋을 바꾸면 강도·방향·색이 선택한 프리셋의 기본값으로 돌아갑니다. 저장하는 것은 URL의 선택 ID뿐이며, 미등록 ID나 빈 해시는 첫 프리셋(`sunset-rim`)을 엽니다.

| 분류 | 기본 장면 | 다른 장면을 쓰는 프리셋 |
| --- | --- | --- |
| 인물 | 대리석 흉상 스튜디오 | `dappled-sun`: 양치식물과 흉상 |
| 영화 | 세라믹 화병과 창이 있는 실내 | `candlelight`: 황동 촛대와 화병 · `eye-slit`: 흉상 |
| 도시 | 상가 골목, 간판, 아스팔트, 차량 | `rain-headlights`: 차가 카메라를 향한 골목 |
| 제품 | 앰버 유리병과 대리석 받침대 | `high-key`, `star-glint`: 빈티지 카메라 |

### 2. 비교 모드와 기본광 보정

- 새 프리셋을 열 때 해당 장면과 구도를 준비합니다. 같은 프리셋의 적용 전후 토글은 그 카메라를 움직이지 않습니다.
- 조명 모듈은 자체 그룹만 표시하거나 숨깁니다. 별도로 데모의 `configureGrade`가 기본광·환경광·벽색·안개 등을 프리셋에 맞게 조율합니다. 적용 전과 강도 `0`에서는 이 보정의 가중치가 `0`입니다. 효과의 강도는 데모에서 `1.75`까지 올라가도 보정 가중치는 `1`에서 더 늘지 않습니다.
- 예를 들어 `dappled-sun`의 최대 보정에서 기존 반구 조명은 원래 강도의 `0.49`, 다른 기본광은 `0.26`을 사용합니다. `gold-transmission`의 유리병 액체 발광은 적용 전 `0.11`에서 최대 보정 시 `0.72`가 됩니다. 환경광 보정·액체 재질·배경 보정은 데모 코드의 동작이며, `lighting.mjs`만 가져가면 따라오지 않습니다.

### 3. 36개 프리셋

| 구분 | 프리셋 · ID | 구현 |
| --- | --- | --- |
| 인물 | [노을 역광](https://sigco3111.github.io/three-lighting-lab/#sunset-rim) · `sunset-rim` | 실루엣 뒤에서 비추는 스포트라이트 |
| 인물 | [강한 측광](https://sigco3111.github.io/three-lighting-lab/#hard-side) · `hard-side` | 좁은 측면 키와 단단한 그림자 |
| 인물 | [투톤 네온](https://sigco3111.github.io/three-lighting-lab/#two-tone-neon) · `two-tone-neon` | 서로 다른 색의 교차 조명 |
| 인물 | [부드러운 확산광](https://sigco3111.github.io/three-lighting-lab/#soft-diffused) · `soft-diffused` | 넓게 퍼지는 키, 필과 부드러운 접촉 그림자 |
| 인물 | [렘브란트 조명](https://sigco3111.github.io/three-lighting-lab/#rembrandt) · `rembrandt` | 비스듬한 키 라이트와 약한 필 라이트 |
| 인물 | [탑라이트](https://sigco3111.github.io/three-lighting-lab/#overhead) · `overhead` | 수직에 가까운 스포트와 바닥 빛 웅덩이 |
| 인물 | [푸른 달빛](https://sigco3111.github.io/three-lighting-lab/#blue-moon) · `blue-moon` | 냉색 측면 키와 낮은 필 |
| 인물 | [블라인드 그림자](https://sigco3111.github.io/three-lighting-lab/#blind-shadows) · `blind-shadows` | 스포트 투영 마스크로 표면에 줄무늬 투영 |
| 인물 | [나뭇잎 사이 햇빛](https://sigco3111.github.io/three-lighting-lab/#dappled-sun) · `dappled-sun` | 절차적 잎 그림자 투영 마스크 |
| 영화 | [창으로 드는 빛줄기](https://sigco3111.github.io/three-lighting-lab/#window-shafts) · `window-shafts` | 두 면을 교차한 가벼운 빛줄기 셰이더 |
| 영화 | [호박색 림라이트](https://sigco3111.github.io/three-lighting-lab/#amber-rim) · `amber-rim` | 후방 림과 좁은 가장자리 조명 |
| 영화 | [짙은 붉은 조명](https://sigco3111.github.io/three-lighting-lab/#deep-red-wash) · `deep-red-wash` | 적색 키와 넓은 반사광 |
| 영화 | [촛불](https://sigco3111.github.io/three-lighting-lab/#candlelight) · `candlelight` | 부드럽게 흔들리는 점광원과 불꽃 빌보드 |
| 영화 | [눈가를 가르는 빛](https://sigco3111.github.io/three-lighting-lab/#eye-slit) · `eye-slit` | 얇은 수평 슬릿을 실제 표면에 투영 |
| 영화 | [푸른 연무](https://sigco3111.github.io/three-lighting-lab/#blue-haze) · `blue-haze` | 깊이가 다른 반투명 산란 평면과 냉색 키 |
| 영화 | [녹색 형광등](https://sigco3111.github.io/three-lighting-lab/#green-fluorescent) · `green-fluorescent` | 긴 발광 튜브와 세 점광원 |
| 영화 | [물결 빛무늬](https://sigco3111.github.io/three-lighting-lab/#water-caustics) · `water-caustics` | 바닥 평면에 그리는 절차적 패턴 |
| 영화 | [수평 플레어](https://sigco3111.github.io/three-lighting-lab/#anamorphic-flare) · `anamorphic-flare` | 카메라를 향한 분리형 렌즈 플레어 |
| 도시 | [파스텔 해돋이](https://sigco3111.github.io/three-lighting-lab/#pastel-sunrise) · `pastel-sunrise` | 낮은 방향광과 연한 여명 그라데이션 |
| 도시 | [한낮의 직사광](https://sigco3111.github.io/three-lighting-lab/#midday-sun) · `midday-sun` | 그림자 맵을 쓰는 높은 방향광 |
| 도시 | [붉은 석양](https://sigco3111.github.io/three-lighting-lab/#fiery-sunset) · `fiery-sunset` | 낮은 방향광과 태양 원반 |
| 도시 | [해 진 뒤 푸른빛](https://sigco3111.github.io/three-lighting-lab/#blue-hour) · `blue-hour` | 차가운 채움광과 따뜻한 가로등 |
| 도시 | [젖은 도로의 네온](https://sigco3111.github.io/three-lighting-lab/#wet-neon) · `wet-neon` | 포인트 라이트와 노면 반사 근사 |
| 도시 | [차량 빛 궤적](https://sigco3111.github.io/three-lighting-lab/#traffic-trails) · `traffic-trails` | 깊이 있는 곡선 궤적과 노면 반사 근사 |
| 도시 | [안개 속 가로등](https://sigco3111.github.io/three-lighting-lab/#fog-streetlights) · `fog-streetlights` | 깊이별 헤일로와 바닥 스포트 |
| 도시 | [번개](https://sigco3111.github.io/three-lighting-lab/#lightning) · `lightning` | 수동 단발 점등과 분기 선분 |
| 도시 | [빗속 헤드라이트](https://sigco3111.github.io/three-lighting-lab/#rain-headlights) · `rain-headlights` | 두 헤드라이트, 반사 띠와 움직이는 빗줄기 |
| 제품 | [하이키](https://sigco3111.github.io/three-lighting-lab/#high-key) · `high-key` | 키·필·림 3점 조명 |
| 제품 | [로우키](https://sigco3111.github.io/three-lighting-lab/#low-key) · `low-key` | 좁은 림 두 개와 낮은 정면광 |
| 제품 | [황금빛 투과광](https://sigco3111.github.io/three-lighting-lab/#gold-transmission) · `gold-transmission` | 투과 재질에 맞춘 후방광과 접지 빛 |
| 제품 | [프리즘 무지개](https://sigco3111.github.io/three-lighting-lab/#prism-dispersion) · `prism-dispersion` | 절차적 스펙트럼 띠와 분리된 색의 조명 |
| 제품 | [별 모양 반짝임](https://sigco3111.github.io/three-lighting-lab/#star-glint) · `star-glint` | 카메라를 향하는 빌보드 셰이더 |
| 제품 | [사선의 강한 그림자](https://sigco3111.github.io/three-lighting-lab/#hard-diagonal) · `hard-diagonal` | 그림자 맵이 켜진 좁은 사선 키 |
| 제품 | [붉은 후광](https://sigco3111.github.io/three-lighting-lab/#red-halo) · `red-halo` | 뒤쪽 원형 헤일로와 적색 림 |
| 제품 | [푸른 하부 조명](https://sigco3111.github.io/three-lighting-lab/#blue-underlight) · `blue-underlight` | 낮은 점광원과 바닥 원형 발광 근사 |
| 제품 | [황금빛 보케](https://sigco3111.github.io/three-lighting-lab/#gold-bokeh) · `gold-bokeh` | 깊이가 다른 반투명 보케 빌보드 |

### 4. 동작과 접근성

- 자동 애니메이션은 `water-caustics`, `wet-neon`, `star-glint`, `candlelight`, `blue-haze`, `anamorphic-flare`, `rain-headlights`의 7종입니다. `prefers-reduced-motion`을 켜면 셰이더의 시간값을 `0`으로 고정하고 촛불 강도 진동을 멈춥니다.
- 번개는 `trigger()`를 호출할 때 한 번 작동합니다. 조도 배수는 평상시 `0.39`; 시작 후 `1.65초` 미만 구간은 일반 모드에서 `exp(−2.65 × 경과 초)`, 동작 줄이기 모드에서 `0.65`입니다. 데모는 한 번 누른 뒤 `1.7초` 동안 다시 재생하지 않습니다.
- WebGL2를 얻지 못하거나 컨텍스트를 잃으면 노을 역광 예시 이미지를 보여 줍니다. 적용 전후와 조절은 비활성화하지만 목록, 설명, 코드 복사, 모듈 다운로드는 남습니다. 장면 파일 로드 실패는 정지 이미지 대체와 별개로 오류를 표시하고 프리셋 재선택으로 다시 요청할 수 있게 합니다.

## 기술 상세

### 파일 구성

| 파일 | 역할 |
| --- | --- |
| [`index.html`](index.html) | 한국어 화면, 반응형 레이아웃, 컨트롤, 노을 역광 대체 이미지 |
| [`demo.mjs`](demo.mjs) | UI/URL 상태, 조명 재생, WebGL 렌더 루프, 클립보드, 장면 전환 및 대체 화면 |
| [`scenes.mjs`](scenes.mjs) | 9개 데모 장면 변형, GLB·텍스처 로드, 카메라 배치, 환경광·안개·재질 보정 |
| [`lighting.mjs`](lighting.mjs) | 36개 프리셋과 조명 객체 생성, 효과 셰이더, 갱신·해제 API |
| [`lighting.test.mjs`](lighting.test.mjs) | ID/분류, 상태 변경, 트리와 자원 해제 동작을 테스트하는 Node 테스트 |
| [`three-vendor.mjs`](three-vendor.mjs), [`gltf-loader.mjs`](gltf-loader.mjs) | 저장소에서 함께 제공하는 Three.js와 GLTFLoader `0.183.2` |
| [`assets/`](assets/), [`ASSETS.md`](ASSETS.md), [`credits.html`](credits.html) | GLB·WebP·색상표, 파일별 출처와 개조 내역, 웹 데모의 크레딧 화면 |
| `lab-ko.ttf`, `preview.jpg` | 한국어 글꼴 서브셋과 WebGL2 대체 이미지 |

### 렌더링과 씬 로딩

- HTML·CSS·JavaScript ES modules, Three.js r183, WebGL2 캔버스 1개로 동작합니다. 데모는 `SRGBColorSpace`, `ACESFilmicToneMapping`, 노출 `1.07`, `PCFShadowMap`을 씁니다. 카메라의 기본 시야각은 `38°`, 근·원 클리핑은 `0.1`·`100`입니다. 뷰포트 가로세로비가 `1.55` 미만이면 장면의 모바일 시야각으로 바꿉니다.
- `ResizeObserver`가 실제 뷰포트 크기를 전달합니다. 너비 `600px` 미만이면 픽셀 비율 최대 `1.35`, 그 이상이면 최대 `1.65`입니다. 프레임 콜백은 유지하지만 숨겨진 문서와 로딩 중에는 그리지 않습니다. 정적 프리셋은 변경이 있을 때만 다시 그리고, 활성 애니메이션이나 수동 번개 재생 중에는 연속으로 그립니다.
- 프리셋에서 장면 키를 정한 뒤 필요한 GLB와 텍스처만 가져옵니다. 장면, GLB, 텍스처는 각각 캐시합니다. 같은 장면을 다시 고르면 기존 장면을 재사용하고, 실패한 로드는 캐시에서 지워 재선택할 수 있습니다. 로딩 중 빠르게 선택을 바꿔도 선택 번호가 현재 번호와 맞아야 새 장면이 표시됩니다.
- 제품 데모의 투과광은 `MeshPhysicalMaterial` 유리 껍질(`transmission: .95`, `thickness: .26`, `ior: 1.46`)과 별도 액체 재질, 후방 조명의 조합입니다. 빗속 헤드라이트 좌표는 차량 배치를 적용한 후 모델 로컬 좌표를 월드 좌표로 바꿔 구합니다.

### 효과 계산과 자원 수명

| 기법 | 코드의 구현 |
| --- | --- |
| 방향과 강도 | 피벗의 Y 회전은 `angle × π / 180`. 기본 광량에 강도 배수를 곱합니다. 주광에 연결된 색만 입력으로 바뀝니다. |
| 투영 마스크 | 잎·슬릿·블라인드는 `128×128` RGBA `DataTexture`를 생성해 스포트라이트의 `map`에 연결합니다. 잎 무늬는 시드 `2139`에서 만든 68개 타원으로 재현합니다. |
| 그림자 | 공용 그림자 설정의 맵은 `1024×1024`, `normalBias=.021`, `bias=−.00018`입니다. 렘브란트는 별도로 `512×512`와 자체 바이어스를 씁니다. |
| 빛줄기 | 두 끝점의 중점에 폭 `2.30`인 두 평면을 교차 배치합니다. 길이는 두 점 사이 거리이며 셰이더가 가장자리와 양 끝을 페이드합니다. |
| 물결 무늬 | UV를 `15`배 타일링하고 주변 3×3 셀에서 가까운 두 거리를 구합니다. `exp(−13 × abs(b−a))`로 경계를 밝힙니다. 바닥 평면이 기본이고 `backdrop: true`로 배경 평면을 추가합니다. |
| 빌보드·궤적 | 카메라 월드 회전을 피벗 로컬 기준으로 변환해 불꽃·글린트 등 빌보드가 카메라를 향하게 합니다. 차량 궤적은 Catmull–Rom 곡선을 따른 튜브입니다. |
| 제거 | `dispose()`가 부모에서 효과 그룹을 떼고 자체 그림자 맵, 마스크 텍스처, 지오메트리, 재질을 해제합니다. 재호출해도 추가 작업을 하지 않으며 기존 씬의 형제 객체는 남습니다. |

### 게임에 붙이기

`lighting.mjs`는 자체적으로 Three.js를 불러오거나 렌더러를 만들지 않습니다. 기존 게임의 `THREE`와 `Scene` 또는 `Group`을 전달하세요. 기준은 +Y가 위, +Z가 일반적인 정면이며, 원점 기본값은 `[0, 0, 0]`입니다. 장면 좌표나 스케일이 다르면 부모 그룹 또는 원점을 조정하세요.

```js
import * as THREE from 'three';
import { createLightingPreset, PRESETS } from './lighting.mjs';

const fx = createLightingPreset(THREE, scene, 'sunset-rim', {
  origin: [0, 0, 0],
  color: '#ff9755',
  strength: 1,
  angle: 0,
});

// 게임의 기존 렌더 루프에서, 렌더하기 전에 호출:
fx.update(elapsedSeconds, camera);
renderer.render(scene, camera);

// 효과만 잠시 숨기기:
fx.configure({ enabled: false });
// 장면을 떠날 때 리소스 해제:
fx.dispose();
```

| API | 동작 |
| --- | --- |
| `PRESETS` | ID, 이름, 분류, 기본 색상, 설명을 제공하는 읽기 전용 배열 |
| `createLightingPreset(THREE, parent, id, options)` | 독립 그룹을 만들고 부모에 붙입니다. 알 수 없는 ID는 `RangeError`가 납니다. |
| `fx.configure({enabled, strength, angle, color, reducedMotion})` | 기본값은 `true`, `1`, `0`, 프리셋 기본 색상, `false`. 모듈 강도 범위는 0~2, 방향은 Y축 기준 −180°~180°, 색상은 `#RRGGBB`. |
| `fx.update(elapsedSeconds, camera)` | 시간값을 갱신합니다. 별·불꽃·플레어와 같은 효과의 빌보드가 카메라를 향하도록 카메라를 전달합니다. |
| `fx.trigger()` | `lightning`이 켜져 있을 때만 단발 점등을 시작합니다. 게임의 사용자 입력이나 연출 이벤트에서 호출하세요. |
| `fx.dispose()` | 이 효과의 메시, 재질, 투영 맵과 그림자 리소스를 해제하고 부모에서 제거합니다. 기존 장면의 모델과 조명은 건드리지 않습니다. |

- 그림자·투영 계열은 렌더러의 `shadowMap.enabled`, 모델의 `castShadow`/`receiveShadow`, 빛 방향과 스케일을 확인하세요. 데모와 다른 배경이나 필 라이트는 같은 효과의 대비를 바꿉니다.
- `window-shafts`의 `beamStart`/`beamEnd`, `candlelight`의 `flamePosition`, `eye-slit`의 `eyeTarget`, `anamorphic-flare`의 `flareAt`, `star-glint`의 `glints`, `rain-headlights`의 `headlights`는 피사체 배치에 맞춰 전달합니다.
- 사운드, 계정, 서버 API, 게임 저장은 없습니다. 데모의 프리셋 선택은 URL 해시에만 남고 세부 설정은 메모리에 있습니다. GitHub Pages가 HTML·모듈·에셋·폰트 등 정적 파일을 제공합니다.

## 검증 상태

| 확인 항목 | 결과 |
| --- | --- |
| 모듈 테스트 (2026-12-20) | `node --test lighting.test.mjs` 37개 통과. 36종의 생성, 독립 그룹·원점, 강도 0, 색상·회전, 켜기/끄기, 해제와 기존 객체 보존을 확인했습니다. |
| 공개 데모, 데스크톱 Chromium (2026-12-20) | 36개 전부 선택, URL 해시, WebGL2 캔버스, 적용 전후 상태를 확인했습니다. 해당 순회의 콘솔 오류·HTTP 오류 응답은 없었습니다. 대표 4종을 화면으로 확인해 이 문서에 캡처를 넣었습니다. |
| 컨트롤과 내보내기 | 번개 재생 버튼의 활성 조건, 강도 `155%`·방향 `35°`·색 변경이 복사된 코드에 반영되는지, 초기값 복원 및 `lighting.mjs` 다운로드를 확인했습니다. |
| 모바일 폭과 대체 화면 | 390px 터치 에뮬레이션에서 URL로 장면 열기, 적용 전 터치, 프리셋 선택, 가로 넘침 없음을 확인했습니다. 320px에서 WebGL2를 끄고 정지 이미지·비활성 3D 제어·사용 가능한 설정 복사 버튼을 확인했습니다. |
| 확인하지 않은 항목 | 실제 iPhone Safari, 하드웨어별 프레임률, 모든 프리셋과 타 프로젝트의 시각적 일치, WebGL 컨텍스트 복원 및 클립보드 실패 경로의 실기기 동작은 확인하지 않았습니다. |

## 알려진 한계

- 반사 띠, 연무, 빛줄기, 빗줄기, 보케, 스펙트럼 띠는 장면용 시각적 근사입니다. 광선 추적, 실제 체적 산란, 임의 메시의 물리적 프리즘 분산을 계산하지 않습니다.
- `gold-transmission`은 불투명 메시를 유리로 바꾸지 않습니다. 자체 장면에서는 투과 재질과 환경광을 따로 구성해야 합니다.
- 효과를 단독으로 옮기면 공개 데모의 에셋, 배경·안개 보정, 카메라, 색 보정이 따라오지 않습니다. 게임의 실제 조명 아래에서 강도와 위치를 맞춰 보세요.

## 라이선스와 크레딧

- 조명 아이디어의 시각적 참고: [@darkcommis의 AI 영상 조명 레퍼런스](https://www.threads.com/@darkcommis/post/DhHVdJ3D_9O). 코드와 데모 장면은 이 프로젝트에서 구현했고 원본 이미지·동영상은 포함하지 않습니다.
- Poly Haven과 Kenney 모델·텍스처는 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)입니다. 원본 작가, 개별 파일, 변환 내역은 [ASSETS.md](ASSETS.md)와 [웹 크레딧](https://sigco3111.github.io/three-lighting-lab/credits.html)에 있습니다. 유리병·마개·라벨 등은 데모에서 직접 구성했습니다.
- Three.js와 GLTFLoader는 [MIT](LICENSE-THREE.txt), Noto Sans KR 서브셋은 [SIL Open Font License 1.1](LICENSE-FONT.txt)입니다. 이 고지와 별도로 프로젝트 자체 코드 전체에 적용되는 라이선스는 저장소에 명시되어 있지 않습니다. 외부 구성요소의 MIT·CC0 표기가 자체 코드의 사용 조건을 정하지는 않습니다.
