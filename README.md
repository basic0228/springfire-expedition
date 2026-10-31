# 작은 장수들: 봄불 원정대 —12단계 로컬 캠페인

프롤로그→성문1장→연꽃 나루2장→별빛 왕도3장→봄그릇4장→마을 엔딩을 연결했습니다. 각 장은 순서대로 해금하며 완료한 단계는 재도전할 수 있습니다. 기존3장3c7e2ff와 ZIP은 원래 폴더에 보존했습니다. 외부 배포본은 바꾸지 않습니다.

## 실행

Node22 이상. 새 라이브러리는 추가하지 않았으며 기존 설치를 독립 복사했습니다.

    cd C:\workspace\springfire-finale
    node scripts/serve.mjs

주소 http://127.0.0.1:63020. 기존 서버를 종료하지 않으며 포트 충돌 시 시작에 실패합니다. 다른 포트는 이 프로세스의 SPRINGFIRE_PORT로 지정합니다. 시작 로그에 주소가 나온 뒤 접속하세요. 실행 ZIP은 start-demo.cmd 또는 같은 Node 명령으로 시작합니다.

WASD/방향키 이동, J/클릭 공격, K 기술1, Space 회피,1/2/3 또는 Q 교대, E 길게 상호작용/간식, Esc 일시정지. L은 장별 추가 기술,3-3 완료 후 U는 공유 의지100의 큰 기술입니다. 기본 음소거이며 소리·동작 줄이기 옵션을 저장합니다. 포커스 이탈 뒤 직접 재개합니다. 터치 조작은 미구현입니다.

## 진행과 이전

저장은 브라우저·주소·포트별입니다. 이전62920의 지도에서 진행 파일을 저장하고 새63020의 지도에서 가져옵니다. 미리보기를 확인한 뒤 **이 기록으로 교체**를 눌러야 적용됩니다. 현재 기록도 먼저 저장할 수 있고 취소/잘못된 파일은 현재 기록을 유지합니다. 다른 주소의 사용자 저장을 자동으로 읽지 않습니다.

v2/v3/v4/v5 파일을 읽습니다. 같은origin의 기존 키는 읽기만 하고 새 springfire.campaign.v5에 저장하므로 이전 키를 보존합니다. 새로고침은 마지막 쉼터부터이며 현 프레임 복원이 아닙니다. 첫 보상은 합계240, 선택 기록은 OR로 보존하고 재완료 때 중복 씨앗을 주지 않습니다. 의지 잔량과 사용 소모도 저장합니다.

4-1은 수비 시작/각 매듭의 쉼터를 사용합니다. 묵운 전투에서 피격은 진행 중 조사만 취소하며 이미 푼 매듭은 유지합니다. 패배/새로고침은 보스 앞 쉼터부터900HP로 다시 시작합니다. 봄불을 놓아 준 뒤는 마을 쉼터로 바뀌어 보스를 다시 소환하지 않습니다. 마을 등불/인사는 쉼터 이후 진행이므로 완료 전 새로고침하면 다시 켭니다. 완료 화면의 마을 쉼터 다시 버튼으로 엔딩을 재플레이할 수 있습니다.

## 검증 명령

    npm run typecheck
    npm test
    npm run test:release
    npm run build -- --configLoader runner
    npm run test:browser
    npx --no-install tsx tests/finale-contract.ts
    node scripts/release.mjs validate --offline --config-loader-runner
    node scripts/audit-resources.mjs dist

전체 브라우저 검사는 빈 격리 저장으로12단계를 실제 입력하며 상당한 시간이 걸립니다. tests/finale-contract.ts는 그 완주가 저장한 epilogue-save-v5.json을 사용하므로 이후 실행합니다. QA_FROM_CH3=1은 별도3장 검수 기록을 이용하는 짧은 사전 검사이며 전체 신규 원정 완주와 구분합니다.

최종 결과/제한은 docs/VALIDATION.md와 .release/final-handoff.json, manifest/ZIP은 .release/에 기록합니다. 아트는 생성 기반1차 수준이며 사람 재미·조작감·청취/iOS/역사 고증은 별도입니다. 해시/기술 PASS와 공개 출시 승인은 별개이며 publicLaunchReady=false입니다. 로그인·네트워크 저장·결제·멀티·성장 상점·collector는 추가하지 않았습니다.
