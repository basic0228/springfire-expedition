# 봄불 UI/UX 검토와 로컬 개선 — 2026-11-02

## 기준과 반영 범위

UI_UX_COMMON_GUIDE.md v1.0(2026-11-02 KST, Library libfile_60ea00c319ec8191945b3a447993fa18) 원문224줄을 Library read로 읽었습니다. 텍스트 원문을 확보했으므로 알려진 Windows materialize 실패를 반복하지 않았습니다. 4/8px,16~24px,16px,44~48px은 가이드의 권장 시작값이며 절대 규격/인증 기준으로 취급하지 않습니다.

공개 검토 대상은 a9718dbd7bf67072584a64cd35d18136d4fff497입니다. 기존 로컬 C:\workspace\springfire-review2의 HEAD0737fa1은 배포 결과 문서3개만 다른 clean 상태였습니다. 이를 보존한 독립 C:\workspace\springfire-ui-ux, feature/springfire-ui-ux-guide에서 추천안을 로컬 구현합니다. 최초 승인 범위는 UI/UX 개선과 로컬 검증이었고 push/운영 배포는 포함하지 않았습니다. 이후 별도 배포 승인과 최종 결과는 본문 끝에 기록합니다. 아래 발견 사항은 코드 수정 전에 기록했고, 권고한 범위의 로컬 수정과 최종 검증 결과를 뒤에 구분했습니다.

## 상위5개 — 발견 문제와 추천안

### UX-01 · P2 · 일반 데스크톱에서 전장과 조작부가 한 화면에 보이지 않음

- 위치: 플레이 HUD, 기준 App.vue:73~81 / style.css의 arena8:5 / player-ux.css의 main 최대1060px.
- 재현: 공개 Chrome1366×768, 격리 유효P-01 저장으로 진입, 스크롤0. canvas y201,h661.25,bottom862.25. H/E 버튼 y876.25,h44, 소지품 패널 bottom933.25로 화면768 밖입니다.1024×768에서도 canvas bottom815.75, 버튼 y829.75입니다. 가로 overflow0 검사는 이 세로 문제를 찾지 못합니다.
- 기대/실제: 전장 전체·체력·주요 행동을 함께 보아야 하지만 버튼을 보려면 전장을 위로 밀어내며 스크롤해야 합니다. 키보드 단축키로 진행은 가능하므로 P1 진행 불가로 분류하지 않습니다.
- 가이드:3.2 최대폭/가림,3.4 우선 행동,6 반응형,8 게임HUD.
- 추천: 데스크톱 전장/핵심 조작을 두 영역으로 배치하고 보조 지형 설명은 뒤로 묶습니다. 좁은 화면은 세로 배치를 유지하며 PC 전투 지원 범위를 짧게 명시합니다. 게임 판정/카메라 월드/난이도는 바꾸지 않습니다.
- 근거: C:\workspace\springfire-review2\.release\ui-ux-review-2026-11-02\before\game-1366x768.png 및 observations.json의 동일 이름 DOM측정.

### UX-02 · P2 · 줍기/조사 버튼이 키보드 버튼으로 작동하지 않음

- 위치: 기준 App.vue:50~51,79의 pointerdown/up 전용 조사 버튼, game/field.ts의 Space 전역 회피.
- 재현: 버섯 곁에서 조사 버튼을 focus한 뒤 Enter → 버섯0→0/채널없음. Space → 버섯0→0, 회피횟수0→1. 실제 E는 채취에 성공합니다.
- 기대/실제: focus된 버튼은 Enter/Space로 같은 행동을 해야 하는데 Enter는 아무것도 하지 않고 Space가 다른 전투 동작을 실행합니다. E 대안이 있으므로 P2입니다.
- 가이드:3.1 같은 역할/상태,6 키보드·터치,7 이름·역할·입력,8 전투 입력.
- 추천: 포인터와 키보드 조사 시작/유지/종료를 같은 경로로 연결하고 keyup/blur/취소 때 종료합니다. 다른 HUD 버튼의 Space도 전역 회피로 새지 않게 합니다.
- 근거: before/observations.json input.interactEnter/interactSpace, interact-keyboard.png. 게임 상태 setter 없이 실제 입력했습니다.

### UX-03 · P2 · 획득 알림이 작은 화면의 플레이어를 가림

- 위치: 기준 App.vue:74 item-toast / player-ux.css 마지막 absolute bottom10 규칙.
- 재현: 공개375×812에서 실제 버섯 채취 후 대화를 닫음. canvas349×218.125, 알림329×61.594로 높이28.24%를 덮습니다. 플레이어 중심 약(73.31,374.66)은 알림영역 x23~352,y344.91~406.50 안에 있습니다. 실제 픽셀에서도 하단 인물이 가려집니다.
- 기대/실제: 획득 피드백을 읽으면서 위치/위험을 볼 수 있어야 하는데 메시지가 전장 안의 인물을 덮습니다. pointer-events:none은 시각적 가림을 해결하지 않습니다.
- 가이드:3.2 고정/겹침,3.4 피드백 위계,6 작은 화면,8 HUD/획득.
- 추천: 전장 밖의 고정된 흐름 영역에 알림/현재 상호작용 안내를 묶고, 알림 길이에 따른 화면 밀림도 제한합니다. 보상/표현 문구/표시 시간은 유지합니다.
- 근거: before/pickup-toast-375.png 및 observations.json input.toast.

### UX-04 · P2 · 설정 토글의 접근성 이름이 둘 다 ‘꺼짐’

- 위치: 기준 App.vue:93 setting-row의 효과음/동작 줄이기.
- 재현: 초기 설정의 접근성 트리는 button ‘꺼짐’ 두 개입니다. 주위의 ‘효과음’,‘동작 줄이기’는 버튼과 프로그램 방식으로 연결되지 않았고 aria-pressed만 있습니다.
- 기대/실제: 버튼 이름으로 대상과 상태를 식별해야 하지만 버튼 목록/보조기술에서 어떤 설정인지 모호합니다. 시각 레이블은 있으므로 시각적 결함과 구분합니다.
- 가이드:7 이름·역할·상태,3.1 공통 상태 규칙.
- 추천: 안정된 ‘효과음’/‘동작 줄이기’ 이름과 설명 연결을 주고, 현재 aria-pressed와 보이는 켜짐/꺼짐은 유지합니다.
- 근거: before/settings-375.png, observations.json input.settingsAria/offButtonCount=2.

### UX-05 · P3 · 공통 역할값이 이름 없이 분산됨

- 위치: style.css/player-ux.css. 전자는 --field(배경 연결)만 있고 후자는 공통 CSS 토큰이 없습니다. 같은 보조 조작의 최소높이/색/여백은 개별 규칙에40/44/46/48px 등으로 흩어져 있습니다.
- 기대/실제: 같은 역할을 유지할 이름 있는 기준이 필요합니다. **40px 자체를 규격 위반으로 보거나 모든 역할을44px로 강제하지 않습니다.** 현재 터치 불가/진행 불가가 재현된 항목은 아니므로 P3 유지보수·일관성 개선입니다.
- 가이드:3.1 토큰/컴포넌트,3.3 그룹 간격. 브랜드의 수채화/종이색/캐릭터 비율은 유지합니다.
- 추천: 이번 수정 영역의 종이색/본문/경계/포커스/간격/보조 버튼 기준만 소수의 역할 토큰으로 공유합니다. 주요 시작 버튼48px과 보조44px 등 의도적 차이는 기록합니다. 전체 CSS 재작성은 하지 않습니다.

## 문제로 판정하지 않은 것

- 타이틀과 초상은 실제 공개 픽셀에서 이웃 프레임 조각 없이 표시됩니다. 캐릭터별 크기의 의도적 차이와 배경 cover는 취향/구도이며 결함으로 보지 않았습니다.
- 375/430/431/600/601/700/701/768/1024/1366/1440 및812×375에서 측정한 일반 페이지 가로 overflow는0입니다. 이는 세로 가림/읽기 자연스러움 통과를 대신하지 않습니다.
- 타이틀의 숨겨진 main에 Tab이 들어간다는 가설은 실제로 재현되지 않았습니다. visibility:hidden 때문에 포커스가 이동하지 않았고 source/UI를 불필요하게 고치지 않습니다.
- core 이미지 실패 후 안정된 오류/다시 불러오기와 ready 복구를 확인했습니다. 긴 한글 오류는 실제 잘못된 파일 입력으로 추가 확인했습니다.
- 격리 마을 체크포인트에서 재콩 끝인사 장면/대사와 Escape 복귀, 해당 인사 저장을 확인했습니다. 이것을 새 전체 엔딩 완주 검사로 표시하지 않습니다.

## 검토 방법과 제한

공개 화면은 음소거 Chrome의 독립 컨텍스트와 유효 테스트 저장만 사용했습니다. 사용자 브라우저/저장에는 접근하지 않았습니다. DOM측정용 직렬화 보조 함수만 넣었고 게임 상태 setter는 쓰지 않았습니다. 실제 화면 캡처와 실제 입력 검사를 구분합니다. before 측정29화면 후 마지막 설정 버튼 선택자의 하네스 오류가 있었으며, 별도 before-supplement5화면에서 오류/마을/이미지 재시도를 보완했습니다. 그 하네스 오류를 제품 오류로 세지 않습니다. 각 실제 pageerror/HTTP error는0입니다(의도된 이미지 abort는 별도).

원본 근거: C:\workspace\springfire-review2\.release\ui-ux-review-2026-11-02\before 및 before-supplement. 제목/프롤로그/방법/설정/전투HUD/채취/마을 인사 일부를 봤으며 모든12단계의 모든 상태를 이번 가이드로 시각 검수했다고 주장하지 않습니다. 실제 iOS/주소창/실물 터치·청취·사람 조작감·스크린리더 제품은 미검증이며 접근성 인증이 아닙니다. 작은 전장의 글자는375px에서 축소되며 이 게임은 키보드·마우스 PC 전투 대상입니다. 이를 모바일 완전 지원으로 표시하지 않고 좁은 창 안내로 범위를 명확히 합니다.

## 최종 로컬 적용 결과

권고5건을 로컬에 반영했습니다. 코드 커밋 **591a3d6cd69d135a2ca9878a3877c1152a039a51**, 브랜치 feature/springfire-ui-ux-guide, 경로 C:\workspace\springfire-ui-ux입니다. UTC2026-11-01에 실행했으며 문서 날짜는 가이드와 같은 KST2026-11-02입니다. 최초 로컬 인계 시점에는 운영 a9718db를 유지하고 push/배포하지 않았습니다. 이후 승인된 공개 반영 결과는 아래 별도 절에 있습니다.

|항목|수정 전|수정 후 실측/동작|판정|
|---|---|---|---|
|UX-01 P2|1366×768 전장 bottom862.25, H/E top876.25|전장 bottom693.25, H top126.69·44px, E top192.56·59px.1024×768 최종장 전장 bottom646.75, U bottom716.75|해결. 핵심 행동과 전장이 함께 표시됨|
|UX-02 P2|Enter 무반응, Space가 회피|실제 Enter/Space 채취·길게 조사 성공. 장수 버튼 Space는 교대만, 전장 focus의 Space는 회피. blur 채널 취소 후 잎 소비0|해결. 포인터/키보드/취소 경로 공유|
|UX-03 P2|375px 알림이 전장 높이28.24%와 플레이어를 가림|전장 bottom416.5, 알림 시작416.5·예약 높이72px. 전장과 겹침0|해결. NPC 안내도 같은 전장 밖 영역|
|UX-04 P2|이름 ‘꺼짐’ 두 개|‘효과음’/‘동작 줄이기’의 고유 이름·설명·pressed 상태, 설정 재접속 유지|해결. 실제 스크린리더 제품은 미검증|
|UX-05 P3|역할값 분산|종이/본문/경계/포커스/4·8·12·16·24 간격/보조44·타이틀48/조작272/피드백72 토큰 공유|권고 범위 적용. 전체 CSS 재작성 없음|

전장 컨테이너에 키보드 focus와 명시적 안내를 추가했습니다. 시작/대화 종료/메뉴 복귀 후 실제 전장으로 focus를 돌려 버튼 Space와 전투 Space의 의미를 분리합니다. 기존 pause/loading/modal 조건이 충족되지 않으면 focus시키지 않습니다. 체력/의지 막대는 이름과 현재값을 노출합니다. 좁은 창의 PC 키보드·마우스 전투 안내는 지원 범위를 설명하며 터치 이동 기능을 만든 것이 아닙니다.

### 실제 최종 검사

- npm test:176/176 PASS; npm run test:release:15/15 PASS. npm run build의 vue-tsc와 Vite production build PASS. 기존 JS500kB 경고는 남습니다.
- npm run test:browser:guide PASS: P-01/전체 해금4-2 각각1440×900,1366×768,1024×768,1001/1000/999,800/799,768×1024,601/600,431/430,375×812,812×375. 가로 overflow0,1000px 이상 핵심 전장/H/E/U 가림 없음. 토글/오류 문구/모달 Tab·Escape·focus 복귀/입력 억제/합성 blur도 확인했습니다.
- npm run test:browser:review PASS: 제목 코어2종/단계 그림 지연·실패·취소·재시도, 실제8방향 공격/두 근접 장수/짧은 입력 보관, 자연 피격 뒤 H회복, 적 잎 줍기·화로 소비·재접속, 보스4종 목적 대화와 실제 이동, v5 이전,600/375px 터치 버튼. 의도한 이미지 abort는 mock 증거로 분리했고 정상 pageerror/HTTP error0입니다.
- npm run test:browser:ux PASS: 타이틀/방법/설정/대화, 신규·이어하기·새 게임 취소/확인·백업 복구, v2 이전, 반복 클릭/메뉴/실제 이동·회피·교대·기술/입력 정지,375/600px. 정상 pageerror/HTTP error0.
- node node_modules/tsx/dist/cli.mjs tests/review2-contract.ts PASS: 실제4-1 수비 실패/4-2 자연 패배·재시도·소지품 보존·새로고침, 실제 이전 완주에서 내보낸 마을 체크포인트 복귀, v4 이전/손상 저장 fallback,375/600/1024px. 기존 사용자의 저장을 사용하지 않았습니다.
- 모든 위 브라우저 결과의 빌드 묶음 SHA-256: **5a9651ee17054bb9e25e784cbbe6aa79cb29b207cd11130b946858cec1eb93d7**. 스크린샷 파일도 해당 결과 폴더에 있습니다.
- node scripts/audit-resources.mjs 및 dist 검사: 활성 소스/23개 공개 빌드 파일에 과거IP 문자열·자산 잔재 미발견. 별도 릴리스 검증의 lockfile/타입/단위/production build/패키지/HTTP와 manifest 결과는 .release/ui-ux-review-2026-11-02/handoff.json에 기록합니다. 해시는 권리 승인/서명 인증이 아니며 publicLaunchReady=false를 유지합니다.

### 근거와 코드 위치

- 전: C:\workspace\springfire-review2\.release\ui-ux-review-2026-11-02\before\game-1366x768.png, pickup-toast-375.png, settings-375.png 및 observations.json. 보충은 before-supplement입니다.
- 후: .release/ui-ux-guide-browser/P-01-1366x768.png,4-2-1024x768.png,feedback-375.png 및 result.json. 타이틀/도움말/대화 화면은 .release/player-ux-browser의1280/600/375 캡처입니다. 설정/오류 화면은 guide의 settings-error-375.png입니다. 최초 로컬 guide 캡처는 .release/ui-ux-deployment-2026-11-02/local-guide에 보존했고 현재 guide 경로는 공개 재검사 결과입니다. fullPage 캡처의 전체 높이와 실제 viewport768을 혼동하지 않도록 위 표의DOM 좌표를 함께 봅니다.
- src/App.vue: focusBattlefield/beginInteract/endInteract, combat-grid/feedback/controls, 설정 버튼 이름·설명. src/game/field.ts: down의 focus된 button Space 경계. src/style.css: 역할 토큰. src/player-ux.css: 데스크톱 두 영역/피드백 흐름/좁은 창 안내/키보드 focus. tests/ui-ux-guide-browser.ts: 최종 대상 회귀.
- 모델/단계/기하·충돌/보상/대사·서사/진행v6/저장변환과 모든 src/assets/public 및 package-lock.json은 baseline0737fa1과 내용이 동일합니다. game/field.ts의 입력 전달 가드만 전투 어댑터에서 바뀌었습니다. 보호 범위 비교는 .release/ui-ux-review-2026-11-02/state.json에 남깁니다.

### 최초 로컬 인계 시점의 실패 해석과 한계

최초 로컬 대상 검사에서 전장을 focus할 수 없어 여전히 장수 버튼에 Space가 전달되는 문제를 확인했고 실제 focus 가능한 region과 복귀를 추가했습니다. 다른 중간 실패는 메뉴 ‘닫기’에 Space를 누르고도 계속 pause라고 기대한 하네스의 잘못된 기대였습니다. 닫기는 정상 키보드 동작이므로 ‘닫힌 뒤 회피가 발생하지 않음’과 열린 동안 H/E/W 억제로 수정했습니다. 최종 대상 검사는 PASS입니다.

최초 로컬 인계 때는 새 코드로12단계 브라우저 재완주를 실행하지 않았습니다. 이후 승인된 배포 준비에서 이를 완료했으며 아래 결과가 최신 상태입니다. 기존 공개 버전의12단계 기록과 이번176개 모델 검사·영향받는 브라우저 경로를 구분합니다. 모든 장면의 시각 자연스러움, 사람 재미/조작감/청취/실제 OS 창전환/실물 터치·iOS/실제 스크린리더/200% 전체 흐름은 미검증입니다.375px 전장 내부 글자는 여전히 축소되며 완전한 모바일 전투 지원을 주장하지 않습니다. 접근성 정식 인증도 아닙니다.

기존 수채화 배경·초상·캐릭터 비율은 재제작하지 않았습니다. 차별적인 캐릭터 크기는 의도적 구도이며 같은 역할 간 불일치로 세지 않았습니다. 최초 로컬 인계 때 구현 차단은 없었고 온라인 반영에는 별도 승인이 필요했습니다. 이후 승인에 따른 배포 결과는 다음 절에 기록합니다.

## 승인 후 Git 연동 공개 배포 — 2026-11-02

사용자2026-11-01 23:50 UTC ‘배포’ 승인으로 위 로컬 개선을 기존 봄불 서비스에 반영했습니다. 원격 deploy/springfire-expedition의 실제 소스는 **e76404096601d2d5e3112865b20a2560a95e3ff7**, Railway 배포 **d5b20997-7950-42d4-8823-b35e224840fa SUCCESS**입니다. 공개 주소는 https://springfire-expedition-production.up.railway.app 입니다. 다른 서비스/main/사용자 저장은 바꾸지 않았습니다.

- 배포 직전 고정 lockfile→타입→모델176→production build→패키지/HTTP 재검증 PASS, 도구15/15 PASS. clean 소스와23개 파일의 strict manifest는 .release/runs/2026-11-01T23-52-37.328Z-3560/manifest.json입니다. publicLaunchReady=false와 사람/권리 승인은 기술 통과와 분리합니다.
- 이번 최종 UI 코드의 **로컬 빈 저장12단계 실제 브라우저 순차 완주 PASS**. 실제 키보드/포인터만 사용했고 상태 강제주입/진행 fixture는 없었습니다. 활성 구간 합계 **1060.04초**, 단계별 측정 wall 합계 1229.38초입니다. 이는 자동 입력의 측정이며 사람의 재미/목표시간 보장이 아닙니다. 자연 충전 의지100→실제 U버튼 궁극기, 단계별 새로고침/해금/보상, 반복 엔딩 추가보상0, 저장 내보내기·잘못된 파일 거부·취소·확인, 설정 지속/동작감소 인사 재생을 확인했습니다. 근거 .release/review2-campaign/result.json. 이전 ‘12단계 미실행’은 최초 로컬 인계 시점의 제한으로, 이 검사로 보완했습니다.
- 공개 대상 가이드 회귀 PASS: 전장/조작부가 함께 보이는1366/1024/1000px,375/600/중간폭/분기점 전후, 실제 Enter/Space 채취/길게 조사·focus 복귀·Space 회피 분리·blur 취소, 전장 밖 획득 알림, 고유 설정 이름/pressed/지속, 모달 focus·Escape/입력 억제. 공개 타이틀 UX도 신규/이어하기/새 게임 취소·확인·백업/옛v2저장 이전/방법·설정·대화/375·600px PASS입니다. 격리 QA 컨텍스트만 사용하고 종료했습니다. 정상 콘솔/HTTP 오류0; 의도된 통신 지연·실패는 별도 mock입니다.
- 공개 파일23개 모두200: byte exact 18개, CRLF/LF만 다른 텍스트 5개. private/없는 경로14개404. 공개 실제 바이트 묶음 **bdb58d657599ddd54cb81de414d3b5165e5633fe8b2c8aeb722b2acf3adc792b**, 로컬 **5a9651ee17054bb9e25e784cbbe6aa79cb29b207cd11130b946858cec1eb93d7**를 구분합니다. 라이선스/공지 보존, 옛 자산·내장 데이터 검사 PASS. 근거 .release/ui-ux-deployment-2026-11-02/public-files.json.
- 실제 공개 화면 픽셀은 public-guide의 P-01-1366x768.png/4-2-1024x768.png/feedback-375.png와 public-guide의 settings-error-375.png 및 public-ux의 타이틀·도움말·대화 캡처를 확인했습니다. 자동 PASS만으로 시각 자연스러움을 판정하지 않았습니다.

실제iOS/실물 터치 이동/청취/사람 조작감·재미/실제OS 창전환/스크린리더 인증/200% 전체 흐름은 여전히 미검증입니다.375px의 작은 전장 글자와PC 키보드·마우스 지원 범위, JS 대형chunk 경고는 남습니다. 이번 작업에 새 기능/난이도 조정은 없습니다.
