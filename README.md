# 작은 결계의 마지막 대치
내부 제안·검토용 PC 웹 액션 토벌 데모. 콜라보는 작업 가정이며 공식 계약·IP 사용 승인을 의미하지 않습니다. 모든 전투 능력·규칙·적은 게임용 창작입니다. 공식 상품사진·MV·음원·타 프로젝트 코드는 복사하지 않았습니다.

사용자가 핵심 범위 1안(전장 1개, 치이카와 조작 1명, 하치와레/우사기 지원 연출, 일반 적 1종, 창작 임시 보스 1종/2패턴, 3–5분 목표)을 승인한 뒤 구현했습니다. 실제 플레이 시간과 검증 제한은 docs/QA.md를 보세요.

## 바로 실행
Node.js 22 이상이 설치된 Windows에서 이 폴더의 **start-demo.cmd**를 실행하고 http://127.0.0.1:4173/ 를 여세요. 또는:
```powershell
node scripts/serve.mjs
```
동봉 dist 빌드를 제공하므로 이 경로는 npm 설치가 필요 없습니다. 인터넷이 없어도 실행됩니다. 로컬 전용 서버이며 외부 시연 URL이 아닙니다. 종료는 Ctrl+C. 포트가 사용 중이면 기존 서버를 먼저 종료하거나 기존 로컬 데모를 여세요. HTML을 직접 더블클릭하는 file: 경로는 지원하지 않습니다.

## 개발/재빌드
```powershell
npm ci --cache .npm-cache
npm run dev
npm test
npm run build
node scripts/serve.mjs
```
빌드는 vue-tsc 타입검사 후 Vite 프로덕션 번들을 생성합니다. lockfile과 정확한 버전을 고정했습니다. Node 22.17.1/npm 10.9.2/Windows에서 설치·빌드한 근거는 QA 문서에 기록합니다. Vite CLI 개발/preview 서버도 127.0.0.1에만 바인딩합니다.

## 조작과 규칙
- WASD/방향키 이동: 대각선 속도 정규화, 전장 안으로 제한.
- J 또는 클릭 유지: 가장 가까운 적을 향해 스틱 공격. 사거리 110 + 대상 반경, 재사용 0.4초.
- Space: 방향키 쪽으로 0.24초 회피/무적, 재사용 1.15초. 무방향이면 마지막 이동 방향.
- K: 유대 100 + 재사용 12초 조건. 모든 적 타격(보스 45), HP 1 회복, 보호 0.7초. 두 동료는 지원 연출이며 별도 AI가 없습니다.
- Esc/버튼: 일시정지. 브라우저 blur 시 자동 정지, 명시적으로 계속하기.
- 피격 무적 0.9초, 체력 6. 한 위험 인스턴스는 한 번만 피해. 예고 중 피해 없음.
- 일반 적 3마리씩 4번(18초 간격), 총 12마리. 12 토벌 + 게임시간 75초 이상에 보스. 전환 시 HP 최대 2칸 회복.
- 보스 원형 낙하와 십자 띠를 번갈아 사용. 예고 후 2.5초 빈틈. 스틱 피해는 평시 2 / 빈틈 10, 보스 HP 2100.
- 같은 단계에 동시 사망하면 플레이어 패배 우선. 결과 뒤 전투 상태 정지, 재시작은 새 run ID로 초기화.
- 게임 시간은 일시정지를 제외합니다. 과도한 프레임 지연 시 한 렌더 프레임에 최대 0.1초만 처리해 복귀 피해 누적을 방지합니다.

## 구조
- src/App.vue: 메뉴·안내·HUD·결과·설정, Phaser 생성/destroy 수명.
- src/game/scene.ts: Phaser 입력/고정 소단계 갱신·캔버스 렌더·예고/효과.
- src/game/combat.ts: 테스트 가능한 TypeScript 전투 상태/판정. Scene이 단일 인스턴스를 소유합니다.
- src/game/audio.ts: 사용자 제스처 뒤 Web Audio 합성 효과음. Phaser 오디오 로더는 사용하지 않습니다.
- tests/: 판정 경계 자동 테스트, Chrome 실제 키 입력을 이용한 완주/재시작 검증.
- docs/: HTML 보고서, QA, 에셋 명세, 단계별 상태, 환경 상태.
- qa/: 검증 캡처와 JSON 근거. __DEMO_STATE__는 읽기 전용 진단이며 스킵/무적/피해 명령이 없습니다.
- dist/: 검증한 프로덕션 빌드. scripts/serve.mjs는 Node 표준 라이브러리만 사용하는 로컬 정적 서버입니다.

## 기술 결정
Phaser 3.90.0, Vue 3.5.13, TypeScript 5.7.3, Vite 6.3.1, @vitejs/plugin-vue 5.2.3.
공식 template-vue-ts 설명은 Phaser 3이지만 실제 main/package.json은 4.0.0이어서 템플릿을 복제하지 않고 최소 통합 구조를 직접 작성했습니다. 공식 3.90 API 기준으로 검사했습니다.
참고: https://raw.githubusercontent.com/phaserjs/template-vue-ts/main/package.json
https://docs.phaser.io/api-documentation/3.90.0/class/scene

백엔드·Spring·PostgreSQL·로그인·원격 저장·과금·분석 수집은 없습니다. 원문 이미지와 노래는 플레이 자산에 포함하지 않습니다. 프레임 좌표를 Vue 반응형 상태로 관리하지 않으며 HUD 읽기용 스냅샷만 제공합니다.

## 저장소·배포
실제 저장소: [https://github.com/basic0228/magical-chiikawa-action-demo](https://github.com/basic0228/magical-chiikawa-action-demo). 소유자 basic0228, 공개 범위 PRIVATE, 기본 브랜치 main. origin은 이 신규 게임 저장소만 가리키며 main 푸시를 완료했습니다. 사용자 재인증 후 계정을 실제 확인했고, 신규 자격증명 생성·권한 확대는 수행하지 않았습니다. 검증된 게임 기준 커밋은 eb8e1a8101b49ada7583a99580e0de8be6e08b3f이며, 문서 갱신 후의 최신 커밋은 git rev-parse HEAD 및 origin/main으로 확인할 수 있습니다.
Railway는 향후 신규 환경 후보일 뿐 프로젝트·서비스·시연 URL을 만들지 않았습니다. 공개 배포·외부 연락 없음. 비공개 Git과 시연 URL 접근 제한은 별개입니다. 게임 전용 신규 환경만 사용합니다.

## 검토·운영
docs/proposal-draft.html은 기획 초안, docs/proposal.html은 실제 결과를 반영하는 최종 내부 검토본입니다. 시연 영상은 미촬영입니다. 소개와 30–60초 시연 구성/피드백 양식은 보고서에 있습니다. 알려진 문제와 실제 브라우저 범위는 docs/QA.md에 표시합니다.



## GitHub 계정 재인증 이력 — 현재 완료
초기 점검에서는 basic0228 토큰이 invalid였다. 사용자가 직접 재인증한 뒤 gh auth status와 gh api user로 basic0228 인증을 확인했고, 신규 비공개 게임 저장소 생성과 main 푸시를 완료했다. 아래 절차는 추후 재인증이 필요한 경우의 안내이다. 에이전트는 로그인·토큰 발급·권한 변경을 실행하지 않았다.

1. Windows PowerShell에서 아래 명령으로 기존 계정의 웹 재인증을 시작합니다.
   ```powershell
   gh auth login --hostname github.com --web
   ```
2. CLI가 표시하는 일회용 코드를 사용자가 직접 확인하고, 안내된 GitHub 브라우저 화면에 입력합니다. 브라우저에 로그인한 계정이 **basic0228**인지 확인합니다. 다른 계정이면 basic0228로 전환합니다.
3. Git 전송 방식 질문이 나오면 현재 사용 중인 HTTPS 방식을 유지합니다. SSH 키 생성/업로드나 추가 scope 옵션은 선택하지 않습니다. 브라우저에 표시되는 요청 권한을 확인하고, 기존 권한을 넘어서는 확대나 신규 자격증명 수동 생성이 필요하면 별도 승인 후 진행합니다. 토큰을 대화나 문서에 붙여 넣지 않습니다.
4. 재인증을 완료한 뒤 아래 읽기 명령으로 성공과 계정을 확인합니다.
   ```powershell
   gh auth status --hostname github.com
   gh api user --jq .login
   ```
   마지막 출력이 **basic0228**이고 상태가 정상이어야 합니다. 인증 완료 사실만 알려주면 됩니다.
5. 위 재인증 명령 자체는 저장소 생성·푸시·배포를 수행하지 않습니다. 별도의 승인된 작업으로 현재 신규 비공개 저장소와 main 푸시는 완료했고, 외부 시연 URL·Railway 배포는 없습니다.

명령과 절차는 이 PC에 설치된 gh auth login --help 및 gh auth status 출력으로 확인했습니다. 인증정보 저장은 GitHub CLI의 사용자 재인증 과정에서 처리되며, 에이전트가 자격증명을 직접 만들거나 변경하지 않습니다.
