# 오리지널 자산 목록

전위대장 5포즈, 척후궁수, 군기수, 적 선봉, 철갑 장군, 방패 아이콘, 군기 아이콘: SVG 11개. 황혼 성문과 전위대의 타이틀 SVG 1개, 군기 favicon SVG 1개. scripts/create-art.mjs에서 코드로 새 작성했다. 외부 이미지·음원·폰트 다운로드는 없다. 배경과 대체 인간형은 Phaser Graphics, 효과음은 새 주파수의 Web Audio 합성이다.

표시 위치와 그림 크기는 판정에서 분리한다. 효과는 기존 attack/hit/dodge/bond/spawn 이벤트에만 대응한다. 원/십자 예고의 좌표·크기·시간은 Combat의 기존 Hazard 데이터를 직접 사용한다. 역사 고증·인간 조작감·대외 공개 검토는 미완료다.

Phaser/Vue/eventemitter3의 MIT LICENSE 원문을 licenses/와 public/licenses/에 보존한다. 다른 개발 도구의 LICENSE/NOTICE는 설치 패키지 원문을 유지한다. 과거 자료는 Git 이력에 보존하고 새 실행 묶음에서 제외한다.
