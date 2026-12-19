# 광원 연구실 · Three Lighting Lab

게임 장면에서 재사용할 수 있는 Three.js 조명 프리셋. 전체 36종을 목표로 첫 8종을 선보입니다. 인물, 영화, 도시, 제품의 네 개 장면에서 카메라와 모델을 그대로 둔 채 효과 적용 전후를 비교할 수 있습니다.

[공개 데모 열기](https://sigco3111.github.io/three-lighting-lab/) · [프리셋 모듈](lighting.mjs)

![노을 역광을 켠 광원 연구실의 실제 3D 장면](preview.jpg)

## 데모 사용법

1. 프리셋을 선택합니다. 좁은 화면에서는 미리보기 아래 선택 메뉴에서도 바꿀 수 있습니다.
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
| `fx.update(elapsedSeconds, camera)` | 시간값을 갱신합니다. 반짝이는 별이 카메라를 향하도록 카메라를 전달합니다. |
| `fx.trigger()` | `lightning`이 켜져 있을 때만 단발 점등을 시작합니다. 게임의 사용자 입력이나 연출 이벤트에서 호출하세요. |
| `fx.dispose()` | 이 효과의 메시, 재질과 그림자 리소스를 해제하고 부모에서 제거합니다. 기존 장면의 모델과 조명은 건드리지 않습니다. |

## 구현된 효과

| ID | 프리셋 | 구현·조정 포인트 |
| --- | --- | --- |
| `sunset-rim` | 노을 역광 | 뒤쪽 스포트와 포인트 조명, 뒤편의 따뜻한 원형 헤일로. 기존 정면 조명을 낮추면 실루엣이 잘 보입니다. |
| `rembrandt` | 렘브란트 조명 | 한쪽 위에 그림자 스포트, 반대편에 약한 필. 볼의 밝은 영역은 모델과 카메라에 따라 달라집니다. 게임 렌더러에서 그림자를 켜고 피사체에 `castShadow`/`receiveShadow`를 설정하세요. |
| `window-shafts` | 창으로 드는 빛줄기 | 서로 교차하는 반투명 평면 두 장에 흐린 빛의 기둥을 그립니다. `beamStart`와 `beamEnd`에 `[x,y,z]`를 줄 수 있습니다. 실제 체적 산란은 아닙니다. |
| `water-caustics` | 물결 빛무늬 | 움직이는 Voronoi 경계를 바닥 평면에 그립니다. 데모처럼 벽에서도 보이게 하려면 `backdrop:true`. 임의 3D 메시 위의 물리적 굴절·집광 계산은 아닙니다. |
| `wet-neon` | 젖은 도로의 네온 | 도로 좌우의 조명과 길게 번지는 반사 패턴. 실시간 화면 공간 반사나 자동 도시 검색은 하지 않습니다. 평평한 바닥을 기준으로 합니다. |
| `lightning` | 번개 | 갈라진 선분과 차가운 환경광. `trigger()` 후 감쇠하며 반복 점멸하지 않습니다. |
| `high-key` | 하이키 | 전방 양쪽의 키/필과 뒤쪽 림 조명, 위쪽 포인트. 테마가 어두운 게임에서는 노출과 바닥을 함께 조정하세요. |
| `star-glint` | 별 모양 반짝임 | 카메라를 향하는 빌보드에 십자·별빛을 합성합니다. `glints`에 `[x,y,z,size,weight]` 배열들의 목록을 전달해 제품 모서리에 맞출 수 있습니다. |

## 기술과 검증

- HTML, CSS, JavaScript ES modules. `index.html`은 화면, `demo.mjs`는 입력·렌더링, `scenes.mjs`는 데모 장면, `lighting.mjs`는 재사용 조명 코드를 담당합니다. Three.js와 GLTFLoader는 모두 `0.183.2`입니다.
- WebGL2 캔버스 한 개를 사용합니다. 뷰포트에서 캔버스 크기를 계산하고 픽셀 비율을 제한합니다. 일부 프리셋만 매 프레임 다시 그립니다. WebGL2 초기화를 못 하면 정지 이미지로 안내하고, 프리셋 설명과 설정 코드는 계속 볼 수 있습니다.
- 데모는 외부 API, 로그인, 추적 코드를 쓰지 않습니다. 처음에는 인물 장면의 모델과 텍스처만 불러오고, 나머지는 해당 장면을 선택할 때 같은 사이트에서 내려받습니다. Three.js 런타임과 한글 서브셋 폰트도 같은 사이트에서 제공합니다.
- 로컬 실행: 저장소 루트에서 `python -m http.server 8000`을 실행한 뒤 `http://localhost:8000/`을 여세요. ES modules를 쓰므로 `index.html`을 파일로 직접 여는 방식(`file://`)은 지원하지 않습니다.
- 데스크톱 Chromium, 320/390px 터치 에뮬레이션에서 확인. 실제 iPhone Safari와 저사양 기기의 프레임률은 별도 확인이 필요합니다.

## 참고와 소재

조명의 구현 아이디어는 [@darkcommis의 AI 영상 조명 레퍼런스](https://www.threads.com/@darkcommis/post/DhHVdJ3D_9O)에서 출발했습니다. 프리셋은 이 프로젝트에서 독립적으로 구현했고 원본 이미지·영상은 포함하지 않습니다. 데모는 우리 에셋 도서관의 CC0 모델과 텍스처로 구성했습니다. 파일별 출처와 변경 내역은 [에셋 목록](ASSETS.md)에서 볼 수 있습니다. Three.js는 [MIT](LICENSE-THREE.txt), Noto Sans KR 한글 서브셋은 [SIL Open Font License 1.1](LICENSE-FONT.txt)입니다.
