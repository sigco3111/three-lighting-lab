# 광원 연구실 · Three Lighting Lab

게임 장면에서 재사용할 수 있는 Three.js 조명 프리셋. v1.0은 인물·영화·도시·제품 조명을 각 9종씩, 총 36종 제공합니다. 같은 프리셋에서 카메라와 모델을 유지한 채 적용 전후를 비교합니다. 흉상, 화병, 황동 촛대, 골목, 빈티지 카메라와 새로 만든 유리병 등 효과에 맞는 데모 장면을 준비했습니다. 처음 공개한 8개 프리셋 ID도 그대로 쓸 수 있습니다.

[공개 데모 열기](https://sigco3111.github.io/three-lighting-lab/) · [프리셋 모듈](lighting.mjs)

![노을 역광을 켠 광원 연구실의 실제 3D 장면](preview.jpg)

## 데모 사용법

1. 프리셋을 선택합니다. 좁은 화면에서는 미리보기 아래 선택 메뉴에서도 바꿀 수 있습니다. 주소 끝의 `#프리셋-ID`로 같은 프리셋을 바로 열 수 있습니다.
2. **적용 전 / 적용 후**로 같은 카메라에서 비교합니다. 장면의 기본 조명과 모델은 유지됩니다.
3. 강도, 방향, 색상을 바꾸고 **설정 코드 복사**를 누릅니다. 색상은 주광 또는 효과의 기본색이며, 네온의 보조 파란색 등 일부 보조색은 고정입니다. **초기화**는 선택한 프리셋의 기본값을 복원합니다.
4. 번개는 선택만으로 반복 점멸하지 않습니다. **번개 재생**을 눌러 한 번의 점등을 확인합니다. 동작 줄이기 설정에서는 움직임을 멈추고 번개 재생을 낮은 강도로 표시합니다.
5. **모듈 받기**로 `lighting.mjs`를 저장합니다. 이 모듈은 데모 장면이나 UI를 불러오지 않습니다.

## 게임에 붙이기

이 모듈은 Three.js를 가져오거나 렌더러를 만들지 않습니다. 게임에서 사용하는 Three.js 객체와 효과를 붙일 `Scene` 또는 `Group`을 전달합니다. 코드는 Three.js r183에서 테스트했습니다. 위치의 기본값은 바닥 높이 `y=0`이고, +Y가 위, +Z가 일반적인 정면입니다. 크기나 좌표가 다른 장면에서는 부모 그룹을 사용하세요.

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
| `fx.configure({enabled, strength, angle, color, reducedMotion})` | 기본값은 `true`, `1`, `0`, 프리셋 기본 색상, `false`. 모듈 강도 범위는 0–2, 방향은 Y축 기준 −180°–180°, 색상은 `#RRGGBB`. |
| `fx.update(elapsedSeconds, camera)` | 시간값을 갱신합니다. 별·불꽃·플레어와 같은 효과의 빌보드가 카메라를 향하도록 카메라를 전달합니다. |
| `fx.trigger()` | `lightning`이 켜져 있을 때만 단발 점등을 시작합니다. 게임의 사용자 입력이나 연출 이벤트에서 호출하세요. |
| `fx.dispose()` | 이 효과의 메시, 재질, 투영 맵과 그림자 리소스를 해제하고 부모에서 제거합니다. 기존 장면의 모델과 조명은 건드리지 않습니다. |

## 구현된 효과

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

게임에 이식할 때 확인할 점:

- 측광·탑라이트·직사광·사선 그림자와 슬릿/잎/블라인드 투영: `renderer.shadowMap.enabled = true`와 피사체의 `castShadow`, `receiveShadow`를 설정하세요. 기존 게임 조명이 너무 밝으면 대비가 약해질 수 있습니다. 데모의 배경색·연무는 씬별 연출 값이며 모듈이 게임의 환경광이나 재질을 임의로 바꾸지 않습니다.
- `window-shafts`: `beamStart`, `beamEnd`에 `[x,y,z]`를 전달합니다. `water-caustics`: `backdrop:true`로 뒤쪽 평면도 추가할 수 있습니다. 체적 산란과 임의 3D 메시의 물리적 굴절을 계산하지 않습니다.
- `star-glint`: `glints`로 `[x,y,z,size,weight]` 배열을 지정합니다. `candlelight`의 `flamePosition`, `eye-slit`의 `eyeTarget`, `anamorphic-flare`의 `flareAt`도 장면에 맞춰 조절할 수 있습니다. `rain-headlights`에는 `headlights` 좌표 목록을 지정할 수 있습니다.
- 반사·안개·빗줄기·보케·스펙트럼 띠는 게임에서 부담 없이 쓰기 위한 시각적 근사입니다. `gold-transmission`만으로 불투명 모델이 유리로 바뀌지는 않으므로, 투과광 연출에는 `MeshPhysicalMaterial` 같은 투과 재질을 쓰세요.

## 기술과 검증

- HTML, CSS, JavaScript ES modules. `index.html`은 화면, `demo.mjs`는 입력·렌더링, `scenes.mjs`는 데모 장면, `lighting.mjs`는 재사용 조명 코드를 담당합니다. Three.js와 GLTFLoader는 모두 `0.183.2`입니다.
- WebGL2 캔버스 한 개를 사용합니다. 뷰포트에서 캔버스 크기를 계산하고 픽셀 비율을 제한합니다. 일부 프리셋만 매 프레임 다시 그립니다. WebGL2 초기화를 못 하면 정지 이미지로 안내하고, 프리셋 설명과 설정 코드는 계속 볼 수 있습니다.
- 데모는 외부 API, 로그인, 추적 코드를 쓰지 않습니다. 처음에는 인물 장면의 모델과 텍스처만 불러오고, 나머지는 해당 장면을 선택할 때 같은 사이트에서 내려받습니다. Three.js 런타임과 한글 서브셋 폰트도 같은 사이트에서 제공합니다.
- 로컬 실행: 저장소 루트에서 `python -m http.server 8000`을 실행한 뒤 `http://localhost:8000/`을 여세요. ES modules를 쓰므로 `index.html`을 파일로 직접 여는 방식(`file://`)은 지원하지 않습니다.
- `node --test lighting.test.mjs`로 36종의 생성·설정·해제를 확인할 수 있습니다. 데모는 데스크톱 Chromium과 390px 터치 에뮬레이션으로 확인했습니다. 320px에서는 WebGL2가 없을 때의 대체 화면을 확인했습니다. 실제 iPhone Safari와 저사양 기기의 프레임률은 별도 확인이 필요합니다.

## 참고와 소재

조명의 구현 아이디어는 [@darkcommis의 AI 영상 조명 레퍼런스](https://www.threads.com/@darkcommis/post/DhHVdJ3D_9O)에서 출발했습니다. 프리셋은 이 프로젝트에서 독립적으로 구현했고 원본 이미지·영상은 포함하지 않습니다. 외부 데모 에셋은 우리 에셋 도서관의 CC0 모델과 텍스처를 이용했습니다. 제품의 앰버 유리병·라벨은 이 데모에서 만든 것입니다. 파일별 출처와 변경 내역은 [에셋 목록](ASSETS.md)에서 볼 수 있습니다. Three.js는 [MIT](LICENSE-THREE.txt), Noto Sans KR 한글 서브셋은 [SIL Open Font License 1.1](LICENSE-FONT.txt)입니다.
