# 2차 제작 QA 최종 기록
## 독립 QA 및 로컬 서버 복구 최종 결과 — 2026-10-21T14:45:45.493Z
- 런타임 검증 기준 b7043a35f39cd2e86eff6bed6cba0c1118bf5809. 기존 src/tests 추적 파일 및 프로덕션 JS/CSS를 변경하지 않았다. 추가된 recovery-edge.mjs/server-health.mjs는 복구용 시험 하네스이다.
- 독립 Chrome: 신규 SVG11종, 두 보스 패턴/유대, 보스전 패배103.21초→재시작, 자동 키 입력 승리194.27초(HP6/유대12), 전체 도형/HUD 실패 복구/수명10회/콘솔·HTTP0 PASS. 단위19/19·타입 PASS. qa/second-pass/independent 원문 보존, Library QA libfile_3a0de270b80881918d5638434149a213.
- 독립 Edge: heart/bond SVG 연결 거부2건으로 콘솔 assertion FAIL; 이후4173/4174 연결 불가. 서버 종료 원인은 로그가 없어 미확인. 앱 P0/P1으로 재현된 결함은 없다. 실패를 통과로 덮지 않고 보존했다.
- 복구: 이전 관리형 exec 세션2개는 Unknown process id, 해당 Node/포트 없음. 기존 start-demo.cmd를 Start-Process cmd.exe /d /c로 별도 숨김 실행; 요청 셸 종료 후에도 cmd PID10392→Node PID16164가 지속했다. 세션 수명과의 연관은 가능성이고 과거 종료 원인으로 확정하지 않는다. 서비스/시작프로그램/OS설정은 변경하지 않았다.
- 복구 Edge 155.0.4283.62: 브라우저 --mute-audio + 게임 음소거 UI를 모두 적용. SVG11종/HUD 요청200, 이동·회피·일시정지/합성blur·1024크기, 일반전→보스2패턴/스킬→승리189.65초·HP6·스킬12, 패배/재시작5회 관찰. 전체 하네스는 마지막 collector assertion FAIL이다. 해당 기능 관찰에서 예외/콘솔/HTTP/요청실패0. 전체 측정 qa/second-pass/server-recovery/edge-retry/browser-results.json.
- 첫 복구 Edge 시도는 시작 직후 wall-clock500ms 이동거리 assertion FAIL로 보존했다. 값/원인 계측이 부족하여 앱 결함으로 단정하지 않음. 재시험은 시작 안정화 후 게임시간0.5초 동안 같은 >70거리 assertion을 검증했다. {"beforeX":480,"afterX":581.1736500000005,"gameSeconds":0.5068699999999995}.
- 완주 하네스의 마지막 SVG수집 assertion도 FAIL이었다. URL endsWith('.svg') 검사에서 ?no-inline 쿼리를 고려하지 않아 수집0건이 된 하네스 오류를 확인했다. pathname 검사로 고친 뒤 별도 무음 Edge smoke에서11개 고유SVG HTTP200과HUD7이미지 naturalWidth>0·핵심조작·오류0을 PASS했다. 완주 기능 결과와 하네스 실패를 구분해 collector-failure.json 및 edge-assets에 보존했다.
- 수집 후 기록객체의 url문자열을 함수로 호출한 하네스 후처리 오류도 보존했다. 해당 한 줄 수정 후 edge-assets-final에서 전체 smoke assertion이 exit0으로 통과했다. 기존 런타임 수정이나 같은 완주 전체 반복은 하지 않았다.
- 별도 서버 반복 요청 122회/관찰186.7초 모두HTTP200. 최종 상태 기록과 로그는 server-recovery 아래. 새 서버는 QA 인계까지 유지;4174는 미실행이며 최종 패키지는4173만 필요하다.
- 실제 OS 포커스/최소화는 BLOCKED(네이티브 제어 없음), 합성blur 검증과 구분. 실제 음향 청취·독립 인간 첫플레이·125%줌·저사양/장시간 성능·Firefox/Safari/모바일·영상촬영 NOT RUN. 자동 승리 결과는 사람 플레이가 아니다.
- 모든 아트는 자체 제작 임시 SVG 단일 포즈. IP 승인/정식 동작 시트/음원 권리는 확보되지 않았다. main82c3c43 유지, feature/second-production-pass와 Draft PR#1에서 검토. 공개 배포/Railway/외부 연락 없음.

## 자체 검증과 수정 근거
- 자체 Chrome 승리193.17초·HP6·유대12와 패배/재시작5회. 병행 승리 목표 실패113.23초(실제 보스패배)/취소 Edge를 구분해 보존했다. qa/second-pass/chrome-victory, parallel-attempt, edge-boss-defeat.
- 원·행·열 안/경계/밖, warning/active 종료±tick 및 실제 회피/피격/스킬 무적발동 종료±tick, 중복/동시 결과/재시작 단위시험19/19. active 종료tick 보이지 않는 피해와7.18e-16 무적잔여를 실패 시험으로 재현 후 수정. 명목 지속시간/HP/사거리/피해는 그대로.
- SVG11종을 브라우저 렌더/픽셀 검수. PNG 원본ZIP은 Windows로 전송되지 않아 원ZIP해시를 확인하지 못했다. 부모의 SVG 원문JSON을 대체 수신했고 파일별 해시를 기록.
- 스킨/도형/단일 슬롯누락 fixture 모델불변, HUD 실제 디코딩 실패 fallback, Vite no-inline 파일URL 통합을 확인했다.

## 실행/복구
Windows에서 ZIP 전체를 풀고 start-demo.cmd를 실행한 창을 유지한다. Node22가 필요하며 npm설치는 실행ZIP에 불필요. http://127.0.0.1:4173/ 에서 플레이한다. 창을 닫으면 서버가 끝난다.
에이전트 인계 시 아래처럼 요청 터미널과 별도로 실행한다(현재 게임 폴더에서):
```powershell
Start-Process -FilePath $env:ComSpec -ArgumentList @('/d','/c','start-demo.cmd') -WorkingDirectory (Get-Location).Path -WindowStyle Hidden -RedirectStandardOutput "$env:TEMP\magical-demo-server.out.log" -RedirectStandardError "$env:TEMP\magical-demo-server.err.log"
```
중복 실행 전4173 응답을 확인하고 기존 게임 서버가 있으면 그 서버를 사용한다. 다른 프로세스를 종료하지 않는다. 로그가 없는 과거 종료 원인은 확정할 수 없다.

## 빌드 해시
- JS SHA256 329712ed9bfcab78faefaa4f95ad0145a3e3f4df00583db0087bf86f63a75723
- CSS SHA256 d9fbdb6b894033807fd955aa5c75d12b193c049f87debe8916ce54cb5a5a0e55
- 빌드 재생성 없이 기존 검증 dist 사용. 문서 사본만 최신본으로 동기화.

## Edge 최종 판정 구분
Edge 전체 하네스 최종 판정: FAIL (collector assertion). 189.65초 승리/HP6/스킬12 및 패배·재시작5회는 기능 관찰 증거이며 전체 PASS를 뜻하지 않는다. URL 쿼리 수집과 후처리 오류를 고친 별도 무음 Edge smoke만 최종 exit0 PASS이다. 독립 Chrome 완주가 필수 완주 기준의 근거이며 Edge 전체를 재실행하지 않았다.
