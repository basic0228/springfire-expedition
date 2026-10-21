# 2차 제작 작업 기록
작업 브랜치: feature/second-production-pass. 기준 main: 82c3c4339fdf2fba9a40f559c517d8dc5764f7f2.
프로그래밍팀 구현·QA 보강 역할은 Codex가 수행하며 실제 인력 채용/배정을 뜻하지 않는다.

## 현재 구현
- PQ01: 원·가로·세로 경계, 예고 종료, 무적 종료 ±1tick, 회피/유대 연타, 같은 tick 공격·치명 피해·결과 동결·재시작 테스트 추가.
- PQ02: FocusGuard가 blur/visibilitychange/pagehide를 소유·정리. Scene SHUTDOWN/DESTROY 양쪽에서 idempotent cleanup, 오디오/입력/표현 자원 정리.
- Edge smoke에 실제 실패 assertion 추가. 테스트 출력은 qa/second-pass 아래에 저장해 1차 증거 보존.
- PQ06: BattlePresenter/asset-manifest로 렌더링 분리. SVG/PNG 슬롯, 표시 크기·원점과 논리 판정 분리, 파일 누락/명시적 도형 선택 fallback.
- 위험 채움은 아래, 외곽선·경고 기호는 아트/마법 위. 플레이어 논리 반경 링과 식별 라벨, HUD 대비 보강.
- 시연 키트 원문 docs/internal-demo-kit.html 통합. 사람 응답·촬영·외부 제출 완료를 의미하지 않음.
- Combat 규칙 파일은 기준 main과 동일. 스테이지/캐릭터 AI/네트워크/백엔드 확장 없음.

## 중간 검증 — 최종 아트 전
- 단위 테스트 16/16 PASS (기존 9개 포함), Vue/TypeScript 타입 검사·프로덕션 빌드 PASS.
- Chrome/Edge에서 Vue/Phaser 10회 생성·해제: 매회 Canvas/Scene/FocusGuard 0, 열린 AudioContext와 닫힌 수 일치, 예외 0.
- headless 탭 bringToFront에서 실제 native blur/visibility 이벤트는 발생하지 않았음. 합성 blur fallback의 시계 정지/입력 해제만 PASS.
- OS 최소화/실제 OS 포커스는 NOT RUN. 소리 실제 청취·독립 인간 첫플레이는 NOT RUN.
- Edge 실패 assertion smoke PASS. 최종 아트 완주/보스전 패배/재시작 회귀는 아직 NOT RUN.

## 아트 전송 막힘
Library ZIP libfile_47f7edb7ad408191b5935cef4a54d3d6 materialize는 클라우드 workspace_path만 반환했고 download_url이 없음. Windows 경로로 받지 못해 ZIP 해시와 픽셀을 직접 확인하지 못함. 클라우드 경로를 Windows에서 열지 않음.
부모가 제안한 SVG 전체 텍스트 JSON 대체 전송 대기. 슬롯 계약은 ASSET-CONTRACT.md 참조.
이 막힘은 아트 수신만 해당하며 독립 테스트/adapter 작업은 계속 수행했다.

## QA 실행 경로
- 개발/fixture: 127.0.0.1:4174 (로컬 Vite, tests/fixtures/*.html은 기본 배포에 포함되지 않음)
- 프로덕션: 127.0.0.1:4173 (scripts/serve.mjs)
- npm test / npm run build
- node tests/focus-browser.mjs (Chrome), QA_BROWSER=msedge로 Edge.
- node tests/presentation-browser.mjs는 11개 아트 슬롯 수신 후 실행.
- tests/browser.mjs: QA_SCENARIO=boss-defeat일 때 실제 입력으로 보스전 패배 유도, 기본은 실제 입력 승리. 전투 상태 변경 치트 없음.

아트 수신·통합 뒤 최종 QA와 산출물 갱신, feature 브랜치 푸시·draft PR로 마무리한다. main 병합/공개 배포/Railway/외부 연락/자격증명 생성은 수행하지 않는다.

## SVG 텍스트 전송으로 수신 해결 — 아트 통합 후보
부모가 전달한 filename→SVG JSON을 파싱해 src/assets/second-pass의 11종 SVG를 UTF-8로 보존했다. 원본 ZIP의 바이트/해시는 검증하지 않았으며 이 대체 소스의 파일별 해시를 별도 기록했다. Chrome에서 전부 렌더링하고 received-art-sheet.png와 게임 표현 샘플의 픽셀을 직접 검수했다.
전체 스킨/전체 도형/단일 player-idle 누락 시 표시와 전투 상태 불변, HUD 이미지의 실제 디코딩 실패 후 텍스트 하트 복구가 통과했다. SVG는 개별 파일 URL로 로드해 Vite의 인라인 URI와 Phaser SVGFile의 인코딩 차이를 해소했다.
독립 정적 QA의 경계 위험 두 건을 실제 실패 시험으로 재현했다: active 종료 tick의 보이지 않는 피해, 피격 무적의 7.18e-16 잔여로 인한 1tick 연장. 타이머를 의도한 0 경계에 정규화하고 만료된 위험을 충돌에서 제외했다. 명목 지속시간/사거리/HP/피해 수치는 유지했다.
최종 후보 단위 시험 19/19, 타입 검사·빌드 통과. 새 아트 승리/보스전 패배/재시작 전체 회귀는 다음 게이트이며 아직 완료로 표시하지 않는다. 실제 OS 포커스/최소화·음향 청취·독립 인간 테스트는 여전히 미검증이다.

