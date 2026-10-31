# 작은 장수들: 봄불 원정대 — 별빛 왕도 원정

프롤로그·1장·2장에 3-1 솔숲 별등 탐색, 3-2 기록 정원의 무늬·소리 퍼즐, 3-3 금빛 가지 파수꾼과 약속의 본불을 누적했습니다. 총10단계가 실제 플레이 가능하며 최종장4-1/4-2는 미구현으로 표시합니다. 이전2장 a776dc5와 ZIP은 원래 폴더에 보존했습니다.

## 실행

Node22 이상. 기존 설치를 독립 복사했으며 새 라이브러리는 추가하지 않았습니다.

    cd C:\workspace\springfire-chapter-three
    node scripts/serve.mjs

http://127.0.0.1:62920 — 사용 중이면 다른 서버를 종료하지 않고 실패합니다. 해당 프로세스의 SPRINGFIRE_PORT로 다른 포트를 정할 수 있습니다. 기존1장62770/2장62820/공개 배포는 변경하지 않습니다.

WASD/방향키 이동, J/클릭 공격, K 기술1, Space 회피,1/2/3 또는 Q 교대, E 길게 상호작용/간식, Esc 일시정지. L은1-3 후 호담 함성,2-3 후 여울 물결 밀기,3-2 후 솔깃 갈래깃 사격입니다. 3-3 후 팀 공유 의지100으로 U 큰 기술을 사용합니다. 기본 음소거이고 포커스 이탈 후 직접 재개합니다. 터치 조작은 미구현입니다.

## 진행 파일로 이전하기

저장은 브라우저·주소·포트별입니다. 이전62820 지도에서 **진행 파일 저장**, 새62920 지도에서 **진행 파일 가져오기**를 선택합니다. 완료 단계/씨앗 미리보기를 확인하고 **이 기록으로 교체**를 눌러야 적용됩니다. 취소/잘못된 파일은 현재 기록을 유지합니다. 현재 기록도 먼저 파일로 저장할 수 있습니다. 자동으로 다른 주소의 데이터를 읽거나 덮어쓰지 않습니다.

v2/v3 파일과 같은origin의 기존 키를 v4로 읽습니다. 이전키는 보존하며 새키 springfire.campaign.v4에만 저장합니다. 스테이지 시작·쉼터·완료·설정·의지 변경을 저장합니다. 새로고침은 마지막 쉼터부터이며 현 프레임 복원이 아닙니다. 큰 기술에 쓴 의지는 재시도/새로고침으로 되돌리지 않습니다. 첫 보상과 선택 기록은 중복 지급하지 않습니다. 네트워크 저장/로그인/클라우드 연결은 없습니다.

## 검증

    npm run typecheck
    npm test
    npm run test:release
    npm run build -- --configLoader runner
    npm run test:browser
    npx --no-install tsx tests/royal-contract.ts
    npx --no-install tsx tests/will-browser.ts
    node scripts/release.mjs validate --offline --config-loader-runner
    node scripts/audit-resources.mjs dist

브라우저 검사는 격리한 저장과 자체 무음 Chrome을 사용합니다. 결과·manifest·ZIP은 .release/, 원문 대응과 조정값·검증 한계는 docs/에 있습니다. 사람 재미/조작감/청취/역사 고증과 목표 플레이 시간은 별도 검수 대상입니다. 기술검사 PASS와 해시는 사람·권리·호스팅·운영 승인과 별개이며 publicLaunchReady=false입니다. push/외부 배포를 하지 않았습니다.
