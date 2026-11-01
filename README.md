# 작은 장수들: 봄불 원정대

**두 번째 플레이 리뷰의 배포 완료 버전**입니다. 초기 그림 로딩, 보스 추적, 공격 방향/입력, 보스 목적 대화, 버섯 보관/섭취와 마른 잎/화로를 개선합니다. 검증 커밋 a9718dbd7bf67072584a64cd35d18136d4fff497를 기존 Git 배포 브랜치에 fast-forward push했고 Railway SUCCESS와 공개 대상 검사를 확인했습니다. 공개 주소: https://springfire-expedition-production.up.railway.app

- 작업 경로: `C:\workspace\springfire-review2`
- 브랜치: `feature/springfire-gameplay-review`
- 기준: `eeb15742b5fa5c66250ff5641c4da5dfce0922e2`
- 본인 로컬 미리보기: http://127.0.0.1:63420

Node22와 기존 설치를 사용합니다. 미리보기 서버가 없는 경우:

```powershell
cd C:\workspace\springfire-review2
npm run build
$env:SPRINGFIRE_PORT='63420'
node scripts/serve.mjs
```

서버는 시작 시 파일 목록과 매 요청의 동일 바이트 해시를 검사합니다. dist를 다시 빌드하면 본인이 띄운 서버만 종료하고 재시작하세요. 사용 중인 포트의 다른 프로세스는 종료하지 마세요.

이동 WASD/방향키, 바라보는 쪽 공격 J, 클릭한 쪽 공격 마우스, 기술 K, 회피 Space, 교대1/2/3/Q, 조사/채취/줍기 E, **버섯 먹기 H**, 해금 기술 L/U입니다. 버섯은 체력20을 회복하며 가득 찬 체력에서는 소비하지 않습니다. 마른 잎을 E로 주워, 화로 곁에서 E를 길게 눌러 한 장을 넣습니다. 부족하면 화로 곁의 예비 잎을 먼저 주울 수 있습니다. 화면의 버섯/줍기 버튼도 작동합니다. 전체 이동/전투의 가상 조이스틱은 없습니다.

타이틀 → 게임 시작/이어하기 → 초상 대화 → 플레이 흐름, 도움말/설정/대화 다시보기를 유지합니다. 메뉴/대화/포커스 이탈 중 시뮬레이션과 아이템 입력은 정지합니다. 저장 v6은 이전 v1~v5를 읽으며 원래 키는 보존합니다. 다른 주소/포트로 옮길 때 환경설정의 명시적 내보내기/가져오기를 사용합니다. v6 파일을 구버전 공개 게임에 가져오는 역방향 변환은 지원하지 않습니다.

```powershell
npm run release:verify
npm run test:release
npm run test:browser:review
npm run test:browser:ux
npm run test:browser
node node_modules/tsx/dist/cli.mjs tests/review2-contract.ts
node scripts/audit-resources.mjs dist
```

브라우저 검사는63420의 최종 dist와 독립 QA 저장을 사용합니다. 기존 장별 하네스는 과거 UI용이며 새 검증을 대신하지 않습니다. 타이틀 UX 하네스는 WebP 코어 게이트/비동기 진입/v6에 맞춰 유지합니다. 현재 변경과 근거/한계는 [REVIEW2.md](docs/REVIEW2.md), 이어가기 상태는 [SESSION_HANDOFF.md](docs/SESSION_HANDOFF.md)에 기록합니다. 실제 사용자 재미·조작감·청취·iOS는 별도 검수 항목입니다.
