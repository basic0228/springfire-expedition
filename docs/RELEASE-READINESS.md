# 로컬 검증

node scripts/release.mjs validate --offline --config-loader-runner는 lockfile 설치 → 타입 → 단위 → production build → 패키징 → 로컬 HTTP를 순차 실행한다. 실패 뒤는 NOT_RUN이며 기존 dist를 통과로 재사용하지 않는다. stdout/stderr는 버리고 단계·종료코드·통제된 요약만 남긴다. 256KiB 출력 제한과 10분 child 제한을 사용한다.

manifest의 commit/dirty/환경/파일 SHA-256/결과를 검증한다. node scripts/release.mjs check <build> <manifest>로 다시 확인한다. serve <build> <manifest>는 검증 파일 목록과 읽은 동일 바이트의 hash가 일치할 때만 제공한다. 추가 파일·변조·dot 경로·링크는 거부한다. rollback <current-build> <current-manifest> <stable-build> <stable-manifest> <output>은 두 버전 파일 선택과 선택 후보의 로컬 HTTP만 확인한다. 출력은 .release/ 안의 새 파일에만 쓴다.

manualGameSmoke는 자동 승격하지 않으며 publicLaunchReady=false를 유지한다. 실제 hosting, 외부 플랫폼 rollback, 사람 QA와 운영 승인은 별도다. .env, node_modules, .git, cache, 소스맵과 과거 자료는 실행 ZIP에 포함하지 않는다.
