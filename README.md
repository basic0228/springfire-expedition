# 작은 장수들: 봄불 원정대

첫 플레이: 성문 접근 → 60초 등불 수비 → 돌장군 → 봄불 정화. 삼국시대 유물에서 영감을 받은 창작 동화이며 역사 복원이 아닙니다.

## 실행

Node 22 이상. 이 작업 사본에는 기존 설치를 복사했습니다.

    cd C:\workspace\springfire-expedition
    node scripts/serve.mjs

콘솔의 127.0.0.1 주소를 엽니다. 서버는 빈 포트를 자동 선택합니다. PC 키보드용이며 모바일에서는 화면 배치만 대응합니다.

WASD/방향키 이동, J/클릭 공격, K 기술, Space 회피, 1/2/3 또는 Q 교대, E 상호작용/간식, Esc 일시정지. 키보드 공격은 가까운 적을 조준하고 마우스를 전장 안에서 움직이면 수동 조준으로 바뀝니다. 기본 음소거이며 상단에서 켤 수 있습니다. 포커스 이탈 후에는 명시적으로 재개해야 합니다.

## 검증

    npm run typecheck
    npm test
    npm run test:release
    node scripts/release.mjs validate --offline --config-loader-runner
    node scripts/audit-resources.mjs dist
    npm run test:browser

브라우저 검증은 본인 preview 서버가 실행 중일 때 사용합니다. 결과는 .release/ 아래에 저장합니다. 자세한 명세·수치·미검증은 docs/REQUIREMENTS.md 및 docs/VALIDATION.md에 기록합니다.

기존 철령의 맹세 배포 커밋 8a9a315의 독립 로컬 브랜치 feature/springfire-first-play입니다. 기존 원본·snapshot·main·공개 배포는 변경하지 않습니다. 이 새 게임은 배포하지 않았습니다.
