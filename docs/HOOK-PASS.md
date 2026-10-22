# 소구 프레젠테이션 · 로컬 검토 후보

가상 프로그래밍 책임 단위의 bounded 첫 구현. 완성판·독립 QA 승인·IP 승인·인간 테스트 결과가 아니다.

- 로컬 브랜치: feature/hook-presentation-pass. 런타임 검증 기준: 3cb4f456efc3b7c73430b02efd8cfcf392f9104b. 패키지 최종 커밋은 BUILD-IDENTITY.json에 기록. 원격 push/PR 변경/main 병합/배포 미실시.
- 기존 안정 Library v4와 원래 dist는 유지. 새 생산 후보 dist-hook, 테스트 포트4175, fixture4176.

## 구현
- 첫 새 앱 플레이에서만 최대2초의 기존 SVG 변신 프레젠테이션. Enter/버튼은 대기 없이 스킵, 완료/스킵 경합에도 Combat.begin1회. 전투 clock/적 생성은 그 뒤부터.
- 변신 중 blur/문서 숨김은 중지, 복귀만으로 진행하지 않는다. 명시적 계속 또는 스킵 필요. 숨김 시간은 활성 재생2초에서 제외. 결과 재시작과 조작안내 재진입은 강제 재생하지 않는다.
- 전투 진입/재개 때 이미 누른 제어키는 해제 뒤 새 입력부터 허용. 기존키와 새 입력을 구분하며 Combat 시간·수치는 변경하지 않는다.
- 매 run의 첫 실제 skills 증가에만 최대0.6초 두 친구 컷인. 기존 K100/12초, 즉시 피해/기존 HP+1/기존 보호와1.05초 효과 유지. 새 보호막·추가 회복·신규 보이스 없음. 이후 성공 K는 기존 효과만.
- 전장 바깥 고정 슬롯으로 HP/게이지/예고와 겹치지 않음. 작은 PC창은 화면 높이를 맞춰 슬롯을 뷰포트 안에 유지.
- Library 원화 libfile_34eb333110f88191adb8ea2266778db8를 지원 전송으로 Windows에 받고 직접 픽셀 확인. 1672×941 평면RGB를 시작/승리 같은1개URL로 재사용. 얼굴/귀/스틱이 보존되는 중앙 크롭만 사용, 인물 분리·변신 프레임 가공 없음. AI 내부시안/공식 감수 전 표시. 디코딩 실패 시 SVG/텍스트 대체.

## 이번 후보의 실제 검증
| 항목 | 결과 | 증거 |
|---|---|---|
| 기존19+신규7 단위 | 26/26 PASS | qa/hook-pass/unit-tests.txt |
| 타입/격리 빌드 | PASS | typecheck-final.json, build-final.txt |
| 제목 크롭1920/1366/1024 | PASS, 필수영역·대화상자 포함 | ui-final/results.json, title-*.png |
| 변신 정지·스킵·begin1회·누른키 차단·재시작 생략 | PASS | ui-final/results.json |
| blur/문서 숨김 | 합성 이벤트 PASS, 실제 OS 검증 아님 | ui-final/results.json |
| 자동 변신 완료 | introElapsed2 / 첫 run1 / 전투 진입 뒤 elapsed약0.027 | ui-final/results.json |
| 첫 실제 K | 약595ms·추가 컷인1회, 전투시간+0.147초·이동19.15 유지 | play-final/browser-results.json |
| 1024×768 컷인 | 아래끝678.98px<768, 전장/HP/게이지 비중첩 | play-final/bond.png / results JSON |
| 일반전→보스2패턴→승리 | 185.44초·HP6·K11, 자동 일반키 입력1회 | play-final/browser-results.json |
| 패배/재시작 | 5회 PASS, HP/상태/입력 초기화·변신 생략 | play-final/browser-results.json |
| 승리 원화/실제 디코딩 실패 fallback | 필수영역·결과 유지 PASS | result-victory.png, victory-keyart-fallback.png |
| 인트로 재생/정지 중 생성·해제 | 10회 PASS; Canvas/Scene/FocusGuard0, Audio10생성/10종료 | lifetime/results-chrome.json |
| 관찰 오류 | Chrome 예외/콘솔/HTTP0 | ui-final, play-final, lifetime JSON |
| 전투 규칙/검증 중 빌드 해시 | Combat 바이트 불변, 검증 전후 JS/CSS 불변 | runtime-hashes-before/after.json |

자동 입력은 사람 조작이 아니다. 185.44초는 1회 자동 경로 관찰이며 재미·초회시간·성능 개선을 증명하지 않는다. per-run 초기화/실패 K/동시 결과는 순수 상태 시험과 새 run 관찰을 함께 근거로 한다.

## 실패·수정 이력
- 격리 서버 하네스의 Windows 슬래시 비교로 첫 요청403. root를 path.resolve로 정규화한 뒤200 확인. 게임 서버 원본/기존4173은 변경하지 않음. ui/failure.json 보존.
- 첫 후보 자동 완주189.61초는 기능 관찰로 보존. 1024×768 full-page 화면에서 컷인이 아래로 밀림을 발견하여 PC 전장높이/인트로 크기를 조정하고 뷰포트 포함 assertion을 추가. 최종 별도 build/UI/완주로 재검증. play-chrome/LAYOUT-ISSUE.json 보존.
- 로컬 커밋은 실행 계정 차이의 Git 소유권 검사, 이어 빈 stdout 타입검사 파일 부재로 일시 실패. 전역 신뢰/권한 설정 없이 해당 폴더의 일회 safe.directory와 실제 타입검사 JSON 기록으로 처리. 코드 유실/원격 변경 없음.

## 남은 검수와 P2
- 독립 QA는 다음 게이트이며 이번 자체 실행과 구분. 후보 Edge/Firefox/Safari·실제 iOS·독립 인간 첫플레이·실제 청취·저사양/장시간 성능·브라우저 줌은 미검증.
- 실제 OS 포커스/최소화는 네이티브 제어가 없어 미검증. 합성 blur/hidden 성공으로 대체했다고 주장하지 않음.
- 낮은 PC 높이에서 전장 폭이 줄며 우측 여백이 남는 P2 표현 제한. 1024×768에서 HUD/컷인 가시성·입력은 검증했으나 여백 정렬 미세조정은 후속. 700px 미만 높이·모바일 조작 범위는 검증하지 않음.
- 원화는 AI 내부시안이며 복식/스타일/IP 승인 전. 기존 캐릭터 SVG는5단일포즈이고 완전 애니메이션이 아니다.
- 추가 원화 PNG2.21MB와 Phaser 포함 JS약1.58MB. 로컬 로드만 확인; 저사양/네트워크 지연 성능 보장 없음.
- 신규 스토리/자동응원/첫60초 K보장/강제 충전/결과이미지저장/다시보기버튼/멀티/백엔드/DB/계정/맵은 추가하지 않음.

## 실행과 복구
Node22가 설치된 PC에서 실행ZIP 전체를 풀고 start-demo.cmd를 실행한 창을 유지한다. 이 패키지는 localhost4173을 사용하므로 이미 켜진 본인의 이전 데모가 있으면 그 창만 종료한 뒤 새 패키지를 실행한다. 다른 앱 프로세스는 종료하지 않는다. 개발검수 후보는 별도4175를 사용했다. npm설치는 실행ZIP에 불필요하며 file:로 index.html을 여는 방식은 지원하지 않는다. 원래 안정 v4와 baseline-v4 ZIP으로 복구 가능하다.

## 변경 경계
Combat SHA256: 68dfa643bd61c630e0d8b9cf4e2467a7d7b1c0b1cfac740be7ee90cddac1b767. 코드 변경은 App.vue/style.css/Scene 입력·정지 연결/순수 UI controller·이미지계약 및 테스트다. 아트 이미지는 source bytes 그대로, 전투11 SVG 슬롯 그대로. 새 후보는 로컬 커밋만이며 새 원격 PR이 존재한다고 표현하지 않는다.
