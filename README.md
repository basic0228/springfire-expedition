# 작은 장수들: 봄불 원정대 — 연꽃 나루 원정

프롤로그와1장에 이어 2-1 탐험·매듭 정화, 2-2 피난 배 호위, 2-3 청동거북·수문·돌봄의 본불을 플레이합니다. 총7단계이며 이후5단계는 제목과 미구현 상태만 표시합니다. 기존1장48ce026과 실행ZIP은 원래 폴더에 보존했습니다.

## 실행

Node22 이상. 기존 설치를 복사했으며 새 라이브러리는 추가하지 않았습니다.

    cd C:\workspace\springfire-chapter-two
    node scripts/serve.mjs

http://127.0.0.1:62820 — 포트가 사용 중이면 다른 서버를 종료하지 않고 실패합니다. 다른 포트는 해당 프로세스의 SPRINGFIRE_PORT로 지정합니다. 기존1장62770 서버는 변경하지 않았습니다.

WASD/방향키 이동, J/클릭 공격, K 기술1, Space 회피, 1/2/3 또는 Q 교대, E 길게 상호작용/간식, Esc 일시정지. L은1-3 완료 후 호담 함성,2-3 완료 후 여울 물결 밀기입니다. 기본 음소거이며 포커스 이탈 후 직접 재개합니다. 터치 조작은 미구현입니다.

## 진행 보존

저장은 브라우저·주소·포트별입니다. 새62820 미리보기는62770과 별도 저장 공간입니다. 같은 origin에서 새 버전을 실행하면 기존 v2 기록을 읽어 v3로 이전하며 v2 원본 키는 변경하지 않습니다. 지도에서 진행JSON을 저장/가져올 수 있고 v2·v3를 읽습니다. 실패한 가져오기는 현재 기록을 유지합니다. 다른 포트의 저장을 자동으로 읽거나 수집하지 않습니다.

스테이지 시작·쉼터·완료·설정을 저장하며 새로고침은 마지막 쉼터로 돌아갑니다. 현 프레임이나 쉼터 이후 전투를 그대로 복원하지 않습니다. 정박 회복은 도착별 한 번이며 재시도·재접속으로 더하지 않습니다. 최초 보상과 선택 기록은 중복 지급하지 않습니다.

## 검증 명령

    npm run typecheck
    npm test
    npm run test:release
    npm run build -- --configLoader runner
    npm run test:browser
    npx --no-install tsx tests/river-contract.ts
    node scripts/release.mjs validate --offline --config-loader-runner
    node scripts/audit-resources.mjs dist

브라우저 검사는 새 무음 Chrome 프로필과 격리한 저장 fixture를 사용합니다. 결과·manifest·ZIP은 .release/, 단계 규칙과 근거·한계는 docs/에 기록합니다. 해시와 기술검사 PASS는 사람·법무·호스팅·운영 승인과 별개이며 publicLaunchReady=false입니다. 원격 push·외부 배포는 하지 않았습니다.
