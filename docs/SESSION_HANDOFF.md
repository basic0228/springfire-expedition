# 봄불 게임 이어가기 — UI/UX 가이드 권고 로컬 반영

- 현재 경로 C:\workspace\springfire-ui-ux, 브랜치 feature/springfire-ui-ux-guide, 기준0737fa1004c4fb047f5118b45d82df703916bd1f. 기존 C:\workspace\springfire-review2와63420은 보존했습니다. 코드 커밋 591a3d6cd69d135a2ca9878a3877c1152a039a51. 후속 문서 커밋의 최종 HEAD/clean과 릴리스 manifest는 .release/ui-ux-review-2026-11-02/handoff.json에서 확인합니다.
- 공개/원격은 **a9718dbd7bf67072584a64cd35d18136d4fff497**, https://springfire-expedition-production.up.railway.app. 기존 배포 f322a3a7-c05c-4288-9745-3686d9ceb66d SUCCESS 기록은 이전 배포의 결과입니다. 이번에는 공개 HTTP200/제목과 ls-remote의 deploy SHA/main SHA만 읽어 재확인했고 새로운 배포를 만들지 않았습니다. main=a75d26c6cb4b8191b19b25992f99b172dfcd8a00. 다른 서비스/DB/권한을 변경하지 않았습니다.
- UI_UX_COMMON_GUIDE v1.0 원문을 Library read로 확보했습니다. 발견4건P2(전장/조작 세로가림, Enter/Space 상호작용, 전장 위 알림, 토글 이름)와1건P3(역할 토큰)을 수정했습니다. 게임 규칙/난이도/보상량/서사/저장v6/아트·public/lockfile은 유지합니다. 전체 CSS/게임 재설계가 아닙니다.
- 최종176모델/15도구/타입/production build, 대상 가이드·기존 리뷰·타이틀UX·자연패배/저장 계약 브라우저 PASS. 빌드 묶음 5a9651ee17054bb9e25e784cbbe6aa79cb29b207cd11130b946858cec1eb93d7. 격리QA 컨텍스트·테스트 저장만 사용하고 모두 종료했습니다. 상세 증거·전후 수치는 [UI_UX_REVIEW_2026-11-02.md](UI_UX_REVIEW_2026-11-02.md).
- 이번 수정은 **로컬만**. push/자동배포 승인 없음. 원격은 바꾸지 않았습니다. 8의 경제/상점/강화는 여전히 후속 아이디어이며 구현하지 않습니다.
- 제한: 이번 코드 전체12단계 신규 브라우저 완주 미실행, 사람 재미/조작감/청취/실제iOS·OS창전환·스크린리더·200%전체 흐름 미검증.375px는 PC 전투의 작은 창이며 완전한 터치 이동 지원 없음. JS 대형chunk 경고 유지.

## 실행

현재 본인 미리보기 http://127.0.0.1:63430. 소유 프로세스는 .release/ui-ux-review-2026-11-02/preview-process.json. 새로 실행할 때:

```powershell
cd C:\workspace\springfire-ui-ux
npm run build
$env:SPRINGFIRE_PORT='63430'
node scripts/serve.mjs
```

서버가 이미 있으면 중복 시작하지 않습니다. dist가 바뀌면 본인의63430만 확인 후 재시작하며 다른 서버는 건드리지 않습니다. npm run test:browser:guide / test:browser:review / test:browser:ux는 이 주소를 기본으로 사용합니다. contract 하네스의 이전 실제 완주 마을 fixture 출처와 SHA는 .release/ui-ux-review-2026-11-02/fixture-provenance.json에 있습니다. release:verify는 고정 lockfile 설치→타입→모델→build→패키지/HTTP 순서입니다.

공식 컨텍스트 압축 기능은 제공되지 않아 이 인계 요약만 갱신했습니다. 실제 세션 압축을 수행했다고 주장하지 않습니다. ORIPA는 별도 작업입니다.
