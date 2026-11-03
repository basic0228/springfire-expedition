# 모바일 조작 중 화면 확대와 버튼 겹침 보완

사용자 사진에서는 체력 뒤에 지도 버튼이 겹치고 이동 스틱 위로 기술·회피 버튼이 올라왔습니다. 전투 버튼과 캔버스에는 touch-action:none이 있었지만 HUD·글자와 전투 부모 표면은 auto였습니다. visualViewport는 브라우저 확대 시 폭·높이가 줄어들므로 이전 구현은 이를 작은 화면으로 받아 압축 조작부를 표시합니다.

기존 빌드에 CDP Emulation.setPageScaleFactor로 1.65배 확대를 주입하자 393×720이 약238×436으로 줄고 같은 겹침이 발생했습니다. 증거는 `.release/pinch/forced-zoom-before`입니다. Chrome의 기본 pinch 합성 호출만으로는 자동 확대를 재현하지 못했으므로, 사용자의 실제 iOS 제스처 발생 경로가 확정됐다고 표시하지 않습니다.

## 적용

- 진행 중인 터치 전투 부모 전체에 touch-action:none, 선택·callout 방지를 적용합니다.
- 부모의 비수동 캡처 리스너로 두 손가락 touchstart/touchmove, iOS gesturestart/gesturechange의 기본 동작을 취소합니다. 한 손가락의 일반 탭을 취소하지 않아 상단 메뉴 click이 유지됩니다.
- 메뉴·설정·대화·일시정지·타이틀에서는 전투 제스처 차단을 해제합니다. 전역 meta viewport의 확대 금지는 추가하지 않습니다.
- 공유 화면 검사에 모든 조작 버튼 간 겹침 및 체력과 상단 메뉴 버튼 간 겹침 판정을 추가합니다.
- 새 브라우저 검사는 HUD·빈 영역의 확대 시도, 여러 크기, 실제 이동/공격/두 번째 손가락 메뉴, 제목·패널의 제스처 예외를 검사합니다. WebKit 이벤트는 취소 가능한 합성 이벤트의 defaultPrevented를 확인하는 수준이며 실제 Safari 엔진의 제스처 동작 확인과 구분합니다.

근거: [Apple Safari 이벤트 처리](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/HandlingEvents/HandlingEvents.html), [MDN touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action), [VisualViewport.scale](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport/scale).

공통 가이드2.3·프로젝트 가이드1.4를 적용합니다. 최종 소스·검사·운영 배포·공개 확인은 `.release/pinch/deployment.json`에 기록합니다. 실기기 iOS Safari/카카오 인앱 브라우저 검수는 미실시입니다. 이전 배포 결과를 이번 검사로 대신하지 않습니다.
