# 릴리즈 준비 실행 결과 — 2026-10-22 UTC

로컬 준비 도구 구현과 검증을 완료했다. 기술 검증은 PASS이며 `publicLaunchReady=false`, 공개 출시 판정은 `NOT_REVIEWED`다. 실행을 막는 미해결 기술 문제는 없다. 외부 배포/승인/실제 다른 버전 rollback을 완료한 결과는 아니다.

## 경로와 검증 대상

- 독립 작업 경로: `C:\Users\lilie\Documents\Codex\2026-10-22\task-2\release-readiness`
- 브랜치: `feature/release-readiness-prep`
- 검수 baseline: `a75d26c6cb4b8191b19b25992f99b172dfcd8a00`
- 도구 구현 커밋: `0311bd78096c66d64722121c02fde143bb404fb6`
- runner 지원 및 실제 전체 검증 커밋: `7327e446b7bca4dee2d7ea5647f77dd431dd2833`
- 전체 검증 시작/종료: 2026-10-22 10:01:32–10:05:59 UTC, 이후 패키징/HTTP 확인.
- 검사 시 dirty=false, 변경 경로 없음. 이 결과 문서와 qa 증거는 검사 후 별도 기록한 것이다. 최종 HEAD 전체를 새로 검증했다고 표현하지 않는다.
- Node v22.17.1, npm 10.9.2, Windows 10.0.19045 x64.

원본은 읽기 전용으로 접근했다. 독립 local clone은 `--no-hardlinks --no-checkout`으로 만들고 baseline에서 새 브랜치를 생성했다. 원본의 다른 개발 변경은 가져오지 않았다. baseline 대비 `src/`, `public/`, `licenses/`, `package-lock.json` diff는 없다. 게임 combat/App/UI와 기존 타입 단위검사 코드는 수정하지 않았다.

## 최종 명령과 결과

| 실제 명령/단계 | 결과 | 범위 |
| --- | --- | --- |
| `node --test tests/release-tools.test.mjs` | PASS 10/10 | 미실행/실패/중복 gate, 변조, 비밀·env·링크 차단, HTTP, rollback, mock privacy, 실제 설치 실패 |
| `node scripts/release.mjs validate --offline --config-loader-runner` | PASS | 아래 6 gate를 순차 실행 |
| `npm ci --ignore-scripts --no-audit --no-fund --cache .npm-cache --offline` | PASS, 57 packages | 고정 lockfile, lifecycle script 미실행 |
| `npm run typecheck` | PASS | vue-tsc |
| `npm test` | PASS 33/33 | 기존 게임/표현 단위검사 |
| `npm run build -- --configLoader runner` | PASS | 기존 build script 재사용, 타입 재검사 + Vite production |
| package-scan | PASS | 파일 allowlist/비밀 패턴/필수 SVG 11개 및 concept PNG/JS/CSS 확인 |
| local-http | PASS | 산출물 18개 + `/` 200/hash 일치, 없는 에셋 404: 총 20건 |
| `node scripts/release.mjs check <build> <manifest>` | PASS | 정확한 파일 집합/해시와 필수 gate 결과 확인 |
| `node scripts/release.mjs manifest dist <output>` + `check ... --hash-only` | 무결성 PASS, 기술 NOT_RUN | 검증 없는 manifest가 기술 PASS로 승격되지 않음 |
| `node scripts/release.mjs assets <output>` | 완료 | 추적 자산/QA 이미지/근거/라이선스 파일 180개와 hash |
| `node scripts/release.mjs diagnostics <output>` | mock 설계 검사 PASS | 코드 5종, 수집·전송 없음 |
| `node scripts/release.mjs http <previous-copy> <output>` | 파일 HTTP PASS | 과거 복사본의 전체 기술 검수 완료는 아님 |

증거: [검증 manifest](../qa/release-readiness/validated-manifest.json), [도구 tests TAP](../qa/release-readiness/tool-tests.tap), [추적 자산 목록](../qa/release-readiness/tracked-assets.json), [mock 진단](../qa/release-readiness/mock-diagnostics.json).

빌드 스냅샷은 `.release/runs/2026-10-22T10-01-24.744Z-119412/build`다. 패키징 대상으로 이 디렉터리 내용만 사용한다. source/node_modules/.git/.env/QA/manifest는 포함하지 않는다. archive나 외부 업로드는 만들지 않았다.

- 파일 집합 SHA-256: `5cb95c1dcc509cebabd1ea29276d0e1a6efa56a77938d5b8f35ccbb3b3710b8e`
- lockfile SHA-256: `82f05242c41ad08d6f4cc93253e65110c007a96717717aae6fc6322a10b0891d`
- runtime JS SHA-256: `4929bf0a532a32deb78ca30969f35719eeccf1cf6dd58a3db417c71b2325da46`
- runtime CSS SHA-256: `76df5e9d8f1ba3480858c37a788af3699cb6b5b0a689424db6a326df8862d3a7`

해시는 무결성 근거다. 권리 승인이나 서명 인증으로 취급하지 않는다. 알려진 비밀 패턴 검사도 모든 비밀 탐지의 보장은 아니다. 배포 notice 범위는 추가 검토가 필요하다.

## rollback 리허설 결과와 제한

실행한 선택 명령:

```powershell
node scripts/release.mjs rollback .release/runs/2026-10-22T10-01-24.744Z-119412/build .release/runs/2026-10-22T10-01-24.744Z-119412/manifest.json .release/stable-rehearsal/build .release/stable-rehearsal/manifest.json .release/rollback.json
```

`stable-rehearsal`은 검증된 빌드를 별도 디렉터리에 보관한 연습용 후보다. 두 디렉터리의 hash와 선택 후보의 로컬 HTTP를 검증했다. `fileSelection=PASS`, `identicalArtifacts=true`, `manualGameSmoke=NOT_RUN`, `externalPlatformRollback=NOT_RUN`이다. 이 성공은 같은 산출물의 두 디렉터리를 이용한 파일 선택 리허설이며 실제 서로 다른 게임 버전으로의 전환 실증은 아니다. 서로 다른 내용의 정상 후보 선택, 변조/미검증 후보 거부는 fixture 단위검사로 확인했다. [리허설 증거](../qa/release-readiness/rollback-rehearsal.json).

원본 `dist-review`도 읽기 전용으로 `.release/previous-stable/build`에 복사하고 원본 전후/복사본의 raw hash 일치를 확인했다. 원본에는 쓰지 않았다. 이 과거 산출물은 `index.html`과 `docs/*.html` 3개에서 현재 빌드와 raw hash가 다르다. 줄바꿈 정규화 후 내용은 같고 JS/CSS/이미지 raw hash는 같다. 과거 디렉터리의 전체 파일 집합 hash는 `0f8000b3f999f7493077183f391e2502bfe1bb27d88adfada55ea2a70310ff12`다. 차이를 정규화해 무시하거나 검증 완료 manifest를 덮어씌우지 않았다. 기술 `NOT_RUN` 후보를 넣은 엄격 rollback 명령은 exit 1, `Build was not fully validated`로 거부됐고 성공 report는 생성되지 않았다.

과거 검수 baseline과 과거 디렉터리의 정확한 빌드 생성 commit은 구분했다. 후자는 새로 추정하지 않았다. 이 복사본을 실제 안정판으로 쓰려면 해당 bytes에 연결되는 검증/수동 QA/운영 지정 근거가 필요하다. [복사 근거](../qa/release-readiness/previous-artifact-copy.json), [차이](../qa/release-readiness/previous-artifact-differences.json), [파일 HTTP](../qa/release-readiness/previous-artifact-http.json).

## 실패·중단 이력

- 첫 기본 cache 오프라인 설치는 `ENOTCACHED`였다. 원본의 프로젝트 npm cache를 읽기 복사해 자체 `.npm-cache`에 마련한 뒤 설치가 성공했다. 원본 cache에는 쓰지 않았다.
- 초기 `npm run release:verify -- --offline`의 PowerShell wrapper는 offline 인자를 전달하지 않았다. 해당 manifest의 실제 argv에도 offline은 없다. 최종 검증은 Node 직접 명령으로 offline 인자를 전달했고 기록했다.
- 기본 Vite config loader는 상위 디렉터리 읽기 `Access is denied`로 실패했다. 타입/33 단위는 PASS, production-build FAIL, package-scan/local-http NOT_RUN을 기록했다. [실패 manifest](../qa/release-readiness/failed-sandbox-manifest.json).
- 승인 실행의 단독 기본 build는 성공했다. 전체 승인 실행 한 건은 환경 연결 단절로 세션 결과가 불확실해졌다. PID 118524 종료와 해당 실행 폴더의 manifest/build 부재를 확인했으며 완료로 처리하지 않았다. 후속 실행은 Git 소유자 불일치로 metadata 확인에서 중단됐다. 전역 Git trust/계정/권한 설정을 변경하지 않았다.
- 프로세스 확인 중 CIM 조회가 접근 거부돼 알려진 PID의 `Get-Process`와 산출물 상태로 확인했다. 현재는 실행 재개를 막는 상태가 아니다.
- 설치된 Vite CLI의 `--configLoader` 지원을 확인하고 runner를 선택했다. 일반 샌드박스의 단독 build와 최종 전체 검증이 성공했다.
- 회귀검사 확장 중 `{}` lockfile fixture가 npm에서 허용되어 9/10이었다. 실제 malformed JSON으로 설치 실패 조건을 고정한 뒤 최종 10/10 PASS를 기록했다.

## 승인과 아직 미실행인 확인

사람·실기기 QA, IP/법무, 자체 자산 공개 허락, 실제 hosting 수락, 운영 승인은 모두 `UNCONFIRMED`다. 공개 출시 판정은 `NOT_REVIEWED`이고 `publicLaunchReady=false`다. 실제 게임 시작 smoke 체크리스트는 [도구 README](RELEASE-READINESS.md)에 준비했으며 이번 신규 빌드의 사람 실행 결과는 `NOT_RUN`이다. 기존 QA 결과를 복사해 완료로 표시하지 않았다.

실제 배포 환경의 HTTPS/base path/MIME/cache/CDN/domain/404, 업로드 후 hash, 수동 게임 시작과 브라우저·기기·접근성·음성·장시간 QA, 실제 플랫폼 rollback 및 운영 승인을 별도 확인해야 한다. SVG 11개와 concept PNG의 내부 제작/전달 근거는 기록했지만 원작 IP 승인과 자체 에셋 공개 허락을 만들지 않았다. runtime metadata의 MIT 표기도 원작 IP 허락을 의미하지 않는다.

원격 push/main 병합/외부 배포/GitHub Actions 등록/수집 SDK·collector·endpoint/Library 업로드는 수행하지 않았다. 기존 4175/4177/4178, internal-employee-portal, DB, OS/다른 앱 설정은 건드리지 않았다. 로컬 HTTP 서버는 검사 동안 `127.0.0.1`의 임시 포트만 사용하고 종료했다. 브라우저 화면 검사는 실행하지 않았다.

## 통합 시 검토

실제 구현 변경은 `.gitignore`의 `.release/`, package.json의 typecheck/release:verify/test:release, README 링크, 새 scripts 2개/테스트 1개/문서 및 QA 증거다. 패키지 추가와 lockfile 변경은 없다. 다른 브랜치가 package.json/README/.gitignore를 수정했다면 같은 파일의 병합 충돌 가능성이 있다. 새 scripts/docs/qa 이름의 중복도 확인한다. `feature/first-victory-pass`의 게임 src 변경과 직접 겹치는 수정은 없다. 통합 이후에는 그 브랜치 소스에서 타입/단위/build/수동 smoke를 다시 수행한다. 이 작업에서는 다른 브랜치에 적용하지 않았다.
