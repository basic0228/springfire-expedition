> **미배포 표시 개선 사본**: C:\workspace\springfire-visual-cues / feature/springfire-visual-cues / http://127.0.0.1:63220. 실행 시 SPRINGFIRE_PORT=63220을 지정하세요. [이번 변경·검증·제한](docs/VISUAL-CUES.md). 아래는 부모4429c4b 피드백 버전의 안내입니다.

# 작은 장수들: 봄불 원정대 — 플레이 피드백 검토본

12단계 캠페인의 대화·길 안내·공격 방향·퍼즐 및 끝인사 개선본입니다. 작업 폴더는 `C:\workspace\springfire-feedback`, 브랜치는 `feature/springfire-feedback-ux`입니다. 기존 `springfire-finale`과 공개 배포 브랜치는 보존했습니다. 이 변경은 로컬 검토용이며 push/배포하지 않았습니다.

## 실행

Node22 이상과 기존 설치를 사용합니다. 본인 미리보기63120이 실행 중이면 아래 주소만 여세요.

    cd C:\workspace\springfire-feedback
    node scripts/serve.mjs

주소: http://127.0.0.1:63120. 포트가 사용 중이면 다른 프로세스를 종료하지 말고 기존 서버인지 확인하세요. 다른 포트는 해당 프로세스의 `SPRINGFIRE_PORT`로 지정합니다. 서버는 dist 허용 목록과 요청 바이트의 해시를 확인합니다. 소스 수정 뒤에는 `npm run build -- --configLoader runner` 후 본인이 실행한 서버만 재시작해야 합니다.

## 플레이

이동 WASD/방향키, 공격 J/클릭, 기술K, 회피Space, 교대1/2/3/Q, 상호작용E 길게, 일시정지Esc. L은 해금한 추가 기술, U는 의지100의 큰 합동기입니다. 솔깃은 마지막 방향 입력 또는 캔버스 안의 명시적인 마우스 조준을 따라 발사합니다.

단계에 들어가기 전 이름·그림·대사와 임무를 읽고 「원정 시작」을 누릅니다. Enter/Space/좌우키 및 버튼으로 넘길 수 있고, 닫기는 입장을 취소하며 「이야기 건너뛰고 시작」은 즉시 시작합니다. 대화 중에는 적과 시간이 멈춥니다. 상단과 완료된 단계 카드의 다시보기는 보상이나 전투를 초기화하지 않습니다.

「쉼터·회복 안내」에서 E 사용과 최초 쉼터 회복/주먹밥 조건을 볼 수 있습니다. 3-2 기록석의 무늬·소리를 읽고 약속문의 산→물→별 순서에 맞는 소리를 고릅니다. 3-3은 붉은 가지를 피한 뒤 금빛 고리가 있는 씨앗을 J/클릭으로 공격하고 열린 보스를 공격합니다.

마지막 전투 뒤 인물 표식에서 E를 길게 누르면 짧은 끝인사 장면이 이어집니다. 같은 인물에게 다시 말할 수 있고, 네 인사는 마지막 합동 장면으로 연결됩니다. 마을 등불 셋을 켠 뒤 깃발 아래 E로 엔딩을 마칩니다. 끝인사와 점등은 마을 체크포인트에 저장됩니다. 재콩은 기존 전용 얼굴 자산이 없어 기존 등불 표식으로 표현했습니다.

## 저장과 검사

진행v5와 기존v2/v3/v4 이전 규칙을 유지합니다. 저장은 주소/포트별입니다. 기존 주소의 진행을 옮기려면 지도에서 내보낸 뒤 새 주소에서 가져오기 미리보기와 교체 확인을 사용하세요. 자동 덮어쓰기는 없습니다.

    npm run typecheck
    npm test
    npm run test:release
    npm run build -- --configLoader runner
    node node_modules/tsx/dist/cli.mjs tests/feedback-browser.ts
    npm run test:browser
    node node_modules/tsx/dist/cli.mjs tests/finale-contract.ts
    node scripts/release.mjs validate --offline --config-loader-runner
    node scripts/audit-resources.mjs dist

브라우저 검사는 실행 중인63120과 일치하는 dist가 필요하며 서로 순서대로 실행합니다. finale-contract는 앞선 전체 완주가 만든 마을 저장 증거를 사용합니다. 기존 장별 구형 브라우저 스크립트는 이번 공통 대화 UI에 맞춰 갱신한 전체/피드백/실패 계약 하네스와 구분합니다.

최종 검사 결과와 실패 근거는 [docs/VALIDATION.md](docs/VALIDATION.md), 변경 범위는 [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)를 참고하세요. 실제 사람의 재미·조작감·대사 읽기 시간·청취·iOS는 미검증입니다. 기술 검사와 해시는 공개 출시 승인이나 권리 승인·서명 인증을 대신하지 않습니다.
