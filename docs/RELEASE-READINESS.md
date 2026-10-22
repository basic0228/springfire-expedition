# 로컬 릴리즈 준비 도구

외부 배포 없이 수행하는 준비 작업이다. 기술 검증 PASS는 공개 허락/출시 승인/실제 게임 검수/외부 플랫폼 rollback 완료가 아니다. 기준 검수 커밋은 `a75d26c6cb4b8191b19b25992f99b172dfcd8a00`이다. 게임 combat/App/UI는 수정하지 않는다.

## 고정 lockfile 검증

Node 22 이상과 npm을 사용한다. 프로젝트 루트에서:

```powershell
npm run test:release
node scripts/release.mjs validate --offline
# 캐시가 없는 새 환경에서는 네트워크 사용 가능 여부를 확인하고:
npm run release:verify
```

검증 순서는 `npm ci --ignore-scripts --no-audit --no-fund --cache .npm-cache` → `npm run typecheck` → 기존 `npm test` → 기존 `npm run build` → 패키징 검사 → 로컬 HTTP다. `build`의 기존 타입 재검사도 유지한다. dependency lifecycle script는 실행하지 않는다. 새 패키지는 추가하지 않는다. Windows에서도 Node의 npm CLI를 직접 실행한다.

첫 실패에서 다음 단계는 실행하지 않고 `NOT_RUN`으로 기록한다. lockfile 설치가 실패하면 기존 dist를 검사 완료 빌드로 재사용하지 않는다. 성공한 새 dist만 `.release/runs/<UTC-time>-<pid>/build`에 복사한다. 출력은 새 경로에만 생성하고 덮어쓰지 않는다. Vite가 수정하는 경로는 이 독립 체크아웃의 `dist`뿐이다. 원본 체크아웃과 `dist-review`, 기존 4175/4177/4178 서버는 사용하지 않는다.

각 실행의 `manifest.json`은 commit/branch/dirty/변경 경로, 추적 및 untracked 소스의 내용 digest, lockfile SHA-256, Node/npm/OS/architecture, 실행 명령/종료 코드/시간, 전체 빌드 파일의 bytes/SHA-256, 실제 gate 결과와 HTTP 결과를 기록한다. 전체 환경변수/credential 값은 기록하지 않는다. 실행 전후 소스가 바뀌면 실패한다. dirty 여부를 숨기지 않으며 dirty 빌드는 해당 작업 트리 digest와 함께만 해석한다.

```powershell
node scripts/release.mjs check .release/runs/<run>/build .release/runs/<run>/manifest.json
node scripts/release.mjs manifest dist .release/unreviewed.json
node scripts/release.mjs check dist .release/unreviewed.json --hash-only
```

`manifest` 단독 실행은 파일 해시만 기록하며 `technicalValidation=NOT_RUN`이다. `check` 기본 모드는 필수 gate가 모두 PASS/exit 0인지 확인하며 파일 변경/추가/삭제를 거부한다. `--hash-only`는 명시적으로 파일 무결성만 검사한다. manifest는 서명되지 않은 로컬 자기 보고이므로 임의로 조작한 JSON의 진위를 인증하지 않는다. 해시는 권리 승인도 서명 인증도 아니다.

도구는 `publicLaunchReady=false`, `launchDecision=NOT_REVIEWED`, `releaseApproval=NOT_REVIEWED`, `manualGameSmoke=NOT_RUN`, `externalDeployment=NOT_RUN`을 유지한다. 사람·실기기 QA, IP/법무, 자체 자산 공개 허락, 실제 hosting 수락, 운영 승인 필드는 모두 `UNCONFIRMED`다. 기술 PASS로 자동 승격하지 않는다.

## 패키징과 권리 근거

Windows 제한 실행 환경에서 기본 Vite config bundling이 상위 디렉터리 읽기 `Access is denied`로 실패할 때는 설치된 Vite 6.3.1의 내장 runner를 명시적으로 선택할 수 있다:

```powershell
node scripts/release.mjs validate --offline --config-loader-runner
```

이는 기존 `npm run build`에 `-- --configLoader runner`만 전달한다. 게임 소스나 Vite 설정 파일을 변경하지 않는다. 실제 사용한 명령은 manifest에 남는다. 계정/권한/전역 Git trust 변경은 하지 않는다. PowerShell npm wrapper의 인자 전달 차이를 피하려면 offline 검증은 위 Node 직접 실행 형식을 사용한다.

패키징 대상은 검증된 `build/` 내용뿐이다. 소스/qa/manifest 자체/lockfile/node_modules/.git/.env는 배포 디렉터리에 넣지 않는다. 확장자 allowlist를 사용하며 credential 파일, 모든 `.env*`(example 포함), `.npmrc`, 키 파일, symlink/junction, 소스맵을 거부한다. 알려진 token/private key/비밀 할당/credential URL 패턴도 검사하고 오류에는 rule 이름만 출력한다. 알려진 패턴 검사이므로 모든 형태의 비밀 탐지를 보장하지 않는다. 실제 배포 전 담당자가 최종 정적 산출물을 검토한다. Vite의 공개 환경변수로도 비밀을 넣지 않는다.

```powershell
node scripts/release.mjs assets .release/tracked-assets.json
```

추적된 `src/assets`, `public`, `licenses` 파일의 경로/해시/근거 문서를 기록한다. [ASSETS.md](ASSETS.md), [SVG 출처](../src/assets/second-pass/ASSET_NOTES.md), [AI concept 출처](../src/assets/presentation/ASSET_NOTES.md)가 현재 근거다. SVG 11개는 아트팀이 전달한 임시 자체 작성 geometry라는 문서상 근거가 있고 concept PNG는 내부 AI 시안이며 IP/스타일 검토 대기다. 두 경우 모두 자체 자산 공개 허락은 확인되지 않았다. 원작 캐릭터/IP 승인은 미확인이다. 새 허가를 추정하거나 생성하지 않는다. OS 폰트/코드 생성 도형/Web Audio 합성음은 외부 음원 사용 근거가 없으며 별도 공개 권리를 부여하지 않는다.

`licenses/`에는 Phaser/Vue/eventemitter3의 추적된 라이선스 텍스트가 있다. runtime 버전은 package-lock.json 및 설치 package metadata로 확인하고 배포에 필요한 notice 범위를 검토한다. 모든 transitive dependency 권리 검토 완료 선언이 아니다. 외부 배포는 IP, 자체 자산 공개 허락, 라이선스 고지 검토 이후 별도 승인으로 진행한다.

## 로컬 rollback 리허설

생성 자산 목록은 위 경로 외에도 Git에 추적된 QA 이미지/폰트/음원 확장자 파일을 포함한다. QA 캡처는 별도 미승인 상태로 기록하며 빌드 패키지에 복사하지 않는다. runtime package version/license 표기는 설치 metadata와 lockfile의 현재 근거를 함께 남긴다.

두 번 검증해 생성된 서로 독립된 빌드 디렉터리와 각 manifest를 사용한다. 이전 안정판 후보는 담당자가 명시적으로 고른다. 자동으로 최신 빌드를 안정판으로 취급하지 않는다.

```powershell
node scripts/release.mjs rollback .release/runs/<current>/build .release/runs/<current>/manifest.json .release/runs/<previous>/build .release/runs/<previous>/manifest.json .release/rollback.json
```

두 디렉터리의 전체 파일 hash를 검증하고 선택한 이전 후보를 임시 loopback HTTP로 열어 모든 산출물의 200/bytes/hash와 없는 에셋의 404를 확인한다. 기존 디렉터리/포인터/서버는 바꾸지 않는다. 같은 hash 두 복제본이면 `identicalArtifacts=true`로 표시한다. 파일 선택 및 로컬 HTTP 리허설이며 실제 플랫폼 rollback/API/CDN cache/domain/접속 검증은 `NOT_RUN`이다. 실제 안정성은 수동 게임 QA 기록과 운영자의 지정 근거가 별도로 필요하다.

## HTTP와 수동 게임 시작 smoke

```powershell
node scripts/release.mjs http .release/runs/<run>/build .release/http.json
node scripts/release.mjs serve .release/runs/<run>/build .release/runs/<run>/manifest.json
```

검사/수동 서버는 `127.0.0.1`의 OS 할당 임시 포트만 사용한다. 검사 종료 시 닫고 serve는 Ctrl+C로 종료한다. HTML, JS/CSS, 임시 SVG 11개와 concept PNG를 포함한 모든 빌드 파일이 HTTP 200이고 디스크 hash와 일치해야 한다. 무작위 없는 SVG는 404여야 한다. 브라우저 JS 실행이나 시작 버튼을 확인한 결과가 아니다.

수동 확인자는 commit/digest, 브라우저/버전/viewport, 시간, 실제 PASS/FAIL/NOT_RUN, screenshot 경로와 이슈를 별도 기록한다. 본인 테스트 브라우저만 음소거하고 OS나 다른 앱 설정을 바꾸지 않는다.

- [ ] 첫 화면/concept의 내부 시안 표기, 이미지 로딩/누락 fallback 확인.
- [ ] 안내 → 시작 → intro/skip → 실제 battle 진입, canvas 1개, HUD 표시 확인.
- [ ] WASD/방향키 이동, J/클릭 공격, Space 회피, K 조건 충족 시 스킬 확인.
- [ ] pause/resume, blur 후 명시적 재개, timer 정지, 입력 잔류 확인.
- [ ] 1024×768 및 대표 viewport에서 버튼/정보 가림 확인.
- [ ] Console/Network에서 정상 게임 중 예기치 않은 오류/404 확인.
- [ ] 재시작/복귀 및 승패 흐름, 장시간 안정성은 별도 full QA로 기록.

자동 hash/HTTP가 PASS여도 위 게임 항목을 체크하지 않는다. 기존 baseline QA는 과거 근거이며 이번 빌드의 수동 smoke 완료로 복사하지 않는다.

## mock 진단 설계

```powershell
node scripts/release.mjs diagnostics .release/mock-diagnostics.json
```

고정 mock 코드 ASSET_404/SCRIPT_ERROR/WEBGL_UNAVAILABLE/AUDIO_SUSPENDED/UNKNOWN의 대응 경로만 검증한다. 임의 message/stack/query/userId는 버리고 collector/SDK/endpoint/게임 이벤트 hook은 설치하지 않는다. 실제 게임 오류를 유발하거나 수집하지 않는다. `npm run test:release`는 민감 필드 제거, gate 미실행/실패, 위조 PASS 상태, 파일 변조/추가/삭제, env/키/링크 차단, HTTP와 잘못된 rollback 후보 거부를 검사한다.

## 이후 별도 실행할 배포 확인

플랫폼 base path/MIME/HTTPS/404/cache, 업로드 후 hash, CDN 갱신, 도메인과 실제 브라우저 게임 시작, 플랫폼 rollback 권한과 이전 산출물 보존, 타 브라우저/접근성/음성/장시간 QA, IP 및 자산 공개 허락을 확인한다. 로그인/DB/결제/서버 랭킹은 범위 밖이다. CI는 등록하지 않았다. CI가 필요하면 위 명령 순서를 검토하고 별도 승인 후 구성한다. 원격 push/main 병합/외부 배포/Library 업로드는 수행하지 않는다.
