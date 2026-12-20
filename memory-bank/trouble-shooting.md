# Troubleshooting

## Windows 설치본과 공통 화면의 중복 클릭 — 2026-12-14
- 설치된 0.1.12의 인증 진입 페이지는 전용 팝업 자동 닫기를 위해 클릭이 필요했다. 현재 Git의 0.1.11 직접 진입과 달랐다. 0.1.13 직접 연결 설치본으로 전환해야 하며 웹 새로고침만으로 바뀌지 않는다. 로그인 창을 열자마자 다시 눌러 기존 인증을 무효화하는 경로도 차단했다.
- 직접 공부 시작과 달리 할 일 선택·휴식 재개는 승인 여부와 무관하게 웹 안내를 반복했다. Windows 명시적 동작을 기존 동의 요청으로 연결하고 취소·다른 기기·다른 휴식·일정 검토를 구분한다. `desktopMounted.test.mjs`에서 가상 카메라 요청 수와 실제 학습 액션을 검증한다.
- 긴 작업 경로에서는 재시작 테스트의 중복 UUID로 Windows 임시 프로필의 Local State 파일이 생기지 않았다. 실행별 디렉터리 아래 짧은 `restart` 경로를 사용한다. 팀 목표가 테스트에서만 비활성화되면 오래된 `from:query` 치환 대신 인증 mock에 채널이 포함되는지 확인한다.

## 5분 자리 비움 경고와 회복 루틴의 집계 구분 — 2026-11-15
- 과거 5분 기준 미감지 구간은 10분의 증거가 아니므로 새 회복 집계에 포함하지 않는다. 기존 회복 요청이나 학습 기록을 삭제·수정해 해결하지 않는다.
- 서버가 승인한 10분 이상 미감지 상태만 `qualified_10m_at`으로 표시한다. 경고 전송, 재연결, 시간 제외 체크포인트는 회복 구간을 추가하지 않는다. [회복 PRD](prd-slack-recovery-routines.md).

## Windows 카메라·Google 로그인 중복 확인 — 2026-11-14
- 카메라 클릭마다 웹의 `cameraConsent` 요청이 Windows runtime 동의 창을 다시 열었다. 기존 문서·인증 세대의 승인만 재사용하며 OS 권한, 영상 외 거부, 첫 승인 및 취소는 그대로다.
- Google은 인증 전용 팝업 자동 닫기를 위해 로컬 `/auth/start/` 진입을 거쳤다. 사용자는 2026-11-14 직접 계정 선택을 우선하기로 했다. 검증된 authorize URL을 직접 열고 PKCE 및 native 복귀를 유지한다. Chrome 완료 탭이 남아도 다른 탭의 강제 종료는 하지 않는다.

## 공부 종료 뒤 풍경 화면에 예전 시작점이 표시됨 — 2026-11-14
- 활성 세션이 없을 때 풍경 제목이 마지막 회고의 `next_action`을 사용했다. 기록이 남아 있는 정상 종료를 합성 Chrome에서 재현했다.
- 풍경은 일치하는 활성 세션의 현재 할 일만 표시한다. 준비 상태에서는 중립 제목과 선택되지 않은 할 일 선택을 제공하되 기존 회복/카메라 게이트 및 회고는 유지한다.

## 다른 할 일로 시작하면 풍경이 열리지 않음 — 2026-11-09
- 기존 성공 처리에는 시작 표시 의도가 필요하지만 주 버튼만 이를 설정했다. ‘다른 할 일 선택’에서 세션이 생성된 뒤 풍경이 열리지 않는 것을 mounted Chrome으로 재현했다.
- 오늘/집중의 직접 시작·재개 요청이 같은 의도를 설정하도록 통합했다. 취소·이동·서버 복원은 자동 진입하지 않는다. 같은 세션의 배경은 별도 읽기·쓰기로 동기화하며 카메라 담당 PC는 변경하지 않는다.

## 완료 모달 작성 중 다른 기기에서 먼저 종료됨 — 2026-11-05
- 증상: 원래 세션이 회고 없이 completed된 뒤 activeSession=null로 갱신되면, 남은 완료 초안의 재저장이 active-only guard에서 무동작이다. 회고 행 유무만으로는 응답 유실/원격 종료를 구분할 수 없다.
- 복구 경계: 소유한 원래 세션의 상태와 회고 존재를 함께 읽고, completed/no-reflection을 명시 확인한 경우 같은 초안을 follow-up 생성으로 전환한다. 재확인만으로 쓰거나 새 활성 세션을 종료·재정산하지 않는다.
- 최종 whole-feature 검토에서 재현 후76815b3으로 수정했다. 실제 App 원격 종료/초안·새 세션 보존48/48·전체Chrome1751/1751·최종재검토 통과. 운영 적용 상태는 docs/verification/2026-11-05-learning-continuity.md에서 확인한다.

## Windows 대소문자·확장자 해석이 다른 UI 빌드 — 2026-11-05
- LearningContinuity.tsx 뷰와 learningContinuity.mjs client가 함께 있을 때 extensionless ./LearningContinuity를 실제 Vite가 client로 해석했다. esbuild mounted 통과·tsc만으로는 배포 번들 성공이 보장되지 않았다.
- 뷰만 LearningContinuityView.tsx로 명확히 구분하고 import를 갱신한다. 검증된 client/tsconfig/의존성은 바꾸지 않는다. 실제 npm.cmd run build와 같은 mounted 검사를 다시 실행해야 완료다. 최종 근거는 learning-continuity 검증 문서.

## 제출한 카메라 회복이 다시 뜸 — 분석 2026-11-05
- 운영 claim_study_camera_warning는 공부일 누적 경고 행을 세며 Edge24는>=3에서 요청한다. 같은 연속 미감지의5/15/25분 경고도 각각 센다. 배포 helper는 pending만 재사용해 submitted 후 다음 경고에 같은 날 새 pending을 만들 수 있다.
- 실제 사례는 같은 camera 유형 제출 뒤 재생성이며 결석 요청 재개방이 아니다. 종료 전 생성된 요청이 endTimer/loadDashboard 후 자동 모달로 보일 수 있다. 서버 미감지는 물리 부재의 증거가 아니며 당시 영상/랜드마크를 저장하지 않아 자세 오탐은 미확정이다.
- 기존 camera/upperBody/videoHealth24/24 및 합성 연속 미감지3경고 재현. 아직 수정/해제/재정산 없음. 중복 방지·독립구간 집계·감지확인 UX는 미승인 제안이며 docs/verification/2026-11-05-camera-recovery-analysis.md 참조.

## 선택 점수 null과 날짜 이동 경합 — 2026-11-05
- 기존 평균의 Number(value||0)는 미입력 null을0으로 섞는다. 새 optional 점수는 null 보존·유효 숫자1~5만 평균하고 과거 점수를 백필하지 않는다. 회고 한 행의 note/next_action을 재사용한다.
- 날짜 이동은 legacy actual start(todo→session)와 종료(session→todo)가 공존한다. 짧은 session 쓰기 fence 이후 todo table/row는 NOWAIT로만 얻고55P03 때 원자 취소·사용자 재시도한다. UI는 초안/기록을 보존하고 자동 mutation 재시도를 하지 않는다. 단일 연결 PGlite는 실제 다중 연결 경합을 증명하지 못한다.
- 독립 검토·전체Chrome1751/1751·공식7/Dune0 통과, 승인 후 운영 적용·기존8종 무결성 동일·웹READY/200 확인 완료. 최종 근거는 docs/verification/2026-11-05-learning-continuity.md를 따른다.

## quality enum과 실제 지원 해상도를 혼동하는 표시 — 2026-11-03
- 기존 high는 최고 제공해상도라720p 원본에서는720p다. 이를1080p 라벨로 단순 치환하면 미지원이 선택된 것처럼 보인다. 요약은실제resolution, 편집은지원해상도로 초안만 정규화한다.11/04후속 승인으로 비활성 대신 미지원1080p 선택을 숨기고 최대720p 안내는 유지한다.
- 취소로기존high 저장값을 바꾸지 않는다. 명시 적용/테마선택에서만 확인한720p 초안을 저장한다.375/1440·지원테마 왕복·취소JSON보존/Apply·다운로드없음·학습보존을 실제UI로 검증한다.

## 배포 목록과 열린 앱 문서·테마 종류 안내 불일치 — 2026-11-04
- 증상: 운영JS에는 anime-sea가 있지만 실제 Windows 선택창에는 이전14종만 있었고 이미지효과에도 무음 영상 안내가 표시됐다. 코드 문자열 존재만으로 설치앱에 로드됐다고 답하면 원인을 놓친다.
- 확인: 실제 앱 UIA 목록14/noanime → 사용자 공부·카메라 미사용/새로고침 승인 → Ctrl+R·설정 재진입15/별빛 바다와 유성. 로그인/기존별빛바다 유지, 실제테마 적용/학습기록 쓰기 없음. 캐시 삭제/재설치하지 않는다.
- 수정: AtmosphereSettings의 unconditional 영상 안내를 현재 초안 종류/모드로 제한. 이미지효과 끄기/켜기와 영상 정적/라이브를 구분한다. 영상의 intensity는 실제 playbackRate0.75/1이므로 기능을 제거하지 않고 재생 속도로 표시한다.
- 검증: settings/scenic375/1440·정적/영상 RED→GREEN6/6, 최종종류8+lease14=22/22, 초안 미다운로드/취소·기록·카메라 node/stream/track 보존. 제품75ab1da 배포 후 추가 승인 Ctrl+R로 실제앱15종/새 이미지효과 메뉴·안내 확인, 적용 없이 닫기·현재테마 동일. 목록/배포/실제 로드는 각각 확인한다. 근거 docs/verification/2026-11-04-theme-type-controls.md.
- 전체의 baseline B포인터1실패는RPC검증전 nav hit interception/scroll불안정이었다. 같은소스단독1/1 통과·정확원인미확정. 격리시험은동일native버튼 focus/activeElement/Enter로 보강해22/22·B3반복 통과, 원포인터해결로 확대하지 않는다. 앱의focus/scroll코드는 변경하지 않았다.

## 감성 영상의 반복 경계·중간 낮 장면 — 2026-11-04
- 초기/중간/끝3프레임만 보면 snow 원본의 중간 낮 장면을 놓쳤다. 전구간4초 시트로 연속 밤26–46s를 찾고, lake의 검은끝도 제외했다.1초 tail→head dissolve로23/19/9초 무음루프를 만들었다.
- 재발 방지: 원문 권리/자연해상도·전구간 시트·움직임/경계 표본·실제끝→처음 재생을 함께 검증한다. 영상형이라고 CSS/시간 속성만 확인하지 않는다. [근거](../docs/verification/2026-11-04-live-video-expansion.md).

## 화질/카메라 병행 검사의 경로와 브라우저 값 직렬화 — 2026-11-03
- 설정 탭으로 이동하면 기존 main.tsx 조건부 카메라 DOM이 사라진다. 이를 화질 교체의 카메라 중단으로 오판하지 않고 풍경 설정창의 실제 사용자 경로에서 동일 node/stream/track·프레임 진행을 대조한다. 기존 camera owner는 바꾸지 않는다.
- VideoPlaybackQuality 객체는 직접 반환하면 prototype 값이 빠진다. totalVideoFrames/droppedVideoFrames를 명시적 수치로 반환한다. 재로드 뒤 기존 intent가 카메라를 자동 복원하면 인증창이 없을 수 있으므로 창 존재를 성공 조건으로 강제하지 않는다.
- 제한 환경의 Chrome ERR_NETWORK_ACCESS_DENIED·node loopback EACCES·npm 네트워크 실패는 같은 명령을 허용된 실행에서 대조한다. 최초 실패 로그와 최종 검증을 구분하고 timeout/실패를 삭제하지 않는다. 파도 SD 첫429 뒤 일정 간격의 재시도1회는 정상 수신됐다.

## 테마 카드 has locator의 중복 범위 — 2026-11-03
- 증상: 신규3종 mounted 검사가 영상 재생 전 카드 종류 조회에서 모두 false였다. 제품 카드 자체는 표시되고 있었다.
- 원인/해결: editor로 이미 범위가 지정된 radio를 카드의 has에 다시 넣어 카드 내부에서 상위 group을 재탐색했다. 기존 방식처럼 page 기준 radio를 카드 내부 has로 상대조회한다. 제품 동작을 바꾸거나 표시 검사를 생략하지 않는다.
- 확인: 같은6개 실제Chrome 검사가 종류/초안 무다운로드·재생/프레임 변화·일시정지·풍경/기록보존까지 통과. output/emotional-video-focused-final.log.

## 라이브 재생 표시와 체감 움직임의 차이 — 진단 2026-11-02
- 실제 Windows UI는 별빛 바다/라이브 재생 중이었다. 정적WebP 위4개 작은 별/반복영역의 opacity .054~.18와19초 유성만 움직이며 풍경 자체는 움직이지 않는다.
- 합성 실제main/CSS 픽셀 비교에서704000중307(4초)/207(16.6초)만 변화했다. CSS상태 검사만으로 체감 애니메이션 완료를 주장하지 않는다. 실제 설치 앱 시간별 픽셀/GPU 장애를 확정한 것은 아니다.
- 사용자는 실제 영상형을 선택했다. 기존 이미지 효과를 영상이라고 부르지 않고 별도 영상 라이브 카드를 제공한다. 장식 video는 카메라 ref/MediaStream과 분리하고 play 성공/playing 이벤트로 상태를 보고하며 실패 시 포스터+재시도를 제공한다. focus/reduced-motion 정지 정책은 유지한다. docs/verification/2026-11-02-live-motion-diagnosis.md 및 2026-11-02-video-live.md.

## 공부 성공 후 풍경 자동 진입의 오래된 표시 의도 — 2026-11-02
- 원인: RPC 직전의 현재 화면만 검사하면 카메라 준비 중 탭 왕복이 새 의도로 취급된다. 회복 취소의 의도가 남으면 별도 알림 시작이 이를 빌릴 수도 있다.
- 해결: 주 버튼 클릭에서 표시 전용 사용자/revision intent를 만들고 성공 응답에서 동일 객체·사용자·현재 today/focus·revision을 확인한다. route/계정/각 준비창 취소·hard error는 폐기하고 불확실 요청의 재확인은 보존한다. 학습 mutation 정책은 변경하지 않는다.
- 회귀: 카메라 지연/화면 왕복·계정·회복 취소→별도 알림 시작을 실제 합성 UI RED로 확인한다. 자동 진입 뒤 메인 검증은 기존 햄버거로 복귀하며 숨겨진 메인 DOM을 직접 조작하지 않는다. 최종 결과는 docs/verification/2026-11-02-scenic-start.md.

## 라이트 모드의 차콜 풍경이 밝게 칠해짐 — 2026-11-02
- 원인: body는 차콜이어도 html root의 기존 밝은 canvas가 실제 viewport를 덮었다. body computed style 검사만으로는 발견하지 못했다.
- 해결: atmosphere.css의 scenic-active 동안만 root canvas와 이미지 실패 fallback을 차콜로 지정한다. appearance/배경 저장값과 일반 대시보드는 변경하지 않는다.
- 재발 방지: screenshot PNG의 실제 픽셀 RED244/246/243→GREEN17/19/24와 종료 후 root 배경 복원을 검사한다. 자동 회복창 시험은 count가 아닌 명시적 표시/닫힘을 기다린다.

## Windows 테마 재실행 유지 보고 — 조사 중 2026-11-02
- 원인 미확정: 두 controller는 전용 localStorage·초기 복원, native는 persist 파티션이다. 단위13/13·격리Electron45 정상 cold2/2와 실제 적용/원복은 정상이나 설치앱 cold 수용은 아직 없다.
- scenicOpen의 useState(false)는 풍경 진입 상태를 재실행 시 복원하지 않는다. 배경 설정 소실과 같은 문제라고 단정하지 않는다.
- Computer Use에 트레이 target이 없어 사용자 정상 종료를 요청했다. 실제 시험 설정은 원래 시스템·새벽 도시/정적/잔잔하게로 원복했고 강제 종료/저장소 초기화·제품 패치는 하지 않았다.
- 다음: 같은 설치 EXE cold 시작에서 원래 UI 선택값을 대조한다. 제품 수정/해결 완료로 보고하지 않는다. docs/verification/2026-11-02-theme-restart-diagnosis.md.

## 화면 순서 편집 이탈 후 재표시 — 2026-11-02
- 증상: 설정→화면 구성→뒤로 가기→오늘에서 편집창과 미저장 미리보기가 계속 나왔다. 같은 #today 메뉴 클릭은 hashchange조차 없어 닫히지 않았다.
- 원인: DashboardApp에 sectionOrderEditing이 유지되지만 route/domain 이탈 시 정리하는 경로가 없었다. 기존 취소 버튼만 editing/dragging/초안을 복구했다.
- 해결: 오늘·집중 밖에서는 편집/드래그만 닫고, 명시적 공통 메뉴 이동은 기존 cancel 콜백을 호출한다. 설정 편집 진입은 hash·activeSection·todayDomain을 같은 동작에서 today/focus로 맞춘다. 저장은 기존 명시적 버튼에서만 실행한다.
- 재발 방지: 실제 Chrome375/1440 뒤로 가기·같은 오늘·목표/팀/오늘 하위 탭·다시 열기·취소·기존 저장을 검사하고 profiles 무쓰기·학습/카메라 요청 보존을 확인한다. 다른 설정 초안 유지 규칙은 변경하지 않는다.

## 풍경 설정창의 예전 버튼·도크 겹침 — 2026-11-02
- 원인: 설정창이 `.workspace` 밖에 있어 공통 버튼 selector에서 빠져 노란 5px 그림자가 적용됐다. 별도 scene z80이 기존 modal backdrop보다 높아 inert 상태에서도 도크가 앞에 그려졌다.
- 해결: scenic 설정 범위에 공통 의미 토큰/평면 버튼/요약·편집/헤더 닫기를 적용하고, 풍경이 열린 동안만 modal backdrop을 z90의 중립색으로 올린다. DOM/inert만이 아니라 실제 paint 순서·스크린샷·클릭 위치를 검사한다.
- 메뉴 선택 후 미니 복원 실패 시 메뉴가 확대 버튼을 가리던 회귀는 선택 즉시 메뉴만 닫아 복구 조작을 남긴다. Escape는 필수 모달→열린 메뉴→풍경 순서다.
- 합성 Chrome375/1440·100/200%·라이트/다크 및 같은 카메라 트랙 복귀를 검증한다. 실제 설치앱/실기기 수용과 구분한다.

## 풍경 표시의 모달·확대·Windows 고정 — 2026-11-02
- inline AccessibleDialog와 유지할 video가 같은 workspace에 섞여 있어 전체 wrapper inert/display:none은 확인창이나 카메라 layout을 깨뜨린다. ScenicStudyView는 모달 경로만 열어 둔 scoped shielding과 원래 attribute/opacity 복원으로 제한한다.
- 부모 scene/자식 dialog가 함께 unmount되면 자식 cleanup이 옛 overflow:hidden을 뒤늦게 복원할 수 있다. 남아 있는 modal/scene을 확인하는 한정된 cleanup reconciliation으로 누수를 막는다. 재현 RED→GREEN과 초점/초안/video 보존 회귀를 유지한다.
- 전역 고정 px 버튼 규칙이 scenic header의 확대를 막았다. scoped1rem으로 명시하고 실제 computed32px/200%와 좁은 높이의 스크롤·44px 조작을 검증한다.
- Electron45 Windows 최소앱에서도 constructor/setAlwaysOnTop(true) 후 getter false가 재현됐다. helper/탐색/DPI 이동만의 문제로 단정하지 않고, 보안/OS/레지스트리/의존성을 바꾸지 않는다. 사용자가 이번 고정 기능 보류를 승인해 버튼/새 요청을 제외했다. 실패 근거와 미해결 원인은 [검증 기록](../docs/verification/2026-11-01-scenic-study.md)에 보존한다.
- icon이 없는 checkout의 native integration은 Tray 전제4건이 실패한다. 기존 prepareDesktop으로 합성 public config+기존 icon만 준비 후 동일 suite를 대조하고, 설치 빌드 전에는 운영 공개 설정으로 다시 준비한다.

## 좁은 테마 패널의 카드 이름·선택 버튼 정렬 — 2026-11-01
- 증상: 한글 단어 중간 줄바꿈, 정적/라이브와 강도 옵션이 서로 다른 왼쪽선으로 밀렸다.
- 원인: 카드 열을 viewport만으로 결정해 좁은 PC 패널에 3열이 남고, `overflow-wrap:anywhere`·체크 표시가 이름 폭을 줄였다. floated legend와 flex-wrap/가변폭 옵션이 겹쳤다.
- 해결: atmosphere-settings inline-size container로 3/2/1열을 결정하고 keep-all·모서리 체크를 사용한다. legend를 위에 두고 별도 grid wrapper에 동일 폭 옵션을 배치한다. 부족한 폭은 전폭 같은 왼쪽선으로 쌓는다.
- 재발 방지: 375/476/868/1440·라이트/다크·100/200% 실제 DOM 좌표로 옵션 정렬/동일 폭·제목 위치·단어 Range/체크 glyph 내부·넘침을 검증하고 기존 저장/취소·학습·카메라 상태를 유지한다. docs/verification/2026-11-01-theme-editor-alignment.md.

## 제한 환경 ADB socketpair 실패와 실제 테마 검증 — 2026-11-01
- 증상: ADB37.0.1 start-server가 daemon 응답을 읽지 못하고 foreground는 `fdevent interrupt socketpair: Invalid argument`로 종료. 같은 바이너리의 승인된 제한 밖 start-server는 성공했다.
- 해결: 기존 SDK/AVD 데이터와 보안 설정을 유지하고 제한 밖 ADB/기존 Android16 AVD를 사용한다. 설치/초기화·다른 ADB 버전 교체로 해결한 것으로 기록하지 않는다.
- 재발 방지: SDK 경로/PATH 부재, 로컬 서버 시작 실패, 기기 offline/부팅을 구분하고 `nodaemon server`의 원문 원인과 동일 바이너리 대조를 남긴다. 이번 원격 fetch도 같은 제한 밖에서 성공했다.
- 같은 실행 제한에서 `gh auth status`가 invalid로 나왔지만 제한 밖에서는 기존 keyring 연결이 유효했다. 이번 비교에서는 로그아웃/재인증 없이 해결됐으므로 제한된 네트워크 결과만으로 토큰 만료로 단정하지 않는다.
- 실제 애니메이션은 이미지 최초 로딩/스크롤이 끝난 안정 화면에서 비교한다. 불투명 카드·장식이 없는 여백의 0픽셀을 정지 증거로 쓰지 않는다. 인증 WebView DevTools 거절은 UI 입력/PNG 분석으로 대체하며 인증 접근을 우회하지 않는다.
- Windows `failed to activate captured window`는 재선택/재시도·표준Raise도 실패했으나 사용자 창 앞으로 열기 답변 후 같은 창의 정상 입력이 복구됐다. UI 원복 완료를 직접 확인했고 일반 원인 해결/네이티브 수정으로 단정하지 않는다. 상세 docs/verification/2026-11-01-theme-device-acceptance.md.

## 테마 실기기 검사 재로드 중 회복 자동 종료 안내
- 실제 Windows 재로드 후 회복 입력창과 자동 종료 성공 안내를 관찰했다. 공부/종료/회복 제출 버튼을 직접 누르거나 DB/API 직접 조작은 하지 않았다.
- 기존 main.tsx의 회복 차단 effect는 activeSession·blockingRecoveryRequests가 있으면 endTimer→end_study_session RPC를 호출한다. 테마 controller/CSS가 학습을 종료하는 변경은 없다.
- 첫 화면의 시작 준비/0초만으로 전 기기의 서버 세션이 없다고 단정하지 않는다. 재로드 전 진행 공부 없음 확인과 서버 상태 정착을 구분하고, 회복 자동 정책/세션 전후 확인을 별도 검증한다. 이 정책을 테마 시험을 위해 우회·변경하지 않는다.

## 장식 라이브 CSS 정지·대비·편집 포커스
- 증상: :is 안의 pseudo-element 및 낮은 selector 우선순위로 live 상태에서도 CSS가 paused. 효과가 스크림 위에 있으면 최악 밝기 대비가 보장되지 않는다.
- 해결: pseudo-element 선택자를 직접 나열하고 상태 규칙의 specificity를 맞춘다. 장면/효과/유성 위·앱 콘텐츠 뒤에 고정 #root::after scrim을 둔다.
- 키보드 편집 버튼 제거 시 focus가 body로 빠지는 문제는 entry 유지+aria-expanded/controls·선택 라디오 진입·취소/적용/Escape 복원으로 해결했다. 저장 실패 뒤 타 탭의 실제 저장값과 일치하면 persistent 안내를 복구한다.
- 재발 방지: 실제 Chrome의 animation timeline 진행/동결·최악 흑/백 scrim 대비·Enter/Arrow/취소 초점·기기 저장 실패→타 탭 회복을 RED→GREEN으로 검사한다. 최소화/물리 기기 수용과 가짜 visibility 검사 결과를 혼동하지 않는다. prd-study-themes.md.

## 오늘 하위 탭·설정 분류를 열지 않아 다크 대비 누락
- 증상: 기록 시간 숫자/목표 설명이1.13~1.61:1, 주간 밝은 카드/배지에 옅은 글자가 남음. 계획 시간 배지·집중 연결 상태·설정 알림에도 낮은 대비.
- 원인: 부모 카드만 테마를 받고 strong/p·weekly day/stats/marker/stage·배지는 styles.css의 고정 라이트 값 유지. 기존 전역 탭 순회는 today=focus·settings=account만 검사했다.
- 해결: appTheme.css에서 실제 전경과 소유 배경/테두리를 의미 토큰에 함께 연결한다. 주간 단계/오늘/완료 의미와 데이터 계산은 유지한다.
- 재발 방지: 각 전역 화면 외에 집중/계획 체크리스트/생활계획표/기록·설정5분류를 명시적으로 열고, 목표 유무·주간 모든 단계·달성 전후를375/1440/200%로 검사한다. 기록/계정/API 불변과 라이트 대비도 유지한다.
- 주의: divider에 border-style만 지정하면 기본 medium 폭의 나머지 면도 그려진다. 데스크톱 왼쪽1px/모바일 위쪽1px만 명시하고 실제 합산 폭을 검증한다. 상세 docs/verification/2026-10-29-dark-record-contrast.md.

## 다크 모드에서 중첩 모달·보조 문자가 흐림
- 증상: 공부 시작 선택창의 새 할 일 카드만 밝고 글자/설명이 안 보임. 현재 공부 상태·펼친 계정/피드 안내에도 낮은 대비.
- 원인: sessionTodoModal.css의 private --color-*와 actualStudy.css의 --actual-*가 라이트 고정 값이며 일부 compact/strong/span은 고정 색 selector가 공통 부모 색보다 강했다.
- 해결: appTheme.css에서 두 로컬 팔레트를 의미 토큰에 연결하고 실제 자식의 고정 색·specificity를 교정한다. 기능/저장/API는 바꾸지 않는다.
- 라이트는 기존actual 보조문자7:1 계약을 유지한다. actual 별칭은 다크에만 한정하며 6.46으로 낮아진 것을 허용하거나 assert를 완화하지 않는다.
- 재발 방지: 편집창만이 아니라 공부 시작 선택창의 빈/선택/시간/저장중/오류, 모든 탭의 details를 펼친 상태를 검사한다. 직접 문자 노드와 aria-hidden 장식은 구분하고 실제 alpha 배경 합성 후 대비를 측정한다.
- 검증:375/1440·200%·4.5:1·키보드·합성기록 불변·기존 라이트. 상세 docs/verification/2026-10-29-dark-contrast.md.

## SVG·일반 날짜 버튼에 남은 옛 디자인
- 증상: 계획표만 노란 바탕/두꺼운 선·입체 그림자, 이전/오늘/다음 글자가 뭉침.
- 원인: 공통 카드는 테마를 받지만 SVG fill/stroke와 class 없는 날짜 버튼은 옛 고정 색/900 굵기를 상속했다.
- 해결: appTheme.css에서 실제 SVG/날짜 버튼에 의미 토큰·일반 굵기·0자간·터치/확대 규칙 적용, 새벽4시 갱신 문구 명확화.
- 검증: 실제 main mounted의375/1440·200%·날짜 이동/복귀 회귀, 계정·공부 기록 불변.

## 준비된 번역이 영어 요약에 가려짐
- 원인: FeedArticleCard가 ready한국어 excerpt보다 summary.technology를 먼저 사용했고 번역 이유가 카드 하단에 묻혔다.
- 해결: 한국어 소개 우선 유지·영어 요약 명시/선택 펼침·제목 앞 상태. 무료 한도 소진은 별도 운영 상태이며 한도를 초기화하지 않는다.
- 검증:2 RED→GREEN·집중30/30·375/1440 실제 Chrome. 원문/저장/할 일 계약 유지.

## 숲 진행 막대와 접기 영역의 방향키
- 원인: 진행 span의 inline/높이 없음으로 유효 ARIA에도 채움이 보이지 않았고 disclosure 방향키가 아바타 처리까지 버블링했다.
- 해결: 채움 block/height100%, 접기 영역 입력은 avatar handler 제외. 기존 장면 이동과 성장/보상 계산 보존.
- 검증: mounted RED→GREEN, 관련34/34·200%/테마/키보드/선택·저장·오류/기록 불변.


## 공부 탭 이동·다크 모드 강제 라이트 잔류 — 2026-10-29

- 개인 화면의 왼쪽 TodayDomainTabs가 팀에서 사라져 space-between의 모드 전환이 좌측으로 이동했다. 전환을 공통 order -5 행으로 분리하고 개인 하위 탭은 별도 행에 둔다.
- 팀 숲은 personalControls를 팀 탭 위에 삽입해 탭이 약570px 밀렸다. 팀 탭 아래 공통 grid에 숲과 개인 제어를 배치해 두 화면의 좌표를 보존한다.
- index/styles의 강제 라이트와 옛 내부 색상이 다크 토큰과 충돌했다. 초기 head→전용 controller가 테마만 적용하고 숲/피드/회고·알림 내부와 카드 밖 세션 안내까지 검사한다. 영상/그림·숲 시간대는 반전하지 않는다.
- 라디오 원은20px여도 연결 라벨 전체가44px 클릭 영역이다. 터치 검사는 단일 연결 라벨을 측정하고 원 밖 클릭→실제 선택/테마 변경 및 방향키·초점을 함께 검증한다. 다른 버튼·입력 기준은 낮추지 않는다.
- 읽기 실패를 저장 가능으로 표시하지 않으며 쓰기 실패 시 현재 테마는 유지하되 이전 저장 값으로 돌아갈 수 있음을 안내한다. CSS 전환 중 색상은 최종 대비 판정과 분리해 애니메이션 완료/동작 줄이기에서 검사한다. 상세는 docs/verification/2026-10-29-dark-navigation.md.

## 설정 분류·요약 편집과 익명 로딩 표시 — 2026-10-29

- 기존 설정은 모든 편집 필드를 세로 나열했다. SettingsLayout의 분류 표시만 바꾸고 하위 컴포넌트는 유지해 초안/진행 중 쓰기를 분류 이동으로 해제하지 않는다.
- 태그는 익명 계정에서 조회하지 않아 loading이 해소되지 않는다. 새 요약은 registered=false를 먼저 구분해 ‘정식 계정 전용’을 표시하고 조회/편집을 실행하지 않는다. 실제 컴포넌트 RED→GREEN 회귀를 유지한다.
- 기존 Windows controller fixture는 CSS를 생략했다. 새 분류/표시 검사는 실제 bundled CSS를 켜서 검증하고, 기존 무스타일 controller 검사를 시각 수용 근거로 쓰지 않는다. 옛 위치 일시 원복 시도는 차단되어 적용하지 않았다.
- 새 내용 면은 settings-content다. 공통 면 검사는 해당 면을 검사하고, 알림 키보드는 summary Enter→편집 조작 Tab 순서를 검증한다. 상세 결과는 docs/verification/2026-10-29-settings-redesign.md.

## 공통 UI 외곽 검사만 통과하고 내부 구형 스타일 잔류 — 2026-10-29

- 회복 요약/이력의 노란 점선·두꺼운 배지/영문과 숲/화면 구성의 입체 효과가 남았다. 기존 전체 탭 검사는 외곽 면만 검증해 자식 스타일 누락을 잡지 못했다.
- appTheme.css의 자식 컴포넌트를 기존 토큰에 연결하고 중복 영문만 제거한다. 경고/출석 등 의미 있는 상태는 별도 팔레트를 유지하며 데이터/콜백/서버 정책은 바꾸지 않는다.
- 모바일 달력은7열/6px 간격 때문에 날짜가39px였다. 좁은 화면 간격0·날짜 최소44px로 가로 넘침 없이 수정한다.
- :is()는 가장 강한 분기의 specificity를 사용한다. calendar-day와 legend span을 묶으면 span의 weight가 상태 색을 덮으므로 분리하고, 회복 본문은 기존 workspace selector와 우선순위를 맞춘다.
- 실제 Chrome에서 자식 배지/안내/팀 모달/확대/상태별 계산 색상/기록 보존을 검사한다. 초기RED8·설치면RED1·상태색/본문RED를 근거로 남기며 최종 결과는 docs/verification/2026-10-29-full-ui-audit.md를 따른다.

## 로컬 상태 화면 CSS와 Windows 줄바꿈 — 2026-10-28

- 로그인 완료·실패 HTML과 연결 실패 화면이 기본 글꼴/큰 제목으로 분리돼 있었다. desktopStatus.css로 공통 색·한글 폰트·폭·간격을 제공하고 callback은 고정 CSS SHA256만 허용한다.
- core.autocrlf의 CRLF 원문을 해시하면 HTML 파싱의 LF 정규화와 달라 Chrome이 스타일을 거부한다. CSS를 읽을 때 LF로 정규화한 뒤 같은 문자열을 해시·삽입한다.
- CRLF 임시 checkout 회귀 RED→GREEN, 실제 Chrome375/1440·200%·키보드 검증. 외부 자산 요청/unsafe-inline/eval·인증값 반사는 금지한다. 연결 오류는 공부 종료/저장 완료가 아님을 유지한다.
- 웹 로그인은 reduced-motion 범위에서 빠져160ms transition이 남았다. 로그인/대시보드와 pseudo-element를 같은 접근성 규칙으로 처리하고 실제 CSS 테스트를 유지한다.

## 로그인 완료 브라우저 탭 자동 닫기 — 2026-10-27

- 0.1.4는 CSP default-src none의 정적 HTML만 반환해 인증 완료 뒤에도 탭이 남았다. 사용자 승인으로 성공 응답에만 고정 window.close 스크립트/SHA256 CSP를 추가한다.
- 스크립트가 만든 창 또는 허용된 이력의 탭만 닫을 수 있다. 실제 Chrome에서 닫히는 popup과 다중 이력 탭의 정책 거부를 분리 검증한다. 거부 시 안내를 유지하며 browser policy/다른 탭/보안 설정은 건드리지 않는다.
- 실패·취소 응답에는 script/CSP허용을 넣지 않고 기존 검증/학습 경계를 유지한다. docs/verification/2026-10-27-auth-tab-close.md.

## Windows loopback 콜백과 새 로그인 의도 경합 — 2026-10-27

- Chrome custom handler 미발견과 정상 Windows 조회 불일치는 환경 세부 원인 미확정이다. 사용자 승인으로 RFC8252 loopback을 추가하며 보안 프로그램/브라우저 보호를 끄거나 alias를 만들지 않는다.
- 늦은 이전 콜백이 verifiedUser 대기 뒤 새 intent를 발견하면 무조건 clearPending하던 경합을 실제 HTTP RED로 재현했다. pending/receiver 소유권이 같은 경우에만 정리하고 stale 콜백은 자신만 거부하도록 수정했다.
- 수신기 생성 예외 때 receiver가 null일 수 있어 optional cleanup으로 새 인증 재시도를 보존한다. 신규 회귀와 독립 재검토 통과. 실제 Chrome/설치 수용은 별도다.
- loopback은 127.0.0.1·임시 port·난수 path·5분·1회다. 기존8주소/다른13설정을 보존한 좁은패턴1개만 추가했으며 DB/기록 변경 없음. docs/verification/2026-10-27-desktop-loopback.md.

## OAuth302와 앱 복귀 성공을 구분 — 2026-10-27

- 허용URL 등록/서버 코드 발급·302만으로 실제 Location 또는 앱 수신을 확인한 것으로 쓰지 않는다. 사용자 제공 실제 callback 응답의 비밀 query를 제외한 Location과 native 고정 stage를 대조한다.
- 이번09:28UTC 응답은 정확한 Windows callback인데 native 수신0이었다. URL 누락/오등록·Site URL fallback은 이 시도와 맞지 않지만 CSP sandbox 존재만으로 Chrome 차단 이유를 확정하지 않는다. Console의 등록handler/사용자조작/정책 오류를 구분한다.
- Windows UI 도구가URL 판별 불가로 중단되면 우회하지 않는다. 사용자에게 해당 header/오류의 비민감 부분만 요청한다. HAR/전체URL/Cookie를 받거나 코드/토큰을 재사용하지 않는다. 이미 제공된 원문은 문서/Git/외부 조사에 복사하지 않는다.
- 네트워크 제한의 health READ_FAILED·무인증401는 실제 OAuth 실패의 원인이 아니다. 이번 공개health 비교는 callback CSP 차이를 증명하지 않아 근거에서 제외했다. 기존 학습·인증 설정은 변경하지 않았다.

## Chrome handler없음과 Windows 등록 조회 불일치 — 2026-10-27 조사중

- 실제Console의 scheme does not have a registered handler는 동일Chrome155소스에서 앱이름조회빈값분기다. Supabase의정확한Location과구분하고 Self-XSS/WebGPU/aria경고나CSP헤더만으로원인을추정하지않는다.
- HKCR URL Protocol/AssocQueryString(FRIENDLYAPPNAME,IS_PROTOCOL)/root·command fallback까지대조한다. host·32/64뷰·실제Chrome사용자/세션을구분하며HKCU명령한개만으로완료하지않는다. 이번조회는정상이었고Chrome실제판정과불일치했다.
- Microsoft의연결변경알림1회는등록값을바꾸지않았지만 실제재시도는실패했다. 캐시원인/해결확정으로쓰지않는다. 다음은미저장작업·공부/카메라없을때사용자가Chrome완전재시작만비교한다.
- 프로필/세션삭제·전체browser강제종료·HKLM/기본앱/보안정책수정은하지않는다. 현재원인세부/실제로그인은미해결이다.

## Electron 하위 프레임 보안 테스트가 공격 준비에서 멈춤 — 2026-10-27

- 증상: stronger-attacker fixture의 /frame 제목은 표시되지만 attackRequest가 undefined라 실제 senderFrame 차단 검사 전에5초 timeout. 빌드 없는 단독 실행에서도 재현했다.
- 원인/근거: 새 iframe의 contentDocument/contentWindow를 탐색 전 poll하면 preload를 막을 수 있는 Electron 이슈[#34727](https://github.com/electron/electron/issues/34727)와 일치한다. 새 Google 옵션은 이 fixture에서 호출하지 않는다.
- 조치: integration/windows-electron.mjs에서 정확한 /frame의 framenavigated를 기다린 뒤 해당 frame 안에서 준비를 확인한다. runtime/preload·생산 sandbox·실제 owning subframe IPC와 UNTRUSTED_DOCUMENT 단언은 유지한다.
- 검증: 기존 단독 RED→동일 Electron45 단독 GREEN/실제 하위 프레임 IPC 관측. 최종 전체16/16·실패/생략0/6분 숨김 유지와 독립 재검토C/I/M0 통과. 이 테스트 통과를 실제 Google 로그인 성공으로 해석하지 않는다.

## 2026-10-25 공부를 시작했는데 출석 실패가 된 경우 — 시작 기준으로 개정

- 원인: 기존 판정은 알림 시각에 공부 중이거나 알림 후 30분 안에 시작했을 때 출석이며, 그 외에는 완료 시간이 평일 2시간·주말 4시간에 도달해야 출석으로 승격했다. 일요일 오전에 약 2시간 공부 후 종료한 실제 기록은 이 정책 때문에 오후에 결석·회복으로 처리됐다.
- 새 요구: 공부일 내 유효 시작이면 즉시 출석, 목표 달성은 별도다. 당일 시작 기회를 막지 않도록 결석을 다음 04:00 이후 판정한다. [PRD](prd-attendance-start.md).
- 전환: 현재 공부일의 오판정만 정정하고 미제출 출석 회복을 시스템 해제로 남긴다. 사용자가 작성한 것처럼 제출하거나 보충 할 일을 만들지 않는다. 과거·카메라 기록을 일괄 해제하지 않는다.
- Chrome전체1370/1370·Edge23/23·모바일/docs/build·DUNE 통과 후 선행RPC→새Cron/Slack→1413초/전체검증→정책 순으로 서버 반영했다. 실제 계정의 출석 present·누적 시간/목표 불변·회복pending0, 과거/학습/회복12범위 해시 일치를 확인했다. 이미 제출한 회복은 보존한다. 웹 배포는 [실행 기록](../docs/verification/2026-10-25-attendance-start.md)을 따른다. 아래 기존 정책 조사 기록은 변경 전 원인 증거다.

## 피드 수집·화면·번역·요약의 실패를 구분 — 2026-10-25

- 로컬 서버 미실행/미로그인은 피드 화면 접근 실패이며 서버 정기 수집 중단의 증거가 아니다. 운영 검색 topic의 enabled/ready·마지막 성공·실패 횟수와 기사 최초 발견 시각을 별도로 확인한다. 이번 읽기 전용 조사에서는 수집 활성·최근 정기 검색 성공·실패0과 당일 저장된 기사가 확인됐다.
- `tech_feed_runs.error_code=summary_failed` 또는 기사 summary pending/failed는 요약 단계 상태다. `collection_failed`와 함께 해석하고 모든 수집이 실패했다고 보고하지 않는다. 번역 provider의 `quota_exhausted`도 원문 수집 중단과 분리한다. 상세 계정 정보·관심 입력·인증값은 기록하지 않는다.
- 새 글0건과 미실행/오류도 구분한다. 검색 재실행 성공이 새로운 URL의 최초 발견을 보장하지 않으며, 중복을 다시 발견한 시각으로 기존 발견일을 바꾸지 않는다. 이번 확인은 저장 이력/상태 조회와 기존 PRD/worker 경계 대조이며 추가 검색·AI/번역 호출·설정 변경은 하지 않았다.

## 알림 전에 공부를 마쳤는데 출석 회복이 요구됨 — 2026-10-25

- 현재 출석은 공부일에 한 번 시작했다는 사실만으로 인정하지 않는다. 같은 공부일에서 알림 시각에 걸쳐 있는 세션, `[알림, 30분 마감)`에 시작한 세션, 완료 누적 목표(평일2시간/주말4시간) 중 하나가 필요하다. 예를 들어 주말14시 알림 전에2시간을 완료하고 세션을 종료한 경우 마감까지 다른 조건이 없으면 missed/출석 회복 대상이다. 이 예시는 정책 설명이며 실사용 계정의 상세 기록을 공개하지 않는다.
- 미달 목표만으로 기존 present를 missed로 내리지 않는다. 최신 `mark_missed_attendance`는 pending에만 작동하며 세션 자격과 완료 합계를 먼저 검사한다. 04시 공부일 귀속과 다른 날짜/사유의 pending 회복도 분리한다. 알림 전 종료와 알림 시각에 진행 중인 경우를 같은 것으로 해석하지 않는다.
- 확인: 본인 계정의 필요한 날짜/필드만 읽기 전용 조회하고 운영 `get_due_reminders`, `mark_missed_attendance`, `promote_attendance_by_daily_study_total`, `study_attendance_goal_seconds` 정의를 대조했다. 별도 백엔드 검토도 같은 조건을 확인했다. 개인 식별자·세션 상세·회복 사유·토큰은 이 기록에 저장하지 않았다.
- 근거: `prd-supabase-cron.md`, `prd-slack-recovery-routines.md`, `prd-study-day.md`, SQL `20260722133736`의 결석 판정과 `20261005131830`의 공부일/시작/완료 합계·승격, `attendance-cron`의 결석 후 회복 생성 순서. 학습 기록 누락과 현재 정책이 사용자의 기대와 다른 경우를 구분한다.
- 이번 조사는 출석/회복 행·설정·서버 함수를 변경하거나 회복을 대리 제출하지 않았다. 알림과 관계없이 시작하면 출석으로 인정하도록 바꾸는 것은 별도의 제품 정책 결정이며 소급 정정 범위도 함께 정해야 한다.

## 로컬 기술 피드가 표시되지 않음 — 2026-10-25

- 실제 연결 탭은 `http://localhost:5173/`의 로그인 화면이었다. `main.tsx`는 세션이 없으면 로그인 화면을 반환하고, 로그인 후 `#feed`에서만 `TechFeedSection`을 마운트한다. 운영 사이트와 로컬 origin의 로그인 상태는 별개다. 인증 저장소·토큰을 열람하거나 복사하지 않았다.
- 콘솔의 Vite WebSocket 실패를 확인한 뒤 로컬 서버를 별도로 조사했다. 샌드박스 소켓 거부는 서버 장애 증거와 구분했다. 허용된 직접 IPv4 HTTP 진단에서는 `ECONNREFUSED`, netstat에는5173 listener가 없었다. 현재 브라우저에 남은 이전 화면과 서버 응답을 혼동하지 않는다. 서버가 종료된 경위까지 확정한 것은 아니다.
- `apps/web/.env.local`과 셸의 필수 VITE 설정도 없었다. 기존 Supabase 프로젝트의 URL·활성 publishable key를 MCP로 조회하여 gitignored 로컬 파일에만 복원했다. 공개 Auth settings HTTP200·Google/email 사용 가능을 검증했다. 서버 비밀키·로그인 세션·DB/Auth 설정은 변경하지 않았다.
- 기존 Vite를 명시한 앱 checkout/port에서 Node로 실행하고 `Start-Process -WindowStyle Hidden`과 파일 로그를 사용했다. 공용 환경 watcher·시작프로그램·자동 동기화는 실행하지 않았다. 런타임 정보/로그는 git에서 제외한 `output/dev-server/current.json`에 있다.
- 복원 후 앱 HTTP200, 실제 Vite 진입점, `/src/TechFeedSection.tsx` HTTP200·JavaScript를 확인하고 로그인 화면의 탭을1회 새로고침했다. 현재 화면은 정상 로그인 대기이며 사용자에게 로컬 로그인을 요청했다. **로그인 후 실제 피드 데이터/요약 표시 성공은 아직 확인하지 않았다.** 코드·패키지·운영 웹 변경 없이 로컬 실행을 복구한 작업이다.
- 후속 실제 확인: 사용자가 로그인 완료를 알린 뒤 기존 탭이 **운영 origin**으로 이동한 것을 확인했다. 자동 회복 안내는 닫기만 하고 `기술 피드` 메뉴로 이동했다. `https://study-room-attendance.vercel.app/#feed`에서 전체133건·오늘12건과 기사 목록·언어 필터·저장/할 일 추가 버튼을 실제로 확인했고 콘솔 error/warn은0건이었다. **운영 피드 표시 수용이며 로컬 로그인 유지나 새 AI 생성 성공의 증거는 아니다.** Google 로그인 후 운영으로 이동한 원인 설정은 변경/확정하지 않았다.
- 화면 증거는 개인 계정의 실제 화면이므로 Git 제외 `output/tech-feed-live-20261025.jpg`에만 저장했다. 인증 URL/토큰·개인 일정은 기록하지 않았다. 새 요약 생성·기사 저장·할 일 추가·회복 제출 버튼을 누르지 않았고 현재 탭을 피드 화면에 남겼다.

## 시간 저장 응답 누락으로 편집창이 계속 잠김 — 2026-10-25

- 원인: `saveSessionTodoTime`의 직접 UPDATE에 시간 제한/AbortSignal이 없어 응답이 오지 않으면 `finally`에 도달하지 못했다. 저장 ref와 todoBusy가 계속 유지되어 취소·닫기·시작이 잠겼다. 전역 Supabase 요청 제한도 설정되어 있지 않았다.
- 해결: 기존 `runBoundedRequest`로 쓰기·소유자 scoped 확인 조회에 각각 15초를 적용한다. SDK builder의 `.abortSignal(signal)`은 `.single()` 앞에 둔다. 시간 초 표현은 분으로 정규화해 비교한다.
- 응답 누락을 실패 확정으로 해석해 자동 UPDATE를 재시도하지 않는다. 서버 일치→성공, 다른 값→초안 유지/명시적 다시 저장, 읽기 실패→초안 유지/읽기 전용 다시 확인. 확인 중 취소·닫기는 controller와 요청 identity를 해제하며 같은 문서에서 재진입해도 불명확 초안을 보존한다. 취소가 이미 반영된 서버값을 되돌리지는 않는다.
- 무응답 쓰기 RED와 확인 중 취소 잠금 RED를 각각 재현했다. 가상 시계·실제 Chrome 집중14/14, 강화 닫기1/1·빌드·읽기 전용 독립 검토 통과. 전체 검사/배포는 [통합 기록](../docs/verification/2026-10-25-main-integration.md), 세부 계약은 [복구 검증](../docs/session-todo-time-edit/timeout-recovery-20261025.md).

## 세션 할 일 시간 재편집 진입점 누락

- 원인: 선택 목록에는 체크/삭제만 있고 기존 일반 편집은 반복 그룹까지 변경할 수 있어 시간 전용 동작에 재사용하면 안 된다.
- 해결: 별도 인라인 시작/종료와 시간2필드 소유자 scoped update. 실패/취소/계정 전환은 저장값과 학습 기록을 유지하며 저장 중 시작/닫기/중복 요청을 막는다.
- 편집 중 삭제는 stale todoId로 시작을 잠글 수 있어 편집 종료까지 삭제를 막는다. 저장 후 포커스는 busy 해제 후 effect에서 복원한다. 각 RED 재현 후 mounted8/8·독립 재검토 통과.
- 전체 게이트 중 기존 피드 정렬 테스트의 고정 발행일이 최근30일 밖으로 나가는19!=20을 분리 재현했다. 운영 SQL이 아닌 해당 fixture 날짜만 now() 기준으로 바꾸고23/23 확인.
- Android16 실제 WebView 격리 UI 수용과 운영 서버 저장 수용은 구분한다. 근거 docs/session-todo-time-edit/verification-20261024.md.


## 최신 빈 회고 뒤에도 오래된 다음 행동이 계속 표시됨

- 실제 PC/Android에서 장고245페이지 표시, 최신13번째 회고는next_action=null. 조회가null을건너뛰어 옛값을부활시키고 follow-up저장도빈값상태갱신을생략했다.
- 최신회고1건은null포함선택하고 새/동일/더최근회고저장을즉시반영한다. 기존회고/학습행 삭제·값수정·DB/API/native변경없음.
- 단위RED1·mounted화면/저장RED3→집중5/5·Chrome전체1348/1348·verify/Dune/독립검토차단결함없음. 기존nonnull조회고정문자열검사는실제조회경계/화면동작검사로대체.3312ad0 운영READY/HTTP200·실제PC/Android안내제거/회복잠금/기존4종digest동일확인.
- Android부팅직후응답지연1회뒤프로세스종료는exit-info에서WebView패키지업데이트에의한종료로확인했다. 부팅후COLD복원정상과구분하고 이증거로응답지연최초원인까지단정하지않는다. docs/cross-device-study/mobile-lifecycle-20261019.md.


## 배포 전부터 열린 탭의 설정 진입 시 빈 화면

- 증상: 10/18 PC 설정 진입 후 본문 비움, `Failed to fetch dynamically imported module: AdaptiveReminderCard-Cdyk3cG1.js`.
- 확인: 옛 chunk 경로가 HTTP200이지만 JavaScript가 아닌 HTML(924바이트)을 반환했다. HTTP200만으로 자산 정상 판정 금지.
- 복구: 활성 공부0/카메라 꺼짐/입력 없음 확인 후 사용자에게 알리고1회 새로고침. 기존 로그인·학습 화면 복원 후 사용자가 새 공부 시작. 진행 중 공부 강제 새로고침 없음.
- 재발 방지: RecoverableSection으로 lazy 영역만 격리하고 DashboardApp/카메라 유지. 자동 reload 없음·공부/휴식/조회/기존 Dashboard 저장 중 차단, 유휴 명시 reload만 허용·입력 손실 안내. 필수 종료/회고는 eager import로 rejected lazy에 갇히는 종료 불가를 방지한다.
- 검증: blank RED3·필수종료 RED1·목표저장 guard RED1→집중10/10·Chrome1343/1343·verify/독립검토PASS.225fd82 운영READY/200, Android16 실제HTML200 실패→명시복구·COLD로그인/학습유지·추가카메라없음. docs/safe-section-recovery-20261019.md. 과거 수동 복구 docs/cross-device-study/live-acceptance-20261018.md.


## 다른 기기 접속 시 로컬 카메라 꺼짐으로 중복 경고 — 상태 동기화 구현

- 10/18 실제PC 카메라 시작 후 camera_required_warning 추가 확인. main은 공통activeSession+로컬cameraOff로 경고·Edge는 사용자/세션만 확인한다. 담당기기/heartbeat가 없어 기기 간 감시 상태를 구분하지 못한다.
- 최근6시간5분absence_warning은 미발견·발신기기식별불가. 로컬 inactivity/제외시간의 기기 간 경합은 추가검증 대상이지 실제 기록손실 확정이 아니다.
- 10/18 영상 제외 승인 후 단일 담당·generation·shared snapshot·관찰 실행 차단을 구현했다. Edge 원자적 경고 허가와 legacy suppression, 직접 warning INSERT 차단, 기존 lifecycle의 서버 제외값 정규화를 함께 적용한다. 운영/실기기 최종 상태는 docs/cross-device-study/acceptance.md.
- 주의: snapshot 테스트가 담당권을 자동 생성하면 실제 camera:null 재개 누락을 숨긴다. 늦은 claim은 시도별 자원만 정리하고, 응답 시각/세대 역전·600초/lease 경계·원격 휴식 후 복구를 회귀 검사한다. 기존 영상비전송·학습/출석/회복 정책 보존.


기존 상세 항목은 [2026-10 보관본](archive/trouble-shooting-202610.md)에 보존했다. 기존 6천 줄 초과 문서를 공통 지침에 맞춰 요약했다.

## 자동 팀 연결의 시작/가입 경합과 재개 시점

- 증상: 동시 시작/가입 기여 누락 가능, BEFORE 재개 구간 hook은 이전 paused 행을 읽음.
- 원인: 미커밋 세션/멤버십 상호 비가시성·BEFORE UPDATE 조회, 팀 잠금 후 새 세션 발견의 역순.
- 해결: 새 세션 INSERT와 가입에 같은 사용자 advisory 직렬화(UPDATE에는 금지). AFTER 재개 연결, 초기 신호 지연. 사전 잠근 ID 외 세션 발견은 예외→RETRY로 mutation 전체 rollback.
- 방지: migration20261015035420·자동 SQL13개/독립 검토. 실제 PostgreSQL 다중 연결 수용은 미검증.

## mounted RPC wrapper의 abortSignal 보존

- 증상: 팀 테스트 fake를 Promise로 감싼 뒤 개인 시작/제어 실패.
- 원인/해결: builder의 abortSignal 소실. confirm만 then/abortSignal 보존 wrapper, 다른 RPC는 원래 값 반환.
- 방지: 카메라 준비→확인→자동 팀 반영→휴식/재개 Chrome 회귀. 제품 개인 로직을 우회하지 않음.

## 공부 종료와 팀 탈퇴 혼동

- 개인 onEnd는 회고/종료, 종료 trigger는 연결만 닫고 멤버십 유지. 시간 만료는 알림만.
- 탈퇴는 별도 AccessibleDialog에서 확인. 팀장은 위임 또는 해산 선택. 카드에 팀장 표시.
- select는 별도 htmlFor/id label로 option 문구가 접근성 이름에 섞이지 않게 한다.

## 팀 연결 checkpoint의 소수 초

- 기존 close_segment는 구간별 초를 floor해 split마다 1초 미만 배분 손실 가능.
- 개인 duration/출석은 불변. 확정 segment만 보수 합산하며 시간을 만들어 보상하지 않음.
- 보관본의 fractional 회귀: 개인1800초·segment1799초·수동 팀599초.

## Supabase migration 응답 불명

- 요청 상태 만료 등 응답만으로 적용 여부 추측 금지. list_migrations와 실제 schema/함수로 확인 후 재시도.
- local/remote 자동 version 차이를 기록하고 파일명 변경·history repair·전체 db push는 하지 않음.

## 팀 밖의 기존 오류

- 카메라·집중 모드·업데이트·회복·피드·인증 등 과거 근거는 보관본에서 해당 기능명으로 검색한다.
- 수정 전 현재 공식 PRD/architecture-map과 실제 코드·배포를 먼저 대조한다.

## Windows 인증 취소·지연 응답 복구

- 실패한 SDK local logout 뒤 새 OTP 실패나 OAuth timeout이 이전 자격/PKCE verifier를 되살릴 수 있었다. 실패 SDK가 아직 실행 중인데 busy를 풀거나 signed-out barrier를 지우는 경합이었다.
- `desktopAuth.mjs`는 취소된 동작을 SDK settle까지 격리하고 encrypted logout tombstone을 유지한다. 새 검증 로그인만 해제하며 늦은 ticket/accountABA는 무효화한다. Task1 회귀42/42·독립 재검토.
- 초기 getUser의 identity announcement는 runtime auth 세대를 한 번 바꿀 수 있다. 단일 flight+최대2회 post-event 검증으로 첫 authStatus/OTP를 유지하되 stale user proof는 금지한다. heartbeat마다 getUser polling하지 않는다.

## Windows 종료 상태 캐시·재확인

- 최근 idle 캐시 직후 새 저장이 시작되면 캐시만으로 프로세스를 끝낼 위험이 있었다. 매번 현재 문서·native user·requestID 일치5초 probe를 받고 최신 pending은 안전 상태를 낮출 수만 있게 했다.
- 정상 renderer의 probe timeout 뒤 Retry가 failed 분기에서만 동작해 무반응이었다. dialog guard 해제 후 새 probe를 예약하고 문서 재로드 없이 재검사한다. 이전 ID는 종료 증거가 아니다.
- `desktopRuntime.test.mjs` RED→GREEN·runtime28/28/desktop75/75·독립 재검토 통과. 실제 Windows/웹 완료 흐름 수용은 별도로 기록한다.

## Windows renderer 인증 저장·부팅 오류

- 네이티브 암호화와 별개로 티켓 교환한 웹 SDK가 refresh credential을 localStorage에 저장할 수 있었다. SDK 생성 전에 desktop만 메모리 전용 옵션을 선택하고 정확한 legacy auth key 하나를 정리한다. 일반 웹/Android·다른 학습/설정 키는 보존한다.
- 정리 실패를 모듈 초기화에서 throw하면 React 오류 UI도 mount되지 않았다. 빈 메모리 client만 구성하고 gate의 정리 latch로 native/SDK 인증을 막으며 오류/명시 재시도·unknown/pending probe를 제공한다. 성공한 재시도만 해제한다.
- 실제 main+설치 SDK 번들 RED→GREEN·최종 집중41/41·독립 재검토 I1/N1 해결. 실제 계정/Windows 암호화 수용과는 구분한다.

## Windows 종료와 설정 저장·카메라 준비

- 시간대 등 저장이 기존 busy flag 밖에서 실행되어 종료 probe가 idle을 반환할 수 있었다. desktop 전용 동기 pending counter를 시간대/태그/알림 저장의 첫 await 전과 finally에 연결해 겹침/실패도 보존한다. 기존 서버 경로/Android snapshot은 불변이다.
- 카메라 동의 취소 뒤 기존 tracker의 preparing latch가 남는 경우, 완료된 취소·세션/카메라/실제 commit 없음일 때만 기존 observe로 정리한다. unresolved write/storage는 unknown으로 남기며 camera-only 종료는 기존 stop→신선한 idle 증거를 요구한다.
- mounted 실제 Chrome의 같은 turn 저장/겹침/실패/카메라 취소 회귀와 독립 검토 통과. 실제 Windows 숨김/카메라 수용은 별도다.

## Windows 실제 카메라 권한 출처 직렬화

- 실제 Electron45 request는 securityOrigin을 끝 `/`가 있는 URL로 전달했다. raw origin 문자열 비교가 명시 동의 후에도 같은 출처의 video-only 요청을 거부했다.
- runtime에서 root-only URL 형태를 검증한 뒤 URL.origin으로 비교한다. optional securityOrigin 부재는 API대로 유지하되 제공된 null/빈 값/외부·잘못된 origin은 거부한다. 필수 현재 문서/소유 창/최상위/requestingUrl/영상/명시 동의 조건은 보존한다.
- 실제 입력형 RED3→GREEN3/3, desktop86/86, 독립 검토와 실제 Electron 권한·6분 모의 영상 포함4/4 통과. Task1 정책·제품 CSS는 수정하지 않았다.

## Windows 카메라 시작의 중복 안내

- 오늘/풍경 공부 시작이 웹 안내에서 다시 버튼을 누른 뒤 Windows 동의를 요청했다. 명시적인 Windows 시작은 기존 `cameraConsent`로 바로 연결하며, 실패한 경우에만 웹 재시도를 표시한다. 브라우저·Android 시작 및 자동 재개의 권한 흐름은 유지한다.
- 준비 중 중복 시작을 막고 화면 이탈·새 원격 세션·재시도 닫기 이후 늦은 권한 응답은 폐기한다. 동의 취소는 장치 설정 문제와, 카메라 미연결은 시작 실패와 구분해 안내한다.
- `apps/web/test/desktopMounted.test.mjs`의 브리지와 가상 카메라 검증은 실제 Windows 권한 대화상자·물리 카메라 검증과 구분한다.

## 가상 JS clock과 CSS 전환 색상 검사

- page.clock.runFor(200) 후에도 compositor 색상 전환 시간이0/16ms여서 enabled 버튼을 disabled 회색으로 읽는 기존 검사 실패를 재현했다. 전환 endpoint는 정상 녹색이었다.
- 해당 최종 색상/대비 검사에만 reduced-motion 조건을 주고 기존 구분·AA assertion을 유지했다. 제품 CSS/다른 테스트 clock·학습 로직은 변경하지 않았다. 집중2/2·최종 Chrome1396/1396 통과.

## Windows 암호화 불가 후 이전 계정 복원

- SDK 초기화는 읽을 수 없는 session을 null로 보지만 이전 ciphertext를 삭제하지 않는다. fallback 메모리 계정 B가 성공한 뒤 secure 재실행하면 옛 A가 복원되는 실제 SDK 합성 회귀를 재현했다.
- auth 초기화와 새 insecure 전환 후 명시 인증 전에 SDK local sign-out으로 SDK credential만 정리한다. null identity를 먼저 알리고 실패 시 진행을 막으며 정상 secure session/native pending·logout barrier는 보존한다.
- 실제 SDK+합성 HTTP/AES 회귀8/8·desktop94/94. 실제 Windows DPAPI 실패를 강제하거나 기존 계정/학습을 초기화하지 않는다. 해당 native 세션 local logout과 global/다른 기기 logout을 구분한다.

## Windows 자동 로그인 갱신의 중복 rejection

- pinned SDK는 refresh 저장의 일반 Error를 내부 deferred에서도 reject해 primary catch와 별도 미처리 rejection을 만들었다. 실제 자동 tick 합성 검사로 재현했다.
- SDK 전용 storage만 공개 AuthRetryableFetchError로 실패를 전달하고 native storageFailed가 identity 무효화·refresh 정지·단일 local cleanup을 소유한다. 성공을 위장하거나 전역 rejection handler/SDK 내부 patch를 넣지 않는다. 명시적 메모리 로그인 성공 후 refresh를 재개한다.
- 공개 SDK 자동 refresh 검사와 실제 Electron 동일 PID/문서·복구 안내가 통과했다. test fixture는 미처리 rejection이면 exit91이므로 무시하는 검사가 아니다. 실제 서비스/Windows 암호화를 고장내지 않았다.
- R1 원인/해결: verifyCode 저장 실패의 storageFailed 정리와 stale 보상 정리가 중복되고 timeout 뒤 늦은 logout이 새 로그인을 해제했다. active auth별 raw settle 후 단일 cleanup promise를 소유하고, rawlogout Set이 실제 종료 전 새SDKmutation을 차단한다. 실패는 failclosed, 먼저 끝난 logout 뒤 늦은 인증의 최종보상 정리는 보존한다. 10/26 actualSDK RED2!==1→집중7/7·전체116/116·독립검토ADDRESSED, r1-approved-review.md. timeout은SDK종료가아니다.

## Windows 팀·피드 저장 중 종료와 Tray 복구

- child-local pending만 사용한 팀/피드 저장은 Dashboard probe에서 idle로 보였다. 문서/window pending owner를 첫 await 전에 획득해 탭/계정 부모 unmount 뒤에도 finally까지 보존하며 로그아웃 probe에도 합친다.
- Tray 생성 실패는 창만 남겨 설명/종료가 없었다. 복구 경고·재시도·기존 requestQuit fallback을 추가했고 X는 계속 안전하게 창을 유지한다. fresh tray에 로컬 카메라 상태를 표시한다.
- 실제 mounted 같은-turn/겹침/실패/unmount와 Electron 실패 Tray·같은 문서·안전 종료/취소를 검증했다. bounds/첫 안내는 별도 shell 설정이며 기존 학습/Android 정책과 무관하다.

## Chrome handler 조회 정상 대조와 재시작 관측

- 증상: 실제 Chrome은 handler없음이지만 Windows RegOpenKeyEx/RegQueryValueEx·AssocQueryString은 두 앱 모두 성공한다. 원인은 아직 미확정이다.
- 권한 대조: 두 key root/open-command owner/DACL/상속/무결성 라벨 동일. Chrome/진단 모두 medium/x64·가상화/AppContainer0으로 권한 차이의 근거가 없었다. 설정을 낮추지 않는다.
- 초기 재시작 보고 때 root PID26400이 유지됐지만 이후 직접 restart로 PID43188/10:19:30UTC 교체를 확인했다. 새 로그인10:21:06에도 callback0/로딩 지속이라 재시작 해결 가설은 효과 없었다. 재시작/재설치를 반복하거나 캐시 원인을 단정하지 않는다. Chrome 실제 registry 조회의 제한된 공식 도구 추적은 별도 승인 후 수행한다.
- Opus의 통합검사 등록 덮어쓰기 주장은 fixture가 main을 import만 하고 require.main guard로 bootstrap을 실행하지 않아 반증됐다. 일반 dev start와 테스트를 혼동해 불필요한 패치를 만들지 않는다.
- 관리자 도구의 Sky 입력이 반영되지 않을 때 helper 권한/직접UIAutomation/보안 변경으로 우회하지 않는다. 승인된 Process Monitor는 NoConnect/PagingFile·실제 capture disabled를 확인하고 사용자 직접 필터를 설정한 뒤에만 수집한다.
- 제한 Procmon에서는 실제 Chrome RegOpenKey12개가 모두 NAME NOT FOU...였다. 정확 요청 경로는 Event탭으로 확인하고 화면상 철자 추정이나 잘린 Result만으로 alias/권한 변경을 만들지 않는다. 같은시각 flow referrer/s256/발급 집계는 최종302 Location의 직접 관측과 구분한다.
- 근거/후속: docs/verification/2026-10-27-opus-handler-review.md 및2026-10-27-procmon-handler.md. 실제 Chrome→설치앱 로그인 수용과 학습 기록 보존을 유지한다.

## Windows 이메일 코드 요청이 일반 오류로만 표시됨

- 증상: '코드 받기' 실패가 AUTH_FAILED→일반 안내로만 보였다. 최근 운영 auth 집계에 이메일 한도429가 있지만 특정 사용자 요청의 원인으로 단정하지 않는다.
- 원인/수정: desktopAuth가 SDK 오류를 모두 숨겨 분류도 잃었다. 고정 이메일 한도/요청 제한/통신 실패 코드만 허용하고 runtime/Web의 기존 재요청 대기와 연결했다. raw 공급자 오류/개인정보는 여전히 숨긴다.
- 검증: native sendCode/IPC/web 대기 안내 RED→GREEN, unknown 오류 은닉·기존 auth119/119 유지. Google 계정 선택 화면 정지는 별도 미해결이며 Chrome 지원/인증 저장을 초기화하지 않는다.

## HIG 회고 외곽만 통일되고 내부에 옛 디자인이 남음

- 원인: appTheme.css가 실제 .reflection-inbox 외곽만 덮어써서 내부 item/stamp/button의 styles.css 점선·우표·입체 그림자가 남았다. 일부 .reflection-inbox-card 선택자는 실제 컴포넌트 이름과도 달랐다.
- 해결: 실제 컴포넌트 자식에 공통 구분선/색/보조 버튼/초점을 연결하고 중복 영문·장식을 줄였다. 인접 리포트 입력/비활성/빈 상태도 같은 토큰을 사용한다. 서버·회고 저장 콜백은 불변이다.
- 예방: 실제 React/CSS 순서의 Chrome 검사에서 기본/hover 그림자, 구분선,375/1440·글자200%·대비4.5·44px·키보드를 확인한다. 패널 외곽 검사만으로 전체 통일을 주장하지 않는다. docs/verification/2026-10-28-ui-unification.md.

## HIG 전환 시 메뉴 높이·초기 배경·색상 계약 불일치

- 원인: 가로 메뉴 링크의 height100%가 세로 레일에서 전체 높이로 늘었고, 옛 첫 paint/다크 fallback·native 팔레트가 새 의미 토큰과 달랐다.
- 수정/예방: 링크 height:auto·조작/뷰포트 검사, index/base/dark와 mobilePalette를 공통 토큰에 일치. 기존 cream 값 단정 검사는 렌더된 의미 토큰/네이티브 공통 팔레트 계약으로 바꿨다. 실제375/1440/다크 검사를 함께 수행한다.

## Electron 검사 일부가 실행 파일 override를 무시함

- 증상/원인: 실제 integration14개는 통과했지만 final-fixes2개는 Process failed to launch. 이 파일만 존재하지 않는 로컬 node_modules 바이너리를 고정하여 공식 STUDY_ROOM_ELECTRON_EXECUTABLE을 무시했다.
- 수정: 다른 integration/runner와 같은 환경 변수 우선 경로를 사용한다. 테스트 설정만 고쳤으며 제품 Electron/권한/SDK/사용자 프로필은 변경하지 않는다. 재실행 결과는 HIG 검증 문서에 기록한다.

## Google 계정 선택의 로딩과 Windows 복귀를 구분

- 실제0.1.1에서도 Google busy/progress가 유지되고 앱은 로그인 대기 만료였다. URI handler 등록/공개 도메인 응답은 정상이어도 실제 콜백 전달 성공을 뜻하지 않는다.
- 같은 시각 Google login302가 있어도 callback referer 분류가 web이면 같은 native 요청 완료라고 단정하지 않는다. 계정/토큰/전체 OAuth URL 대신 고정 경로·시간·상태만 대조한다.
- Google 탭 새로고침으로 busy가 풀렸지만 인증 성공이 아니다. 원인 미확정 상태에서 쿠키/확장/보안 설정을 초기화하거나 재설치 반복으로 해결을 주장하지 않는다. HTTPS 명시적 복귀 비교는 계약 변경 승인 후 수행한다.
- 근거/다음: docs/verification/2026-10-27-google-return.md. 기존 기록/네이티브 PKCE/암호화 저장 보존.
- 추가 근거: auth.flow_state의 민감 값 없이 집계한 native flow2건은 정확 복귀 주소/s256/코드 발급 완료였다. callback302 뒤 token 요청 없음·실제 pending 유지로 인증 이후/교환 이전까지 좁혔다. Chrome 전달과 앱 수신 거부를 혼동하지 않는다. ProcessStartTrace 권한 거부는 성공 증거가 아니다.
- 사용자가 정상 Study Notes를 비교한 첨부를 잘못된 요청 혼동으로 해석한 것은 오류였다. 프로젝트 주소 차이는 정상 비교이며 이 해석은 철회한다. 최신 앱 provider 단계/서버 발급/OS 대조를 같은 시각에 묶어 확인하고 전체 URL/state/코드/계정은 기록하지 않는다.
- 사용자 요청의 Claude Code Opus5.5 읽기 전용 검토는 정상 네트워크에서 성공했다. sandbox ENOTFOUND를 모델 미지원으로 단정하거나 권한 우회로 해결하지 않는다. 설치 앱 새 요청 시각/provider 단계/브라우저 callback host를 묶어 수용한다.
- 새0.1.2 실제 Google 발급 후 callback0, OS ShellExecute 수신 통과/Chrome 직접 링크 수신0으로 구간을 분리했다. prompt 차이·하이픈·저장된 브라우저 차단을 증거 없이 원인으로 쓰지 않는다. 승인한 Default/공통 protocol_handler 두 항목 없음도 Chrome live 거부 부재의 증명이 아니다.

## 오리지널 영상의 출처·원화 해상도·seek 경계 — 2026-11-04
- 생성 요청의4K와 실제 원화1672×941는 다르다. 실제 파일을 probe하고1080p 출력은 약간 확대된 영상 캔버스임을 명시한다. 자체 제작 영상에 기존 공통 Wikimedia/CC 링크를 붙이지 않는다.
- HyperFrames 하위 template는 root의 data-composition-id/width/height와 등록 timeline id가 일치해야 한다. 누락하면 lint에서 거부되므로 초기 검사 후 수정하고 actual-frame check/render를 다시 실행한다.
- 움직임은 이전 프레임/타이머가 아닌 seek 시간의 순수 함수로 렌더링한다. 반복 끝과 시작의 상태·디코딩 픽셀을 모두 검사하고, 카드/시간 속성만 보고 실제 영상이라고 판단하지 않는다. [근거](../docs/verification/2026-11-04-anime-sea-video.md).

## 풍경 세션 연장 요청의 계정 경계와 키보드 초점

- 증상/원인: 공유 boolean 잠금은 A 연장 대기 중 유효한 B로 전환해도 남았고 이전 finally가 새 busy를 풀 수 있었다. owner/session 없는 전역 정리는 응답 무시만으로 해결되지 않는다.
- 해결: owner/session별 request token/AbortController, context cleanup과 current-token-only finally. 응답 전체 row 대신 lease 필드만 병합해 최신 휴식/종료를 보존한다. 서버60분/최대2시간·학습/카메라 정책은 불변이다.
- 검증: 활성 B가 A 응답 전 연장 가능·A 완료 뒤 B 잠금 유지·B 성공, 지연 응답/원격 휴식·카메라 보존을 합성 실제 Chrome으로 확인한다. 신규14/14·독립 재검토C/I/M0, 근거 docs/verification/2026-11-04-scenic-session-extension.md.
- UI 원인/예방: 전역 dashboard focus 규칙이 scenic outline을 덮어 대비2.27이었다. scoped specificity로 보정하고 실제 Tab 이동/대비3 이상을 검사한다. 새 마지막 연장 버튼이 추가됐으므로 End→Tab은 연장→메뉴 순서로 검증한다.
- fixture 주의: lease 모드의 기존 카메라 인증 안내는 Escape로 정상 닫은 뒤 검사한다. 정책을 우회하지 않는다. StudySession DTO에 없는 user_id를 읽지 않으며 소유권은 기존 인증 RPC와 현재 계정/세션 토큰으로 검증한다.
- 전체 Chrome의 팀2건 실패는 팀 fixture가 Promise만 반환해 SDK abortSignal builder를 지원하지 않던 문제였다. 제품 코드/기존 경고·60분·종료 안함 assertions는 유지하고 fixture만 보정·signal 검사 추가, 동일 재현2/2 통과. 변경 없는4해시의 대형 화면 성공 결과와 나머지 전체파일 재실행을 최종 분할 gate로 구분 기록한다.

## 풍경 카메라 미리보기 자동 접힘의 초점
- 증상/원인: stream 종료·원격 담당 전환으로 표시용 preview가 unmount되면 내부 닫기 버튼에 있던 초점이 body로 빠진다. 수동 닫기만 초점 복구하면 이 경로를 놓친다.
- 해결: 표시용 panel의 layout cleanup에서 내부 초점 여부만 기록하고, DOM 제거 뒤 body로 빠졌고 scene이 연결·활성일 때만 카메라 버튼/scene으로 복구한다. 살아 있는 필수 dialog·다른 경로의 초점은 건드리지 않는다. stream/track의 수명은 main이 유지한다.
- 예방: ended-track/remote 자동 접힘·필수 모달·열린 로컬 영상에서 계정 전환을 실제 Chrome 합성 fixture로 검사한다. [검증](../docs/verification/2026-11-06-scenic-camera-preview.md). 실제 계정/영상은 사용하지 않는다.

## 자리 비움 경고와 회복 집계의 분리 (2026-11-07)

- 증상: 한 연속 미감지의 반복 경고가 여러 회로 집계되고, 제출 완료 후에도 같은 공부일에 새 요청이 생성됐다.
- 해결: 서버 heartbeat의 5분 이상 미감지 구간 시작점을 중복 제거하고 같은 공부일 전체 상태를 검사한다. 재연결의 `watching`은 감지 증거가 아니며 구 Edge의 직접 카메라 INSERT는 차단한다.
- 보호: 원래 5분 경고·10분 반복 제한/시간 제외·학습과 결석 기록을 유지한다. UI의 5초 감지 문구와 실제 경고/회복 조건은 별개다. 프레임 미저장으로 개별 오탐은 단정하지 않는다.
