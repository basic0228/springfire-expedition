# 가상 리뷰 반영 · 로컬 표시 개선 후보

기준: `46082717df477094e3608b3b16d7dfb8a7ca262e`, 별도 로컬 `feature/review-clarity-pass`. 가상 체험단의 의견에 따른 구현이며 실제 인간 후기나 IP 승인을 뜻하지 않는다. 독립 QA는 아직 인계 전이다.

## 변경

- 위험면: 붉은 예고, 주황 활성, 사선과 경고 표식. 활성 중 문구가 취약 문구보다 우선한다.
- 취약: 보스에 붙은 노란 마름모와 **스틱 피해 증가**. 공격 활성과 동시에 표시될 수 있고 안전을 보장하지 않는다. K 피해 증가는 없다.
- 스틱: 새 공격 수와 실제 생성된 attack Effect의 기존 적중/빗나감 기록을 읽는다. 적중 좌표에만 짧은 표시. 쿨다운 거절은 표시를 만들지 않는다. 빈 스윙 안내는 1.5초 제한, 적이 없는 대기 중 접근 안내 억제. 새 타깃 선택 없음.
- K: 준비/유대 부족/재사용 대기/둘 다. 필요한 유대100, 재사용12초를 항상 표시. 양수 잔여시간은 올림해 최소0.1초, 준비와 혼동하지 않는다. 실제 회복되지 않은 +1 표시는 만들지 않는다.
- 화면: 패널 전체의 가용 높이를 계산해 Canvas와 HUD를 동일 폭으로 중앙 정렬. 960×580 등비 유지. Sprite 크기/월드/히트박스/속도는 그대로다. WASD·방향키/J/Space/K/Esc가 주 전투 영역에 남는다.

## 규칙 불변

`qa/review-clarity/rule-hashes.json`은 combat.ts, asset-manifest.ts, audio.ts, presentation-flow.ts, input-release-gate.ts의 기준과 현재 SHA256 일치를 기록한다. Combat SHA256: `68dfa643bd61c630e0d8b9cf4e2467a7d7b1c0b1cfac740be7ee90cddac1b767`.

기존 Combat.message 문자열은 규칙 파일 바이트 보존을 위해 바꾸지 않았다. 실제 UI는 `viewCues` 표시 계약을 사용한다. 읽기용 `__DEMO_STATE__.view`가 새 문구/상태의 검수 대상이다. `attackCue`도 읽기 전용이다. 원래 전투 스냅샷은 그대로 보존한다.

## 자체 검증 · 2026-10-22

Windows / Node22.17.1 / Phaser3.90.0 / 무음 Chrome, production4177. 브라우저 자동화는 일반 키 입력이며 인간 테스트가 아니다. Fixture는 명시적으로 분리한다.

| 검사 | 결과와 근거 |
|---|---|
| 기존26 + 새7 단위검사 | 33/33 PASS (`unit.log`). 정상 적129.9/130/130.1, 보스147.9/148/148.1, 반대방향·여러 적·잔존타깃·거절입력·힌트제한·보스 대기·K4·두 패턴 상태·해칭 경계·불변 읽기·fit |
| 타입/빌드 | PASS. 별도 `dist-review`. 기존 `dist-hook`/4175 보존. 기존 큰 chunk 경고는 유지 |
| 제목/안내/전투 5해상도 | 1024×768,1366×768,1440×900,1280×640,1024×600 PASS. 실제 Canvas/HUD폭 일치·등비·키/K 화면 내 (`layout/results.json`) |
| 보스5해상도/K4 | test-only 멈춘 Scene fixture PASS (`fixtures/results.json`). 양수0.000001초는0.1초 표시. Production 완주와 별개 |
| 실제 키 자동 완주 | 188.53649초 승리, HP6, K11, 공격462, 피격1 (`play/browser-results.json`) |
| 보스 원/십자 | 각 예고/활성+취약/종료 후 취약6장 확보. 실제 완주 중 캡처이며 생성 이미지가 아님 |
| 첫 K/재시작 | 컷인592.5ms, 전투 시간·이동 지속, 예약영역 안. 한 판1회. 실제 패배/재시작5회 HP6·진행 초기화·Canvas1 (`play/browser-results.json`) |
| 인트로/UI | 처음 최대2초, 스킵 다음 프레임, 합성blur/hidden, 입력잔류차단, 재시작 생략, 이미지실패 fallback PASS (`ui`) |
| 수명10회 | 마지막 Canvas/Scene/FocusGuard0, Audio10개 생성/정리 (`lifetime`) |
| 콘솔/HTTP | 위 production 완주와 화면검사에서 오류0. 전체 환경 보장을 뜻하지 않음 |

## 실패 이력과 한계

- 최초 폭 검사에서 Phaser FIT 반올림의2px 불일치 FAIL. 최종 부모 프레임 등비 CSS와 동일 폭으로 수정 후 다섯 해상도 재검사 PASS. 최초 `layout/failure.json` 보존.
- 최초 test-only fixture는 존재하지 않는 Phaser.GAMES 참조로 실행 실패. fixture의 Arena.create 참조 연결만 수정 후 PASS. Production 게임 수정 원인이 아니다.
- 실제 OS 탭/최소화, 독립 인간 첫 플레이, 실제 iOS, 실제 소리 청취, 이번 판 Edge/Firefox/Safari, 저사양 성능은 미검증. 합성 blur/hidden을 실제 OS 이벤트로 보고하지 않는다.
- 낮은 높이에서는 등비 축소로 글씨·스프라이트가 작아진다. 다섯 목표 해상도에서 기하학적 가림/왜곡은 없고 실제 픽셀을 확인했으나 사람의 가독성 평가는 남는다.
- 임시 SVG 단일 포즈와 AI 내부 원화의 기존 상태 유지. 공식 감수/계약/공개 사용 승인은 없다.
- 외부 업로드, 원격 push/PR변경/main병합, Railway/배포는 수행하지 않았다.

## 재현과 인계

`node node_modules/tsx/dist/cli.mjs --test tests/*.test.ts` / `node node_modules/vue-tsc/bin/vue-tsc.js --noEmit` / `node node_modules/vite/bin/vite.js build --outDir dist-review`.

검사: `tests/review-layout.mjs`, `tests/review-play.mjs`, `tests/review-fixtures.mjs`, `tests/review-lifetime.mjs`. UI회귀는 `QA_URL=http://127.0.0.1:4177`, `QA_OUT=qa/review-clarity/ui`로 기존 hook-ui.mjs 사용. Fixture4178은 소스용 Vite다. 테스트 프로세스는 종료했고 별도 로컬 서버4177/4178은 인계용 유지한다.

실제 캡처: `qa/review-clarity/layout/before-hook-1024x768.png`와 `battle-1024x768.png`, `play/{circle,cross}-{warning,active-opening,post-opening}.png`, `play/result-victory.png`, `fixtures/boss-1024x600.png`.
