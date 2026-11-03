# 작은 장수들: 봄불 원정대

## 작업과 운영 기준 — 2026-11-03

- 프로젝트 폴더: C:\workspace\springfire-expedition 하나를 사용합니다. 별도 프로젝트 복사본을 만들지 않습니다.
- 비공개 GitHub: https://github.com/basic0228/springfire-expedition
- 운영 브랜치: deploy/springfire-expedition. 이 브랜치의 push로 기존 Railway 서비스가 배포됩니다.
- 운영 주소: https://springfire-expedition-production.up.railway.app
- 로컬 미리보기: http://127.0.0.1:63430
- 모바일 전투·하단 캐릭터 대화창·공통 디자인을 적용했습니다. 도입부 이후 모바일 화면 보완의 운영 소스·배포 ID·공개 검증은 .release/immersive/deployment.json, 앞선 전체 정렬은 .release/sitewide/deployment.json, 타이틀 보완은 .release/layout-fix/deployment.json에 기록합니다.
- 이전 작업본 9개는 C:\workspace\_archive\springfire-2026-11-02에 보관되어 있습니다. 현재 작업은 이 폴더와 Git 브랜치/커밋으로 관리합니다.

## 조작과 화면

PC는 WASD/방향키 이동, J/마우스 공격, K 기술, Space 회피, 1·2·3/Q 교대, E 조사·채집, H 버섯 회복, 해금 후 L/U 기술을 사용합니다.

터치 기기는 전체 화면 추적 시야에서 왼쪽 스틱으로 이동하고 오른쪽 공격 패드를 끌어 별도로 조준합니다. 기술은 끌어 조준하고 놓아 사용하며 조작부 위쪽의 취소 표시로 끌어 놓으면 취소합니다. 회피·교대·조사·회복은 좌우 하단 버튼으로 사용하고 미해금 기술은 숨깁니다. 상단 지도는 전투를 멈추고 전체 지역을 보여 줍니다. 환경설정에서 자동/켜기/끄기와 고정형/터치 지점 기준 스틱을 선택할 수 있습니다.

시작 이야기·미션·인물·클리어·엔딩은 왼쪽 큰 캐릭터 초상과 아래 이름표, 오른쪽 대사를 붙인 하단 창을 사용합니다. 대화·메뉴·포커스 이탈 중 전투와 입력은 멈춥니다.

저장 v6은 이전 v1~v5를 읽습니다. 다른 주소나 기기로 옮기려면 환경설정의 진행 파일 저장/가져오기를 사용하세요. 배포는 사용자 브라우저의 저장을 복사하거나 교체하지 않습니다.

## 실행과 검사

Node22와 고정 package-lock.json을 사용합니다. 이미 켜진63430은 중복 시작하지 않고, dist를 재빌드하면 소유 프로세스를 확인해 재시작합니다.

```powershell
cd C:\workspace\springfire-expedition
npm run build
$env:SPRINGFIRE_PORT='63430'
node scripts/serve.mjs
```

```powershell
npm run release:verify
npm run test:release
npm run test:browser:layout
npm run test:browser:presentation
npm run test:browser:design
npm run test:browser:mobile
npm run test:browser:story
npm run test:browser:guide
npm run test:browser:ux
node scripts/audit-resources.mjs dist
```

브라우저 검사는 별도 QA 저장을 사용합니다. 전체 자동 플레이 검사는 npm run test:browser 또는 test:browser:mobile-campaign이며 대상 UI 검사와 구분합니다. 이전 PC12단계 완주 결과는 당시 코드의 기록입니다. 모바일 전체 자동 플레이는2-1에서 실패했으며, 현재 디자인 검사를 전 캠페인 완주로 표시하지 않습니다. 실제 휴대폰 조작감·청취·스크린리더는 별도 검수 항목입니다.

## 문서

- [재사용할 공통 UI 정렬·정돈 기준 v2.2](docs/UI_UX_COMMON_GUIDE.md)
- [버튼 정렬과 레이아웃 보완 기록](docs/UI_ALIGNMENT_REVIEW_2026-11-03.md)
- [봄불 프로젝트 디자인 적용 기준 v1.3](docs/DESIGN_SYSTEM.md)
- [도입부→모바일 플레이 화면 보완](docs/MOBILE_PRESENTATION_REVIEW_2026-11-03.md)
- [전체 화면 공통 정렬 적용](docs/SCREEN_ALIGNMENT_REVIEW_2026-11-03.md)
- [이번 디자인 검토·수정·검증 기록](docs/DESIGN_REVIEW_2026-11-03.md)
- [모바일 조작](docs/MOBILE_COMBAT.md)
- [캐릭터 대화창](docs/DIALOGUE_UI.md)
- [이어가기 상태](docs/SESSION_HANDOFF.md)
- [이전 UI/UX 검토와 배포 기록](docs/UI_UX_REVIEW_2026-11-02.md)
