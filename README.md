# 작은 장수들: 봄불 원정대

## 현재 작업 기준 — 2026-11-02

- 프로젝트 폴더: C:\workspace\springfire-expedition 하나를 사용합니다.
- GitHub: https://github.com/basic0228/springfire-expedition (비공개)
- 운영 배포 브랜치: deploy/springfire-expedition. 기능 작업은 같은 폴더의 Git 브랜치에서 이어갑니다.
- origin은 위 GitHub 저장소에 직접 연결됩니다.
- 같은 프로젝트의 새 작업은 이 폴더에서 수정하고 Git 커밋과 브랜치로 관리합니다. 단계별 프로젝트 복사본을 만들지 않습니다.
- 이전 작업본 9개: C:\workspace\_archive\springfire-2026-11-02. 원래 경로, 브랜치, 커밋은 보관 폴더의 INDEX.json에 기록했습니다.
- 현재 운영 소스: e76404096601d2d5e3112865b20a2560a95e3ff7. 로컬의 후속 문서 정리 커밋은 별도이며, 저장소 이름 변경으로 게임 소스가 배포되지는 않았습니다.

## 모바일 전투 개발본

현재 로컬의 feature/mobile-combat에 이동 스틱, 공격·조준, 회피, 기술 조준·취소, 장수 교대와 조사·회복을 적용했습니다. 가로·세로 화면과 터치 조작 자동/켜기/끄기, 고정형 스틱 설정을 제공합니다. [조작과 검사 방법](docs/MOBILE_COMBAT.md)을 참고하세요. PC 미리보기에서는 환경설정 → 화면 조작 표시 → 켜기로 확인할 수 있습니다.

시작 이야기·미션·종료 대화는 화면 아래에 큰 캐릭터 초상과 이름표, 오른쪽 대사를 붙이는 RPG식 대화창으로 바꿨습니다. [대화창 구성](docs/DIALOGUE_UI.md)을 참고하세요.

## 운영 버전 및 실행

**UI/UX 가이드 권고를 반영하고 공개 배포한 버전**입니다. 데스크톱 전장/조작 배치, 키보드 상호작용과 focus, 전장 밖 획득 안내, 설정 이름과 역할 토큰을 개선했습니다. 규칙·저장·서사·아트는 유지합니다. 승인 후 기존 Git 연동으로 배포했고 공개 소스는 e76404096601d2d5e3112865b20a2560a95e3ff7입니다. 공개 주소: https://springfire-expedition-production.up.railway.app

- 경로: C:\workspace\springfire-expedition
- 브랜치: deploy/springfire-expedition
- 코드: 591a3d6cd69d135a2ca9878a3877c1152a039a51
- 미리보기: http://127.0.0.1:63430

```powershell
cd C:\workspace\springfire-expedition
npm run build
$env:SPRINGFIRE_PORT='63430'
node scripts/serve.mjs
```

Node22와 고정 lockfile/기존 의존성을 사용합니다. 이미 켜진63430은 중복 시작하지 않고, dist를 다시 빌드하면 본인이 시작한 서버만 확인 후 재시작합니다.

이동 WASD/방향키, 바라보는 쪽 공격 J, 클릭한 쪽 공격 마우스, 기술 K, 회피 Space, 교대1/2/3/Q, 조사/채취/줍기 E, **버섯 먹기 H**, 해금 기술 L/U입니다. 버섯은 체력20을 회복하며 가득 찬 체력에서는 소비하지 않습니다. 마른 잎을 E로 주워, 화로 곁에서 E를 길게 눌러 한 장을 넣습니다. 부족하면 화로 곁의 예비 잎을 먼저 주울 수 있습니다. 화면의 버섯/줍기 버튼도 작동합니다. 전체 이동/전투의 가상 조이스틱은 없습니다.

타이틀 → 게임 시작/이어하기 → 초상 대화 → 플레이 흐름, 도움말/설정/대화 다시보기를 유지합니다. 메뉴/대화/포커스 이탈 중 시뮬레이션과 아이템 입력은 정지합니다. 저장 v6은 이전 v1~v5를 읽으며 원래 키는 보존합니다. 다른 주소/포트로 옮길 때 환경설정의 명시적 내보내기/가져오기를 사용합니다. v6 파일을 구버전 공개 게임에 가져오는 역방향 변환은 지원하지 않습니다.

```powershell
npm run release:verify
npm run test:release
npm run test:browser:guide
npm run test:browser:review
npm run test:browser:ux
npm run test:browser
node node_modules/tsx/dist/cli.mjs tests/review2-contract.ts
node scripts/audit-resources.mjs dist
```

브라우저 검사는63430의 최종 dist와 독립 QA 저장을 사용합니다. 기존 장별 하네스는 과거 UI용이며 새 검증을 대신하지 않습니다. 타이틀 UX 하네스는 WebP 코어 게이트/비동기 진입/v6에 맞춰 유지합니다. 현재 변경과 전후 근거/한계는 [UI_UX_REVIEW_2026-11-02.md](docs/UI_UX_REVIEW_2026-11-02.md), 이전 리뷰는 [REVIEW2.md](docs/REVIEW2.md), 이어가기 상태는 [SESSION_HANDOFF.md](docs/SESSION_HANDOFF.md)에 기록합니다. 실제 사용자 재미·조작감·청취·iOS는 별도 검수 항목입니다.
