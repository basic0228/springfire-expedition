# 현재 작업 — 2026-11-03 도입부 이후 모바일 플레이 화면

- 사용자 실기기 사진에서 도입부와 플레이의 시각적 단절을 확인했습니다. 이전 검수는 정렬·잘림 위주여서 작은 지도+큰 조작표 구조를 놓쳤습니다. 현재는 모바일 실제 보이는 영역 전체의 추적 카메라, 좌우 하단 반투명 조작부, 미해금 행동 숨김, 지역 지도로 보완합니다.
- 월드/충돌/전투/진행/저장 모델은 유지하며 PC는 전체 지도 카메라로 돌아갑니다. 새 화면/조준 투영·지역 지도 입력 해제·회전·작은 높이 검수를 추가하고 기존 동작 검사를 유지합니다.
- 공통 가이드2.2, 프로젝트 가이드1.3, [새 검토 기록](MOBILE_PRESENTATION_REVIEW_2026-11-03.md)을 참고합니다. 최종 소스/검증/운영 배포와 실제 공개 결과는 `.release/immersive/deployment.json`, 수정 전은 `before`, 후보는 `candidate`에 남깁니다. 이전 운영 버전 결과를 이번 검증으로 대신하지 않습니다.

---

# 이전 작업 — 2026-11-03 전체 화면 정렬 적용

- 사용자 요청은 공통 가이드를 화면 전반에 적용하는 것입니다. 지도 카드·메뉴·설정·기록 교체·새 게임·도움말·일시정지/결과·대화/퍼즐·PC 조작부를 같은 기준선·역할별 크기·간격으로 정리합니다.
- 프로젝트 가이드 [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) 1.2와 [전체 화면 적용 기록](SCREEN_ALIGNMENT_REVIEW_2026-11-03.md)에 적용값·예외·검사 범위를 반영했습니다. 전투/단계/진행 모델과 기존 자산은 보존합니다.
- 같은 프로젝트 폴더와 운영 브랜치를 사용합니다. 최종 소스·기술/화면/기능 검사·운영 배포 ID는 `.release/sitewide/deployment.json`, 전후 화면은 `.release/sitewide/before/local/public`을 확인합니다. 이전 검증을 이번 검증으로 표시하지 않습니다.

---

# 이전 작업 — 2026-11-03 디자인 가이드 동기화

- 사용자 요청에 따라 공통 가이드를 v2.1, 봄불 디자인 적용 기준을 v1.1로 갱신했습니다. 별도 수치가 없을 때의 판단 규칙, 역할별 예외, 실제 버튼 수치, 낮은 PC 창·짧은 가로·크기 변경 대응과 검수 기준을 반영했습니다.
- [UI_UX_COMMON_GUIDE.md](UI_UX_COMMON_GUIDE.md)는 범용 원칙, [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)는 봄불의 선택값과 의도한 예외, src/design-tokens.css와 컴포넌트는 실제 구현값의 기준입니다. 루트 AGENTS.md가 UI 작업 전 두 가이드를 확인하도록 연결합니다.
- 이번 변경은 문서만 갱신합니다. 아래 정렬 구현 42c344b의 운영 검증은 완료: 로컬 화면53·기능30, 운영 화면53·모바일 입력13 PASS. 운영 배포 5e4c5373-730b-4669-a8d7-02e88c4555f2, 상세 .release/layout-fix/deployment.json. 이 결과를 후속 문서 커밋에서 새로 실행한 검사로 표시하지 않습니다.

---

# 이전 작업 — 2026-11-03 버튼 정렬 기준과 레이아웃 보완

- 사용자 사진의 핵심은 버튼 폭·높이·기준선·간격의 정돈입니다. 가림 위주로 검토했던 범위를 보완해 [UI_UX_COMMON_GUIDE.md](UI_UX_COMMON_GUIDE.md)를 재작성했습니다. 루트 AGENTS.md가 UI 작업 시 이 기준을 먼저 참고하도록 연결합니다.
- 타이틀을 주요 행동 전체 폭 + 보조2×2로 정렬했습니다. 사진의 서로 다른 내용 너비와 링크가 같은 줄에 섞이던 구조를 바꿨습니다. 기존 시작/설정/지도/새 게임 확인·백업 동작은 유지합니다.
- 추가 발견4건도 보완: 진입 스크롤 초기화, 낮은 PC 창·900px 분기점 대응, 짧은 모바일 가로 조작부, resize 후 스틱 중심. 상세 [UI_ALIGNMENT_REVIEW_2026-11-03.md](UI_ALIGNMENT_REVIEW_2026-11-03.md).
- 후보53개 실제 화면 PASS, 정렬·잘림 이상0, 콘솔·HTTP 오류0. 최초 후보의 마지막 타이틀 resize 하네스 오류는 표시 여부/게임 화면 조건을 확인하도록 고쳐 재검사했습니다. 원본 관찰은 .release/layout-audit, 보완 후는 .release/layout-fix/local/public에 기록합니다.
- 현재 작업 폴더는 동일한 C:\workspace\springfire-expedition, 운영 브랜치는 deploy/springfire-expedition. 최종 릴리스·입력 회귀와 운영 소스/배포 ID·공개 검증은 .release/layout-fix/deployment.json을 확인합니다. 이전 운영 기록은 아래 날짜별 이력입니다.

---

# 이전 작업 — 2026-11-03 공통 디자인 검토·개선 및 운영 반영

- 단일 경로 C:\workspace\springfire-expedition. 게임 코드 기준 0468fb6. 기존 모바일·RPG 대화창을 포함해 공통 토큰, 모바일 도움말 우선순위, 한글 버튼 줄바꿈, 상단44px 조작, 퍼즐 초점·스크롤을 개선했습니다.
- 기준/검토: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [DESIGN_REVIEW_2026-11-03.md](DESIGN_REVIEW_2026-11-03.md). 외부 공통 가이드 원문은 이번 환경에서 재확보하지 못했고, 이전 검토서와 v1.1을 읽은 관련 대화의 원칙 요약을 대조했다는 한계를 명시했습니다.
- 릴리스 lockfile/타입/단위/build/패키지/HTTP PASS, 도구15 PASS, 브라우저40항목(디자인5/터치13/기술3/대화5/PC5/흐름9) PASS. 구형 조이스틱 미지원 문구의 검사 기대값을 갱신한 뒤 저장 흐름도 통과했습니다.
- 최종 파일 집합 SHA-256 c66ffefe706bbdbbd6cbd6093432fa8e30df58ce57c29e94201f2488d0e139cf. src의 전투·저장·단계·보상 모델과 기존 자산/lockfile은 운영 e764040과 같습니다. 배포 문서·검사 기대값의 후속 변경은 제품 빌드에 영향을 주지 않습니다.
- 사용자가 검토·적용·검증 후 운영 배포를 명시적으로 요청했습니다. 기존 deploy/springfire-expedition 브랜치와 Railway 서비스 adc02387-6b13-44d8-aca4-1f92777fdddd를 사용합니다. 최신 성공 소스·배포 ID와 공개 검증은 .release/design-guide/deployment.json, public-files.json, qa-public를 확인합니다. 이전 운영 버전 정보는 아래 날짜별 기록입니다.
- 로컬 http://127.0.0.1:63430, 운영 https://springfire-expedition-production.up.railway.app. 로컬 미리보기 소유 기록은 .release/workspace-cleanup-2026-11-02/preview-process.json.
- 실제 기기·청취·모바일 전체 완주 미검증. 이전 2-1 자동 플레이 실패는 원정 기록으로 남기고 대상 UI 검사 통과와 구분합니다.

---

# 이전 작업 — 2026-11-03 하단 캐릭터 대화창

- 같은 C:\workspace\springfire-expedition / feature/mobile-combat에서 모바일 작업에 이어 대화창 배치를 수정했습니다. 운영 배포는 하지 않았습니다.
- 큰 캐릭터 초상 왼쪽, 이름표 아래, 대사 오른쪽의 짙은 녹색 하단 창입니다. 시작·미션·쉼터·재시도·인물·클리어·퍼즐·엔딩에 공통 적용했습니다.
- 시작/지도 다시보기는 해당 스테이지 풍경, 플레이 중에는 멈춘 전장을 배경으로 사용합니다. 발화자 변경 시 초상·이름이 바뀝니다. 이전 pause/result 창은 대화 뒤에 겹쳐 표시하지 않습니다.
- 기존 캐릭터 아틀라스/풍경을 재사용하고 저장·전투 모델을 변경하지 않았습니다. 세로/짧은 가로 화면, 대화 키보드/터치, 긴 내용 스크롤, 동작 줄이기 대응입니다.
- 최종 빌드 파일 집합 SHA-256: 9584fee2bf7173dd13da260a37aad314f81f57f453f04ef1f9e54dfc0df5314e. 타입/빌드, 최종 대화 브라우저5, PC회귀5, 자원23파일 통과. PC회귀는 첫 클릭 응답 시간 초과 후 같은 빌드 단독 재검사로 통과했습니다. 첫 대화 빌드의 모바일 입력 회귀13도 통과했습니다. 상세는 [DIALOGUE_UI.md](DIALOGUE_UI.md), 캡처/결과는 .release/story-dialog.
- 기본 미리보기 http://127.0.0.1:63430, 소유 프로세스 기록 .release/workspace-cleanup-2026-11-02/preview-process.json. 운영 소스는 아래 e764040 그대로입니다.

---

# 이전 작업 — 2026-11-03 모바일 전투 적용

- 단일 작업 폴더: C:\workspace\springfire-expedition. 현재 브랜치 feature/mobile-combat. origin은 https://github.com/basic0228/springfire-expedition.git.
- 왼손 유동형/고정형 이동, 오른손 독립 공격·조준, 기술 끌기/놓기/취소, 회피·교대·버섯·길게 조사 적용. 가로 양옆·세로 아래 배치, 화면 회전/포커스 이탈 시 입력 해제 및 일시정지, 기기별 설정 포함.
- 로컬 미리보기 http://127.0.0.1:63430. PC에서는 환경설정의 화면 조작 표시를 켜면 확인할 수 있습니다. 소유 프로세스 기록은 .release/workspace-cleanup-2026-11-02/preview-process.json.
- 최종 빌드 SHA-256 9310b2d5920f237c09affb437f1563bf83240ee7e2de9e7a43f1874d92d6c5ff. 타입/빌드, 단위181, 도구15, 최종 터치13+기술3, PC회귀5, 자원23파일 통과. 상세 [MOBILE_COMBAT.md](MOBILE_COMBAT.md).
- 전체 모바일 자동 플레이는 직전 빌드에서 P-01/1-1/1-2/1-3 클리어 후 2-1 물길에서 실패했습니다. 실제 획득 저장을 가져온 후에도 실패했습니다. 전12단계 완주로 보고하지 않습니다. 최종 입력·기술 검사는 격리된 유효 저장 fixture를 사용하며 사용자 저장을 사용하지 않았습니다.
- 실제 iPhone/Android 조작감·노치·주소창·오디오 검수는 남아 있습니다. 이번 모바일 작업은 로컬 적용이며 push/운영 배포하지 않았습니다. 운영은 아래 e764040 배포본으로 유지됩니다.

---

# 이전 기록 — 2026-11-02 폴더 및 저장소 정리

- 작업 폴더: C:\workspace\springfire-expedition
- GitHub origin: https://github.com/basic0228/springfire-expedition.git
- 당시 로컬/배포 브랜치: deploy/springfire-expedition (origin의 동일 브랜치 추적)
- 이전 봄불 작업본 9개는 C:\workspace\_archive\springfire-2026-11-02로 이동했습니다. 이동 내역은 해당 폴더의 INDEX.json을 참고합니다.
- Railway가 변경된 저장소 이름을 반영한 것을 확인했습니다. 운영 배포는 e76404096601d2d5e3112865b20a2560a95e3ff7입니다.
- 아래는 기존 배포 검증 기록입니다. 이전 브랜치/커밋/프로세스 정보는 당시 기록이며, 현재 작업 경로와 Git 연결은 위 정보를 사용합니다.

---
# 봄불 게임 이어가기 — UI/UX 개선 공개 배포 완료

- 경로 C:\workspace\springfire-expedition, 브랜치 feature/springfire-ui-ux-guide. 기존 C:\workspace\springfire-review2 및 다른 서비스는 보존합니다.
- **원격/공개 소스 e76404096601d2d5e3112865b20a2560a95e3ff7**, UI 코드 커밋591a3d6cd69d135a2ca9878a3877c1152a039a51. 배포 결과 문서는 후속 로컬 커밋만 남겨 불필요한 중복 자동배포를 만들지 않습니다. 최종 로컬 HEAD/clean은 .release/ui-ux-deployment-2026-11-02/handoff.json에 기록합니다.
- 공개 https://springfire-expedition-production.up.railway.app, Railway 프로젝트761fd59d-9197-4cec-9216-205ed287c455 / production4c1830da-f39a-473e-a617-46a81c67294c / 서비스adc02387-6b13-44d8-aca4-1f92777fdddd / 배포 **d5b20997-7950-42d4-8823-b35e224840fa SUCCESS**. 기존 개인 비공개 repo의 deploy/springfire-expedition Git push로 배포했습니다. main=a75d26c6cb4b8191b19b25992f99b172dfcd8a00, 다른서비스/DB/권한/도메인/플랜은 변경하지 않았습니다.

## 완료/검증

전장/핵심 조작의 데스크톱 배치, Enter·Space 상호작용과 전장 focus, 전장 밖 획득/인물 안내, 설정 접근성 이름/상태, 역할 토큰을 적용했습니다. 모델·단계·충돌·난이도·보상·서사·저장v6·아트는 유지합니다. 경제/상점/강화는 후속 아이디어이며 구현하지 않았습니다.

고정 lockfile/타입/모델176/빌드/패키지/HTTP, 도구15, 최종코드 빈 저장12단계 브라우저 완주 PASS. 자동 활성 합계 1060.04초이며 사람 플레이 시간과 구분합니다. 자연 의지100 궁극기·전체 해금/저장/리로드·반복 엔딩 보상·내보내기/가져오기까지 확인했습니다. 공개 가이드 및 타이틀UX 회귀도 PASS. 정상 콘솔/HTTP 오류0,23파일200(18 exact/5 CRLF-only), 비공개/없는14경로404. 로컬 빌드 5a9651ee17054bb9e25e784cbbe6aa79cb29b207cd11130b946858cec1eb93d7, 공개 실제바이트 bdb58d657599ddd54cb81de414d3b5165e5633fe8b2c8aeb722b2acf3adc792b.

전후 발견/권고/구현/공개검증은 [UI_UX_REVIEW_2026-11-02.md](UI_UX_REVIEW_2026-11-02.md). 상세 실제 증거는 .release/ui-ux-deployment-2026-11-02, 전체 완주는 .release/review2-campaign/result.json. 격리QA 저장만 사용했고 브라우저는 종료했습니다.

실제iOS/청취/사람 재미·조작감/실제OS창전환/스크린리더/200%전체 흐름 미검증.375px는PC 전투의 작은 창이며 완전한 터치 이동 지원 없음. JS대형chunk 경고 유지. 기술 manifest의 publicLaunchReady=false는 권리/사람QA/최종운영 승인을 해시와 혼동하지 않기 위한 것입니다.

## 실행/다음 작업

본인 미리보기 http://127.0.0.1:63430, 소유 metadata .release/ui-ux-review-2026-11-02/preview-process.json. 새로 실행할 때:

```powershell
cd C:\workspace\springfire-expedition
npm run build
$env:SPRINGFIRE_PORT='63430'
node scripts/serve.mjs
```

이미 열려 있으면 중복 시작하지 않고, 재빌드 후 본인63430만 확인해 재시작합니다. npm run test:browser는12단계, test:browser:guide는대상UI, test:browser:ux는타이틀/저장회귀입니다. 다른포트 저장은 자동 덮어쓰지 않으며 설정의 명시적 내보내기/가져오기를 사용합니다. 다음 새 변경은 별도 요청 범위를 확인합니다. 승인된 이번 배포는 완료했습니다.

이전 Library 선택적 업로드는 helper의 prepare_uploads unavailable로 준비 단계 실패했고 새 ID가 없습니다. 재시도/우회하지 않았습니다. 공식 세션 압축 기능은 없으므로 이 인계 요약만 갱신합니다. ORIPA는 별도 작업입니다.
