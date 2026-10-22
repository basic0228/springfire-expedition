> 첫 조우 개선 로컬 후보 · feature/first-victory-pass · [변경 수치/팀별 업무/자체 QA](FIRST-VICTORY.md). 단위39/39·타입/별도빌드·무음 자동완주188.93초·재시작5/수명10·일반/보스5해상도 회귀 완료. 독립 QA 전이며 원격/main/배포/Library 변경 없음. 이전 기록은 아래 보존합니다.

> 2026-10-22 로컬 표시 개선 후보: feature/review-clarity-pass · [이번 자체 검증과 제한](REVIEW-CLARITY.md). 단위33/33, 타입/빌드, 무음 Chrome 승리188.54초 및 패배/재시작5회 통과. 기존 hook4175/빌드는 보존하며 새 production4177은 독립 QA 인계 전입니다. 아래 이전 기록과 구분합니다. 원격 push/업로드/병합/배포 없음.

# 최신 2차 QA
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

전체 상세: [QA-SECOND-PASS.md](QA-SECOND-PASS.md). 아래는 1차/중간 이력이며 최신 결과는 위와 같다.

# QA 기록

## 최신 2차 제작
2026-10-21T14:15:12.997Z 기준 프로그래밍 자체 검증: 19개 단위 시험·타입/빌드·SVG11종·누락 fallback·새 아트 승리 193.17초·보스전 패배/재시작 확인. 상세는 [QA-SECOND-PASS.md](QA-SECOND-PASS.md).
검증일: 2026-10-21T12:26:34.012Z. Windows, Node 22.17.1/npm 10.9.2. Chrome 155.0.8059.85, Edge 155.0.4283.62. 최종 빌드 SHA-256은 qa/build-hashes.json 참조.

## 결과
**시험한 로컬 PC 브라우저 범위에서 시연 가능.** 열린 진행 차단 오류는 관찰하지 않았습니다. 사용자/외부 첫플레이 검증 및 미수행 환경까지 통과했다는 뜻은 아닙니다.

| 시험 | 상태 | 실제 결과/근거 |
|---|---|---|
| TypeScript/Vue 타입 검사 + production build | PASS | vue-tsc + Vite 6.3.1 완료. Phaser 번들 약 1.56MB, gzip 372KB 크기 경고만 있음 |
| 전투 규칙 자동 시험 | PASS 9/9 | qa/unit-test-results.txt. 정규화/경계/예고·피해/무적·쿨다운/유대/동시 사망/종료/재시작/30·60·120fps 시간 |
| Chrome 시작→안내→전투 | PASS | 실제 DOM 버튼 + 키 입력. qa/final-title.png, final-guide.png |
| 이동/회피/정지/blur | PASS | 키 이동, 짧은 Space 회피 발동, Esc 정지, blur 정지와 시계 정지. qa/browser-results.json checks |
| 1024×768 레이아웃/리사이즈 | PASS smoke | 캔버스 표시 및 캡처. qa/final-1024.png. 1440×1000 기본 테스트 |
| 일반 12 토벌→보스→승리 | PASS | 무적·스킵·상태변경 치트 없이 실제 키 자동 조작. 189.7초(3.16분). qa/result-victory.png |
| 보스 원형/십자와 유대 | PASS | 두 패턴·스틱 반격·유대 사용 12회. qa/boss-circle.png, boss-cross.png, bond.png |
| 패배→재시작 5회 | PASS | 각 run 초기 HP6/토벌0/유대0/스킬0, 캔버스1. 각 패배 HP0/피격6. qa/defeat.png 및 restartFive |
| 콘솔/필수 요청 | PASS (관찰 범위) | 최종 Chrome 예외/console error 0, HTTP 실패 0. Edge 오류 0. CDN/외부 에셋 요청 없음 |
| Edge 시작/이동/회피/정지/크기 | PASS smoke | qa/smoke-msedge.json. 완주 테스트는 Chrome에 한정 |
| 읽기 전용 상태 진단 | 확인 | __DEMO_STATE__ getter로 읽고 키를 전송. 스킵·피해·무적 조작 API 없음 |
| 동시 보스/플레이어 사망 | PASS 자동 규칙 | 플레이어 패배 우선, 결과 중복 금지. 실제 같은 tick 브라우저 연출은 미수행 |
| 오디오 | 기능 경로 확인/청취 미검증 | 사용자 제스처 이후 Web Audio 합성·음소거 UI. 실제 스피커 소리/음질/믹싱 평가는 하지 않음 |

## 측정과 수정 이력
- 초기 1800 HP 보스: Chrome 실제 키 조작 승리 169.5초, 5회 패배/재시작, 오류0. qa/balance-1800-results.json.
- 목표 3–5분에 맞춰 2100 HP로 조정 후 최종 189.7초. 숙련 자동 조작 1회 측정이며 초회 인간 이용자 시간 분포는 미검증.
- 짧은 Space 입력이 렌더 프레임 사이에 소실되는 P1 재현 → 키다운 요청 보존으로 공격/회피/유대/정지 입력 수정 → 최종 Chrome/Edge 회귀.
- 타입 검사에서 없는 Graphics.fillStar API 발견 → 직접 다각형 별로 교체.
- 아이콘 404 → data SVG 아이콘. 최종 실행의 오류0 확인.
- 빌드 중 dist 정리 때 탐색 실패한 테스트는 통과 처리하지 않고 빌드 완료 후 재시행.
- 화면 캡처에서 한글과 예고·HP·지원 연출을 직접 확인. 공식 원본 이미지와 MV 전체는 시각 검증하지 않음.

## 알려진 제한 / NOT RUN
- Firefox/Safari/모바일·터치, 브라우저125% 줌, 저사양/장시간 메모리/실측60fps·입력 지연, 독립 인간 첫플레이, 인간 숙련 3회 측정은 미수행.
- Edge 완주/보스전 패배 경로의 별도 실플레이는 미수행. 일반전 패배와 단위 규칙/최종 결과 재시작을 확인함.
- 전장/적/캐릭터는 의도적인 코드 도형 임시 에셋. 정식 IP 디자인·애니메이션/사운드/대사·로고 검수 필요.
- 적은 1종, 지원은 스킬 연출이며 별도 AI가 아님. 자동 방향 스틱과 유대 회복 때문에 숙련 자동 조작은 무피격 가능. 인간 조작 밸런스 추가 검증 필요.
- Phaser 포함 JS 약1.56MB. 처음 로드 뒤 로컬 플레이, 인터넷/CDN 불필요. 작은 번들 최적화는 후속.
- 동봉 빌드에는 Node 기반 localhost 서버가 필요. file: 더블클릭 실행은 미지원.
- GitHub 사용자 재인증 후 basic0228 소유 PRIVATE 저장소 생성·main 푸시 확인: https://github.com/basic0228/magical-chiikawa-action-demo. 원격 제공은 완료했고, 웹 배포·외부 시연 URL은 없음.
- Railway 프로젝트·시연URL·배포 접근통제 검증은 NOT RUN. 공개 배포/외부 연락 없음.

## 재현
npm test
npm run build
node scripts/serve.mjs
별도 터미널: npm run test:browser (설치된 Chrome 필요). Edge smoke: PowerShell에서 환경변수 QA_BROWSER=msedge로 node tests/smoke.mjs 실행.

qa/browser-results.json은 최종 Chrome 실제 상태/시간/패턴/카운터/오류 기록이며, 캡처는 실제 실행 화면입니다. QA는 기능 시험의 범위로 해석하고 공식 IP 승인·외부 배포 완료와 분리합니다.

## Edge 최종 판정 구분
Edge 전체 하네스 최종 판정: FAIL (collector assertion). 189.65초 승리/HP6/스킬12 및 패배·재시작5회는 기능 관찰 증거이며 전체 PASS를 뜻하지 않는다. URL 쿼리 수집과 후처리 오류를 고친 별도 무음 Edge smoke만 최종 exit0 PASS이다. 독립 Chrome 완주가 필수 완주 기준의 근거이며 Edge 전체를 재실행하지 않았다.
