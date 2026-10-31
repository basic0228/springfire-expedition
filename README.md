# 작은 장수들: 봄불 원정대 — 첫 마일스톤

프롤로그 P-01과 정식 1장 1-1/1-2/1-3을 플레이합니다. 지도에서 순서대로 해금하며 숲의 길등, 산길 구조·탐색, 90초 등불 수비, 돌장군과 첫 본불 회복으로 이어집니다. 나머지 8단계는 제목만 표시하며 아직 구현되지 않았습니다.

기존 압축 시제품은 `C:\workspace\springfire-expedition`의 e5bd2cb와 실행 ZIP으로 보존했습니다. 이 버전은 별도 `feature/springfire-prologue-ch1` 브랜치입니다. 원격·main·기존 공개 배포는 변경하지 않았습니다.

## 로컬 실행

Node 22 이상, 이미 설치된 의존성을 사용합니다. 기존 빌드 실행:

    cd C:\workspace\springfire-chapter-one
    node scripts/serve.mjs

주소: http://127.0.0.1:62770. 포트가 사용 중이면 실패하며 다른 서버를 종료하지 않습니다. 다른 포트가 필요하면 이 프로세스에만 `SPRINGFIRE_PORT`를 지정합니다. **진행 저장은 브라우저·주소·포트별**입니다. ZIP에서도 같은 주소를 사용하면 같은 브라우저 저장 공간을 사용합니다.

WASD/방향키 이동, J/클릭 공격, K 기술, Space 회피, 1/2/3 또는 Q 교대, E 길게 상호작용/간식, Esc 일시정지. 1-3 첫 완료 후 호담의 L 산마루 함성이 해금됩니다. 기본 음소거이며 포커스 이탈 후 직접 재개합니다. 모바일은 레이아웃만 대응하고 터치 조작은 미구현입니다.

자동 저장은 스테이지 시작·쉼터·완료·설정에서 수행합니다. 새로고침은 마지막 쉼터에서 재개하며 현재 프레임을 복원하지 않습니다. 저장을 차단한 브라우저는 안내와 함께 현재 창의 메모리 진행만 유지합니다. 장별 보상은 최초 한 번, 선택목표 기록은 이후 재플레이에서도 달성할 수 있습니다.

## 검사

    npm run typecheck
    npm test
    npm run test:release
    npm run build -- --configLoader runner
    npm run test:browser
    npx --no-install tsx tests/campaign-contract.ts
    node scripts/release.mjs validate --offline --config-loader-runner
    node scripts/audit-resources.mjs dist

브라우저 검사는 본인 62770 미리보기를 사용하며 별도 무음 Chrome 프로필에서 실행합니다. 격리된 저장 fixture 검사는 실제 사용자 저장을 건드리지 않습니다. 결과와 ZIP은 `.release/`, 요구사항·한계는 `docs/`에 있습니다. 해시와 기술 검사 통과는 사람 검수·공개 출시 승인이 아닙니다.
