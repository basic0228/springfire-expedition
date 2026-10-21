import fs from 'node:fs';
import crypto from 'node:crypto';
const qa=JSON.parse(fs.readFileSync('qa/browser-results.json','utf8'));
const edge=JSON.parse(fs.readFileSync('qa/smoke-msedge.json','utf8'));
if(qa.completed.bossMax!==2100||!qa.checks.victory||!qa.checks.defeat||qa.errors.length)throw Error('Final 2100 HP QA has not passed yet');
const seconds=qa.completed.elapsed.toFixed(1),minutes=(qa.completed.elapsed/60).toFixed(2);
const hashes=fs.readdirSync('dist/assets').map(f=>({file:'dist/assets/'+f,sha256:crypto.createHash('sha256').update(fs.readFileSync('dist/assets/'+f)).digest('hex')}));
fs.writeFileSync('qa/build-hashes.json',JSON.stringify({created:new Date().toISOString(),hashes},null,2));
const md=`# 실제 QA 결과
검증일: ${qa.date}. Windows, Node 22.17.1/npm 10.9.2. Chrome ${qa.browser}, Edge ${edge.browser}. 최종 빌드 SHA-256은 qa/build-hashes.json 참조.

## 결과
**시험한 로컬 PC 브라우저 범위에서 시연 가능.** 열린 진행 차단 오류는 관찰하지 않았습니다. 사용자/외부 첫플레이 검증 및 미수행 환경까지 통과했다는 뜻은 아닙니다.

| 시험 | 상태 | 실제 결과/근거 |
|---|---|---|
| TypeScript/Vue 타입 검사 + production build | PASS | vue-tsc + Vite 6.3.1 완료. Phaser 번들 약 1.56MB, gzip 372KB 크기 경고만 있음 |
| 전투 규칙 자동 시험 | PASS 9/9 | qa/unit-test-results.txt. 정규화/경계/예고·피해/무적·쿨다운/유대/동시 사망/종료/재시작/30·60·120fps 시간 |
| Chrome 시작→안내→전투 | PASS | 실제 DOM 버튼 + 키 입력. qa/final-title.png, final-guide.png |
| 이동/회피/정지/blur | PASS | 키 이동, 짧은 Space 회피 발동, Esc 정지, blur 정지와 시계 정지. qa/browser-results.json checks |
| 1024×768 레이아웃/리사이즈 | PASS smoke | 캔버스 표시 및 캡처. qa/final-1024.png. 1440×1000 기본 테스트 |
| 일반 12 토벌→보스→승리 | PASS | 무적·스킵·상태변경 치트 없이 실제 키 자동 조작. ${seconds}초(${minutes}분). qa/result-victory.png |
| 보스 원형/십자와 유대 | PASS | 두 패턴·스틱 반격·유대 사용 ${qa.completed.skills}회. qa/boss-circle.png, boss-cross.png, bond.png |
| 패배→재시작 5회 | PASS | 각 run 초기 HP6/토벌0/유대0/스킬0, 캔버스1. 각 패배 HP0/피격6. qa/defeat.png 및 restartFive |
| 콘솔/필수 요청 | PASS (관찰 범위) | 최종 Chrome 예외/console error ${qa.errors.length}, HTTP 실패 ${qa.requests.length}. Edge 오류 ${edge.errors.length}. CDN/외부 에셋 요청 없음 |
| Edge 시작/이동/회피/정지/크기 | PASS smoke | qa/smoke-msedge.json. 완주 테스트는 Chrome에 한정 |
| 읽기 전용 상태 진단 | 확인 | __DEMO_STATE__ getter로 읽고 키를 전송. 스킵·피해·무적 조작 API 없음 |
| 동시 보스/플레이어 사망 | PASS 자동 규칙 | 플레이어 패배 우선, 결과 중복 금지. 실제 같은 tick 브라우저 연출은 미수행 |
| 오디오 | 기능 경로 확인/청취 미검증 | 사용자 제스처 이후 Web Audio 합성·음소거 UI. 실제 스피커 소리/음질/믹싱 평가는 하지 않음 |

## 측정과 수정 이력
- 초기 1800 HP 보스: Chrome 실제 키 조작 승리 169.5초, 5회 패배/재시작, 오류0. qa/balance-1800-results.json.
- 목표 3–5분에 맞춰 2100 HP로 조정 후 최종 ${seconds}초. 숙련 자동 조작 1회 측정이며 초회 인간 이용자 시간 분포는 미검증.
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
`;
fs.writeFileSync('docs/QA.md',md,'utf8');
let report=fs.readFileSync('docs/proposal-draft.html','utf8');
report=report.replace('HTML 기획보고 초안 v0.1 · 범위 승인 대기','HTML 기획보고 v0.2 · 핵심 범위 1안 사용자 승인 · 내부 시연 검증 완료');
report=report.replace('현재 추천은 사용자 확정이 아니다. 확인 전에는 두 안에 공통인 이동·공격·회피·피격·예고 전투 조각만 진행한다.','사용자가 1안 핵심 범위를 승인했다. 외부 IP 승인·계약·공개 배포와는 별개이다. 승인 범위에 맞춰 로컬 완주 데모를 구현했다.');
report=report.replace('이는 제작 판단이며 공식 스토리나 확정 발주가 아니다.','이는 제작 판단이며 공식 스토리나 외부 발주 확정이 아니다. 사용자 핵심 범위 승인을 받아 1안으로 로컬 데모를 제작했다.');
report=report.replace('현재 공통 프로토타입은 짧게 검증하며 3–5분 실측 보장은 후속 범위다.',`최종 Chrome 실제 키 조작 완주 ${seconds}초(${minutes}분). 일반 적 12마리와 보스 2패턴·유대 지원, 승패/재시작을 검증했다. 인간 초회 시간 분포는 미검증이다.`);
report=report.replace('승인 요청 범위','사용자 승인 범위 · IP 검토 별도');
report=report.replace('현재 초안은 플레이 테스트 성공을 주장하지 않는다. 최종 테스트 증거·단계별 실제 상태는 QA.md 및 STATUS.md에 기록한다.','최종 결과: 전투 자동 시험 9개, 타입검사/프로덕션 빌드, Chrome 키 조작 승리 및 패배/재시작 5회 통과. 관찰한 최종 Chrome 예외/콘솔 오류/필수 HTTP 실패 0. Edge 핵심 조작 smoke 통과. 세부 근거와 미수행 항목은 QA.md 및 STATUS.md에 기록한다.');
report=report.replace('지금 다음 작업: 공통 전투 조각 구현 → 빌드/브라우저 입력 검증 → 범위 응답 반영 → 완주/재시작 검증 → 보고서와 ZIP 정리.','다음 검토: 사용자 직접 플레이 피드백 → 정식 IP 디자인/능력/적 표현 검토 → 필요할 때 계정 재인증과 신규 private 저장소 생성. 현재 공개 배포·외부 연락은 수행하지 않았다.');
const actual=`<section><div class="eyebrow">13 / DELIVERED LOCAL BUILD</div><h2>최종 로컬 시연 결과 · 2026.10.21</h2><div class="grid"><div class="card"><h3>검증한 흐름</h3><p>시작 → 조작 안내 → 일반 적 12토벌 → 보스 2패턴 → 유대 지원 → 승리. 실제 Chrome 키 조작 시간 <b>${seconds}초 (${minutes}분)</b>. 이후 일반전 패배·결과 재시작 5회, HP/게이지/적/캔버스 초기화 확인.</p></div><div class="card"><h3>전달물</h3><p>Vue 3 + TypeScript + Phaser 3.90.0 소스·lockfile, dist 빌드, 의존성 설치 없이 실행하는 Node 로컬 서버, README, QA 근거, D1–D7 상태, 에셋 명세, HTML 보고서. start-demo.cmd 후 http://127.0.0.1:4173/ 접속.</p></div></div><p>환경: Chrome ${qa.browser}, Edge ${edge.browser} smoke, Windows/Node22.17.1. 자동 판정 시험9/9·타입/빌드 통과. 최종 관찰 예외/콘솔 오류0. JS 1.56MB 경고, 실제 음향 청취·Firefox/Safari/모바일·저사양·독립 인간 첫플레이·영상 촬영은 미수행.</p><p>보스 HP는 1800에서 2100으로 조정했다. 회피0.24초/재사용1.15초, 피격보호0.9초, 스틱재사용0.4초, 유대100/재사용12초. 전투 능력과 수치는 창작 제안이다. 최초169.5초 측정은 이력으로 보존했다.</p><p>저장소: https://github.com/basic0228/magical-chiikawa-action-demo · 소유자 basic0228 · PRIVATE · main 푸시 확인. 사용자 재인증 후 신규 저장소를 생성했으며 새 배포환경/외부 시연 URL 없음. 자격증명 생성/권한 확대 없음.</p><p>아래는 직접 실행한 임시 전투 화면이다. 공식 상품사진·MV가 아니며 지원 2명과 십자 예고가 함께 보인다.</p><img alt="실제 실행: 임시 보스 십자 예고와 3인 유대" style="width:100%;border-radius:16px" src="data:image/png;base64,${fs.readFileSync('qa/boss-cross.png').toString('base64')}"></section>`;
report=report.replace('<footer>',actual+'<footer>');
// The old stage table is the first draft snapshot. Label its date and point to actual completion.
report=report.replace('초안 작성 시 상태','최종 실제 상태');
for(const [before,after] of [
 ['자료 텍스트 검토/보고서 초안 완료, 기술 검증 진행','완료: 자료 텍스트/보고서/고정 의존성 설치·타입·빌드'],
 ['공통 전투 조각 진행 가능','완료: 이동·공격·회피·피격 통합 및 검증'],
 ['공통 상태 구조 진행 가능, 콘텐츠 승인 대기','완료: 승인 범위 일반 적·보스 전환·승패·재시작'],
 ['범위 승인 대기','완료: 핵심 범위 승인 후 2패턴 구현·실플레이'],
 ['공통 임시 표현 진행 가능','완료: 도형 캐릭터·유대·마법·UI·합성음'],
 ['미실시. 공개 배포 검증 제외','완료: 로컬 Chrome/Edge 검증. 공개 배포 제외'],
 ['후속 통합','완료: HTML·README·QA·빌드·ZIP 정리']
])report=report.replaceAll(before,after);
report=report.replace('그림 관찰 · 직접','그림 관찰 · 직접');
fs.writeFileSync('docs/proposal.html',report,'utf8');
fs.mkdirSync('public/docs',{recursive:true});fs.mkdirSync('dist/docs',{recursive:true});
for(const root of ['public/docs','dist/docs']){fs.writeFileSync(root+'/proposal-draft.html',report,'utf8');fs.writeFileSync(root+'/proposal.html',report,'utf8');}
let status=fs.readFileSync('docs/STATUS.md','utf8').split('\n## 최종 통합 갱신')[0];
status+=`\n## 최종 통합 갱신 — ${qa.date}\nD1–D7의 로컬 핵심 산출물 통합 완료. 1안 핵심 범위 사용자 승인 후 구현. 전투9/9·타입/빌드·Chrome 시작~승리(${seconds}초)·패배/재시작5회·Edge smoke 통과. 짧은 키 입력 누락을 keydown 요청 보존으로 수정하고 최종 회귀. 위 표의 진행 항목 중 완주/재시작·대표 캡처/QA/HTML·ZIP 패키징을 마쳤으며 원격 private 저장소와 main 푸시 완료, 배포는 미완료. 과거 상태는 진행 이력으로 보존. QA.md에 미수행 항목 명시.\n`;
fs.writeFileSync('docs/STATUS.md',status,'utf8');
console.log(JSON.stringify({seconds,minutes,hashes,chrome:qa.browser,edge:edge.browser,reportBytes:Buffer.byteLength(report)}));

