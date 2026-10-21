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
- Combat의 명목 규칙 수치는 유지하고 종료 경계 결함만 수정. 스테이지/캐릭터 AI/네트워크/백엔드 확장 없음.

## 중간 검증 — 최종 아트 전
- 단위 테스트 16/16 PASS (기존 9개 포함), Vue/TypeScript 타입 검사·프로덕션 빌드 PASS.
- Chrome/Edge에서 Vue/Phaser 10회 생성·해제: 매회 Canvas/Scene/FocusGuard 0, 열린 AudioContext와 닫힌 수 일치, 예외 0.
- headless 탭 bringToFront에서 실제 native blur/visibility 이벤트는 발생하지 않았음. 합성 blur fallback의 시계 정지/입력 해제만 PASS.
- OS 최소화/실제 OS 포커스는 NOT RUN. 소리 실제 청취·독립 인간 첫플레이는 NOT RUN.
- Edge 실패 assertion smoke PASS. 최종 아트 완주/보스전 패배/재시작 회귀는 아직 NOT RUN.

## 아트 전송 막힘 (SVG 대체 전송으로 해소)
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


## 자체 회귀 완료 — 2026-10-21T14:15:12.997Z
19개 단위·타입·빌드·11아트/fallback/HUD복구·단일 Chrome 승리 193.17초·실제 보스전 패배/재시작 확인. 독립 최종 QA에 후보 b7043a35f39cd2e86eff6bed6cba0c1118bf5809 인계 가능. QA-SECOND-PASS.md 참조.


## 독립 QA 및 로컬 서버 복구 최종 결과 — 2026-10-21T14:45:45.493Z
- 런타임 검증 기준 b7043a35f39cd2e86eff6bed6cba0c1118bf5809. 기존 src/tests 추적 파일 및 프로덕션 JS/CSS를 변경하지 않았다. 추가된 recovery-edge.mjs/server-health.mjs는 복구용 시험 하네스이다.
- 독립 Chrome: 신규 SVG11종, 두 보스 패턴/유대, 보스전 패배103.21초→재시작, 자동 키 입력 승리194.27초(HP6/유대12), 전체 도형/HUD 실패 복구/수명10회/콘솔·HTTP0 PASS. 단위19/19·타입 PASS. qa/second-pass/independent 원문 보존, Library QA libfile_3a0de270b80881918d5638434149a213.
- 독립 Edge: heart/bond SVG 연결 거부2건으로 콘솔 assertion FAIL; 이후4173/4174 연결 불가. 서버 종료 원인은 로그가 없어 미확인. 앱 P0/P1으로 재현된 결함은 없다. 실패를 통과로 덮지 않고 보존했다.
- 복구: 이전 관리형 exec 세션2개는 Unknown process id, 해당 Node/포트 없음. 기존 start-demo.cmd를 Start-Process cmd.exe /d /c로 별도 숨김 실행; 요청 셸 종료 후에도 cmd PID10392→Node PID16164가 지속했다. 세션 수명과의 연관은 가능성이고 과거 종료 원인으로 확정하지 않는다. 서비스/시작프로그램/OS설정은 변경하지 않았다.
- 복구 Edge 155.0.4283.62: 브라우저 --mute-audio + 게임 음소거 UI를 모두 적용. SVG11종/HUD 요청200, 이동·회피·일시정지/합성blur·1024크기, 일반전→보스2패턴/스킬→승리189.65초·HP6·스킬12, 패배/재시작5회 관찰. 전체 하네스는 마지막 collector assertion FAIL이다. 해당 기능 관찰에서 예외/콘솔/HTTP/요청실패0. 전체 측정 qa/second-pass/server-recovery/edge-retry/browser-results.json.
- 첫 복구 Edge 시도는 시작 직후 wall-clock500ms 이동거리 assertion FAIL로 보존했다. 값/원인 계측이 부족하여 앱 결함으로 단정하지 않음. 재시험은 시작 안정화 후 게임시간0.5초 동안 같은 >70거리 assertion을 검증했다. {"beforeX":480,"afterX":581.1736500000005,"gameSeconds":0.5068699999999995}.
- 완주 하네스의 마지막 SVG수집 assertion도 FAIL이었다. URL endsWith('.svg') 검사에서 ?no-inline 쿼리를 고려하지 않아 수집0건이 된 하네스 오류를 확인했다. pathname 검사로 고친 뒤 별도 무음 Edge smoke에서11개 고유SVG HTTP200과HUD7이미지 naturalWidth>0·핵심조작·오류0을 PASS했다. 완주 기능 결과와 하네스 실패를 구분해 collector-failure.json 및 edge-assets에 보존했다.
- 수집 후 기록객체의 url문자열을 함수로 호출한 하네스 후처리 오류도 보존했다. 해당 한 줄 수정 후 edge-assets-final에서 전체 smoke assertion이 exit0으로 통과했다. 기존 런타임 수정이나 같은 완주 전체 반복은 하지 않았다.
- 별도 서버 반복 요청 122회/관찰186.7초 모두HTTP200. 최종 상태 기록과 로그는 server-recovery 아래. 새 서버는 QA 인계까지 유지;4174는 미실행이며 최종 패키지는4173만 필요하다.
- 실제 OS 포커스/최소화는 BLOCKED(네이티브 제어 없음), 합성blur 검증과 구분. 실제 음향 청취·독립 인간 첫플레이·125%줌·저사양/장시간 성능·Firefox/Safari/모바일·영상촬영 NOT RUN. 자동 승리 결과는 사람 플레이가 아니다.
- 모든 아트는 자체 제작 임시 SVG 단일 포즈. IP 승인/정식 동작 시트/음원 권리는 확보되지 않았다. main82c3c43 유지, feature/second-production-pass와 Draft PR#1에서 검토. 공개 배포/Railway/외부 연락 없음.

## Edge 최종 판정 구분
Edge 전체 하네스 최종 판정: FAIL (collector assertion). 189.65초 승리/HP6/스킬12 및 패배·재시작5회는 기능 관찰 증거이며 전체 PASS를 뜻하지 않는다. URL 쿼리 수집과 후처리 오류를 고친 별도 무음 Edge smoke만 최종 exit0 PASS이다. 독립 Chrome 완주가 필수 완주 기준의 근거이며 Edge 전체를 재실행하지 않았다.
