# 연타 중 모바일 확대 재발 보완

사용자는 앞선 확대 방지 배포 이후에도 재발했다고 알렸고, 확대 직전 조작을 '한 버튼을 빠르게 여러 번 누름'으로 확인했습니다. 기존 보완은 진행 중인 전투의 두 손가락 touchstart/touchmove와 gesturestart/change에 한정돼 있었습니다. 한 버튼 연타의 첫 터치와 종료, 대화·메뉴, 이미 들어온 확대 상태는 처리하지 못했습니다. Chrome 합성 pinch가 확대되지 않았던 이전 결과를 iPhone에서의 해결 근거로 사용할 수 없습니다.

## 적용

- 문서 캡처 단계에서 게임 세션의 제스처를 관리합니다. 게임 버튼과 캔버스의 첫 touchstart 및 touchend 기본 동작을 취소하고 포인터 입력으로 조작합니다. 일반 메뉴 클릭과 한 손가락 내용 스크롤은 유지합니다.
- 대화·일시정지·게임에서 연 메뉴까지 세션 소유권을 유지합니다. 손가락이 닿은 상태에서 창이 바뀌어도 터치가 모두 끝날 때까지 소유권을 유지합니다. 게임 밖 타이틀·문서 설정은 일반 확대를 유지합니다.
- 브라우저 확대가 우회해 들어와도 게임의 논리 폭과 카메라 시야를 유지합니다. 실제 visualViewport 폭/레이아웃 폭으로 표시 비율을 정하고 높이·오프셋을 함께 맞춥니다. 대화·메뉴에도 같은 보정을 적용합니다.
- 이동 스틱·조준·취소 영역은 렌더링된 DOM 경계를 통해 논리 좌표로 환산합니다. 확대·화면 이동으로 보이는 경계가 바뀌면 기존 입력을 해제합니다. 전투·진행·저장 규칙은 변경하지 않습니다.

## 재현과 검증

- 현재 운영 빌드에 1.65배 브라우저 확대를 주입하면 393×720의 보이는 폭·높이가 약238×436으로 줄며 HUD·조작부가 겹칩니다. `.release/zoom-recovery/before`에 기록합니다. 이는 확대 상태의 배치 재현이며 iPhone 연타 제스처를 Chrome에서 재현한 것은 아닙니다.
- 후보에서는 연타20회, 확대1.25/1.65/2배, 확대 중 이동·동시 공격 조준·기술 해제, 대화·메뉴·일시정지와 복귀, 이미 확대된 타이틀에서 시작을 확인합니다. `tests/mobile-zoom-browser.ts`와 `tests/viewport.test.ts`가 회귀를 검사합니다.
- 첫 입력 탐색에서 CDP 좌표를 불필요하게 확대율로 곱해 컨트롤 밖을 눌렀던 검사 오류는 `first-input-probe`에 보존합니다. 실제 pointerdown 대상이 요청한 버튼인지 확인한 뒤 입력 결과를 검사합니다.
- 공통 가이드2.5·프로젝트 가이드1.6에 연타·전환·확대 복구 기준을 반영합니다. 최종 소스·검증·배포·공개 확인은 `.release/zoom-recovery/deployment.json`에 기록합니다. 실제 iPhone Safari 연타 검증은 미실시이며 브라우저 자동 검사를 실기기 인증으로 표시하지 않습니다.

참고: [Apple 이벤트 처리](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/HandlingEvents/HandlingEvents.html), [WebKit의 visualViewport 측정 이슈](https://bugs.webkit.org/show_bug.cgi?id=271051). 이슈의 폭×축척 오차를 피하기 위해 실제 측정 폭의 비율을 사용합니다.
