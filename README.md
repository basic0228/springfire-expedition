# 철령의 맹세

가상 북방 왕국을 배경으로 한 오리지널 PC 웹 액션 판타지 로컬 데모. 작업용 영문 식별자: iron-oath-demo. 실제 역사 국가·인물·드라마·배우의 복장을 재현하지 않는다.

황혼이 내린 성문 앞. 전위대장과 두 동료가 철갑 장군에 맞선다. 성문은 배경이며 방어 목표나 출구가 아니다.

## 실행
Node 22 이상. 로컬 실행 ZIP은 npm 설치 없이 start-demo.cmd 또는 node scripts/serve.mjs로 실행한다. 출력되는 127.0.0.1 URL을 연다. 서버는 빈 임시 포트를 사용한다. 소스 개발은 npm ci --offline --ignore-scripts --cache .npm-cache 후 npm run dev를 사용한다.

## 조작
WASD/방향키 이동, J/클릭 기력 베기, Space 무적 회피, K 군기 집결, Esc 일시정지. 기본 사거리 110, 회피 0.24초/재사용 1.15초, 기본 공격 재사용 0.4초, 집결은 전의 100/재사용 12초다. 새 투사체나 지원 능력은 없다. 첫 적 격퇴·12명 선봉대·철갑 장군의 원/십자 2패턴·승패와 재시작을 유지한다.

## 확인
npm test
npm run test:release
node scripts/release.mjs validate --offline --config-loader-runner
node scripts/audit-resources.mjs dist

자동 검증과 공개 출시 승인은 별개다. 아트는 코드로 작성한 임시 수준이며 역사 고증, 실제 인간 조작감, 공개 권리/명칭 검토는 미완료다. 외부 서비스·수집·계정·배포 설정은 없다. 라이선스 고지는 licenses/ 및 빌드의 licenses/를 보존한다.
