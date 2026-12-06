# DoClass 구현 계획

> 초안 v2 · 2026-12-07
> 이 문서만 읽고도 구현을 시작할 수 있게 썼다. 대화 기록은 필요 없다.

## 1. 목표와 범위

- **목표**: 운영자가 직접 운영하는 AI·Claude 활용 강의 사이트 DoClass를 만든다. 2027년 1월 중 개강하는 첫 기수(100명 이상)를 결제부터 라이브, 녹화본, 질문, 환불까지 이 사이트로 진행한다.
- **범위**: [PRD](1_product_requirements_document.md)의 P0 전부. P1은 표시해 두었고 개강 전에 여유가 되는 만큼 한다.
- **범위 밖**: PRD 8절. 특히 공개 강사 신청, 강사별 정산과 강사료 지급, 후기, 개인 쿠폰함, 휴대폰 인증번호 확인, 설치형 앱은 만들지 않는다.
- **현재 코드**: 없다. 저장소에는 문서와 목업만 있다. 아래의 파일 경로는 모두 제안이다.
- 개발은 코딩 에이전트가 한다. 개발 기간은 제약으로 보지 않는다. 개강일을 좌우하는 것은 3절의 외부 준비다.

### 읽는 순서

| 순서 | 문서 | 쓰는 것 |
|---|---|---|
| 1 | [0_one_pager.md](0_one_pager.md) | 무엇을 왜 만드는가 |
| 2 | [1_product_requirements_document.md](1_product_requirements_document.md) | 요구사항 ID(`PAY-3` 등), 우선순위 |
| 3 | [2_user_stories.md](2_user_stories.md) | 스토리 ID(`US-S-1` 등)와 인수 조건. 테스트의 기준이다 |
| 4 | [3_user_flow_and_screens.md](3_user_flow_and_screens.md) | 화면 ID(`SCR-S-5` 등), 흐름, 디자인 시스템 |
| 5 | **승인된 목업 M2**: [mockups/index.html](mockups/index.html) (2026-12-07 승인) | 화면의 배치, 상태, 문구의 기준 |
| 6 | [4_tech_spec.md](4_tech_spec.md) | 스택, 데이터 모델, 흐름, 인터페이스와 오류 코드 |
| 7 | [4_1_frontend_architecture.md](4_1_frontend_architecture.md) | 경로, 컴포넌트, 토큰 |
| 8 | [4_2_backend_architecture.md](4_2_backend_architecture.md) | 모듈, 트랜잭션, 작업 |
| 참고 | [3_1_ui_benchmark.md](3_1_ui_benchmark.md), [6_vendor_decisions.md](6_vendor_decisions.md) | 디자인 참조, 외부 서비스 선택의 근거 |

## 2. 진행 방식

- 작업 하나 = 브랜치 하나 = PR 하나. 작업은 ID(`M3-5`)로 부른다.
- 선행 작업이 `complete`가 아닌 작업은 시작하지 않는다. 같은 마일스톤 안에서 선행이 겹치지 않는 작업은 함께 진행할 수 있지만, 같은 파일을 고치는 작업은 차례로 한다.
- 작업을 시작하면 `Status`를 `in progress`로, 끝나면 `complete`로 바꾼다. 막히면 `blocked`로 바꾸고 이유를 적는다.
- **외부 서비스는 가짜 구현으로 먼저 만든다.** 결제, 영상, 라이브, 알림, 파일은 [기술 명세 7.3](4_tech_spec.md)의 인터페이스에 가짜 구현을 붙여 흐름을 끝까지 만들고, 계정이 준비되면 실제 구현으로 바꾼다.
- **목업과 다르게 만들어야 하면 멈춘다.** 화면 문서와 목업을 먼저 고치고 운영자의 승인을 다시 받는다.
- **계약이 바뀌면 문서를 고친다.** 데이터 모델, 인터페이스, 오류 코드를 바꿔야 하면 기술 명세를 함께 고친다.
- 운영자가 정해야 하는 것(8절)을 만나면 가정으로 넘어가지 말고 묻는다.

### 모든 작업의 완료 기준

1. 참조한 스토리의 인수 조건을 테스트로 옮겼고 통과한다.
2. 타입 검사, 린트, 단위·통합 테스트가 통과한다.
3. 화면이 있는 작업은 프리뷰 배포에서 PC와 휴대폰 너비로 직접 열어 목업의 해당 상태와 대조했다.
4. 돈이나 권한을 다루는 작업(M1-4, M3 전체, M4-3, M6-4, M7-1)은 운영자가 코드를 검토한다.
5. 새 환경 변수, 마이그레이션, 외부 설정이 있으면 PR 설명에 적었다.

### 명령어

아직 없는 명령어다. M0-1과 M0-7에서 만든다. 만들기 전에는 검증 근거로 쓸 수 없다.

| 명령어 (제안) | 용도 |
|---|---|
| `pnpm dev` | 로컬 실행 |
| `pnpm typecheck` | 타입 검사 |
| `pnpm lint` | 린트 |
| `pnpm test` | 단위·통합 테스트 (Vitest) |
| `pnpm test:e2e` | E2E (Playwright) |
| `pnpm check:ko` | 한국어 UI 점검 스크립트 |
| `pnpm db:generate`, `pnpm db:migrate` | Drizzle 마이그레이션 만들기와 적용 |
| `pnpm build` | 빌드 |

## 3. 코드 밖에서 준비할 것

운영자가 한다. 시간이 걸리는 것부터 시작한다. 이 준비가 안 돼도 가짜 구현으로 개발은 진행된다.

| ID | 할 일 | 필요한 것과 걸리는 시간 | 막는 작업 |
|---|---|---|---|
| E1 | 도메인 구입, DNS | | E2, E6 |
| E2 | 토스페이먼츠 가입과 심사 | 사업자 정보, 통신판매업 신고번호, 판매 화면이 보이는 실제 사이트(상품, 가격, 환불 규정, 하단 사업자 정보), 심사용 테스트 계정. 카드사 심사 평균 7영업일. `tosspayments-review-prep` 스킬을 쓸 수 있다 | M3-11 |
| E3 | Supabase 프로젝트 (개발용, 운영용 Pro) | Vercel Marketplace로 연결 | M0-2 |
| E4 | Mux 가입, DRM 신청, FairPlay 인증서 | DRM은 대시보드에서 신청 후 승인. Apple FairPlay 인증서 발급에 며칠. 월 100달러 + 라이선스당 0.003달러 | M4-7 |
| E5 | LiveKit Cloud 가입 | 유료 플랜의 동시 녹화 수, 한국 시청자의 연결 리전 확인 | M6-8 |
| E6 | 카카오 로그인 앱 등록, 비즈 앱 전환, 동의 항목 심사 | 전화번호를 받으려면 필요. 심사 영업일 3~5일. 통과 전에는 수강생이 번호를 직접 입력한다 | M1-2의 번호 미리 채우기 |
| E7 | 구글 로그인 앱 등록 | | M1-2 |
| E8 | 솔라피 가입, 발신 프로필, 발신번호 등록 | 기존 카카오톡 채널이 다른 대행사에 연결돼 있지 않아야 한다. 발신번호 등록에 통신서비스 이용증명원 | M5-8 |
| E9 | 알림톡 템플릿 심사 | M5-7의 문안으로 신청. 검수 1~3영업일, 길면 7영업일. 공지 알림은 반려될 수 있다 | M5-8 |
| E10 | 약관, 개인정보처리방침, 환불 규정 | 휴대폰 번호 수집과 알림 수신 동의, 세 가지 환불 방식 | E2, M1-5 |
| E11 | 섭외 강사의 강사료 지급에 대한 세무 확인 | 앱의 범위는 아니다 | 없음 |
| E12 | PostHog 프로젝트 | | M0-8 |

**PG 심사에는 실제로 살 수 있는 화면이 필요하다.** M2-7이 끝나면 실제 도메인에 강의 소개 페이지를 올리고, M3-6까지 끝나면 결제창을 붙여 심사를 받는다.

## 4. 작업 순서

```mermaid
flowchart LR
  M0["M0 기반"] --> M1["M1 계정·권한"]
  M1 --> M2["M2 강의·자료"]
  M2 --> M3["M3 결제·쿠폰·환불"]
  M2 --> M4["M4 녹화본·진도"]
  M3 --> M5["M5 질문·공지·알림"]
  M4 --> M5
  M4 --> M6["M6 라이브"]
  M5 --> M6
  M3 --> M7["M7 매출·운영"]
  M6 --> M8["M8 개강 준비"]
  M7 --> M8
```

가장 먼저 쓸 수 있게 되는 흐름은 **M2 끝: 운영자가 강의를 만들고 수강생이 자료를 본다**, **M3 끝: 결제하면 강의실에 들어간다**이다. M3와 M4는 M2 뒤에 함께 진행할 수 있다.

## 5. 작업

`Status`의 값: `pending`, `in progress`, `blocked`, `complete`.

### M0. 기반

### M0-1: 시작 틀로 빈 앱이 뜬다
- Status: pending
- 참조: [기술 명세 2.2](4_tech_spec.md), [프런트엔드 구조 10절](4_1_frontend_architecture.md)
- 선행: 없음
- 위치: 저장소 루트 (제안)
- 작업: Vercel Supabase Starter로 프로젝트를 만든다. 저장소 라이선스를 확인한다. 예제 페이지, 튜토리얼 컴포넌트, 비밀번호 로그인 화면, 다크 모드를 지운다. `middleware.ts`가 있으면 `proxy.ts`로 바꾼다. pnpm, Node 22 이상, `typecheck`·`lint`·`build` 명령어를 만든다. README에 실행 방법을 적는다.
- 완료 기준: 빈 홈 화면이 로컬에서 뜬다. 스타터의 예제 화면이 남아 있지 않다.
- 검증: `pnpm typecheck && pnpm lint && pnpm build` (이 작업에서 만든다)

### M0-2: 환경이 나뉘어 배포된다
- Status: pending
- 참조: [기술 명세 9절](4_tech_spec.md)
- 선행: M0-1, E3
- 위치: Vercel 프로젝트 설정, `.env.example` (제안)
- 작업: Vercel 프로젝트를 연결하고 Supabase를 Marketplace로 붙인다. 프리뷰는 개발용 Supabase, 운영은 운영용 Supabase를 쓴다. 필요한 환경 변수 이름을 `.env.example`에 적는다(값은 적지 않는다).
- 완료 기준: PR마다 프리뷰가 배포된다. 프리뷰와 운영의 DB가 다르다.
- 검증: 프리뷰 주소를 열어 확인한다.
- 막힘: E3이 없으면 로컬 Supabase로 진행한다.

### M0-3: DB에 표를 만들고 고칠 수 있다
- Status: pending
- 참조: [기술 명세 4절, 9절](4_tech_spec.md), [백엔드 구조 9절](4_2_backend_architecture.md)
- 선행: M0-2
- 위치: `server/db/` (제안)
- 작업: Drizzle과 postgres.js를 넣는다. 앱은 연결 풀(트랜잭션 모드, `prepare: false`)로, 마이그레이션은 직접 연결로 접속한다. 모든 표에 행 수준 보안을 켜고 정책을 두지 않는 규칙을 마이그레이션 틀에 넣는다. 테스트용 DB를 띄우고 비우는 방법을 만든다.
- 완료 기준: 예시 표 하나를 마이그레이션으로 만들고 지울 수 있다. 브라우저용 Supabase 키로 그 표를 읽을 수 없다.
- 검증: `pnpm db:migrate`, 통합 테스트 1개

### M0-4: 목업의 디자인 값으로 기본 부품이 그려진다
- Status: pending
- 참조: [화면 문서 7절](3_user_flow_and_screens.md), [프런트엔드 구조 5절](4_1_frontend_architecture.md), [mockups/mock.css](mockups/mock.css)
- 선행: M0-1
- 위치: `styles/tokens.css`, `components/ui/`, `components/shared/` (제안)
- 작업: 목업의 색·글자·간격·모서리 값을 토큰으로 옮기고 shadcn/ui 테마 변수에 연결한다. Pretendard를 직접 호스팅한다. `keep-all` 줄바꿈을 전역에 건다. 버튼(채움, 선, 옅은 채움, 부정 × 48·40·32), 입력란(기본, 초점, 오류, 비활성), 배지, 탭, 표, 카드, 대화상자, 바닥 시트, 토스트, 뼈대, 빈 상태, 상태 배지를 만든다.
- 완료 기준: 부품을 모아 보는 개발용 페이지가 목업의 같은 부품과 같게 보인다. 강조색은 `#00804F`다.
- 검증: 개발용 페이지를 목업과 나란히 놓고 대조한다. `pnpm check:ko`

### M0-5: 공통 도구가 있다
- Status: pending
- 참조: [프런트엔드 구조 4절, 5.3, 12절](4_1_frontend_architecture.md), [기술 명세 7.1](4_tech_spec.md)
- 선행: M0-1
- 위치: `lib/format/`, `lib/validation/`, `lib/messages/`, `server/lib/` (제안)
- 작업: 결과 값 모양(`ok`, `code`, `message`, `fields`), 서버 액션 틀(검증 → 세션 → 서비스 → 캐시 무효화), 금액·날짜·시각·전화번호 형식 함수, 이름과 번호 가리기, 오류 코드 → 문구 표, 요청 제한.
- 완료 기준: `120,000원`, `1월 15일 (목)`, `오후 8:00`, `010-1234-5678`, `010-****-5678` 형식이 나온다.
- 검증: `pnpm test` (형식 함수의 단위 테스트)

### M0-6: 외부 서비스의 가짜 구현이 있다
- Status: pending
- 참조: [기술 명세 7.3](4_tech_spec.md), [백엔드 구조 12절](4_2_backend_architecture.md)
- 선행: M0-1
- 위치: `server/adapters/` (제안)
- 작업: `PaymentGateway`, `VideoProvider`, `LiveProvider`, `MessageSender`, `FileStorage` 인터페이스와 가짜 구현. 가짜 결제는 승인·실패·금액 불일치를 테스트에서 고를 수 있다. 가짜 알림은 보낸 내용을 기록한다. 환경 변수로 실제와 가짜를 고른다.
- 완료 기준: 외부 계정 없이 테스트와 로컬 실행이 된다.
- 검증: `pnpm test`

### M0-7: 테스트와 CI가 돈다
- Status: pending
- 참조: [기술 명세 11절](4_tech_spec.md)
- 선행: M0-3
- 위치: `tests/`, CI 설정 (제안)
- 작업: Vitest(단위, 실제 DB를 쓰는 통합), Playwright(PC와 휴대폰 너비), 한국어 UI 점검 스크립트(`pnpm check:ko`)를 넣는다. CI에서 타입 검사, 린트, 테스트, 한국어 점검을 돌린다.
- 완료 기준: PR마다 CI가 돌고, 실패하면 합칠 수 없다.
- 검증: 일부러 실패하는 테스트로 CI가 막는지 본다.

### M0-8: 오류와 사용 현황이 PostHog에 보인다
- Status: pending
- 참조: [프런트엔드 구조 9절](4_1_frontend_architecture.md), [백엔드 구조 10절](4_2_backend_architecture.md)
- 선행: M0-2, E12
- 위치: `instrumentation*.ts`, `lib/analytics/` (제안)
- 작업: 브라우저와 서버에 PostHog를 넣고 예외를 오류 추적으로 보낸다. 이름·이메일·번호와 입력란의 값을 보내지 않게 한다. 이벤트를 보내는 함수를 한 곳에 둔다.
- 완료 기준: 일부러 낸 오류가 PostHog에 보인다. 개인정보가 들어가지 않는다.
- 검증: PostHog에서 직접 확인한다.

### M0-9: 변경 기록과 알림을 남기는 함수가 있다
- Status: pending
- 참조: [기술 명세 4절](4_tech_spec.md) `audit_logs`, `notifications`, [백엔드 구조 8절](4_2_backend_architecture.md)
- 선행: M0-3
- 위치: `server/modules/audit/`, `server/modules/notifications/` (제안)
- 작업: `audit_logs`, `notifications`, `notification_prefs`, `webhook_events` 표. `audit.record(...)`(트랜잭션 안에서 부름), `notifications.enqueue(...)`(중복 방지 키). 발송은 M5-5에서 만든다.
- 완료 기준: 같은 중복 방지 키로 두 번 넣어도 한 줄이다.
- 검증: `pnpm test`

### M1. 계정과 권한

### M1-1: 로그인한 사용자를 한 곳에서 읽는다
- Status: pending
- 참조: AUTH-1 · [기술 명세 8절](4_tech_spec.md) · [백엔드 구조 3절](4_2_backend_architecture.md)
- 선행: M0-3
- 위치: `server/db/schema/`, `server/lib/session.ts`, `server/modules/auth/` (제안)
- 작업: `profiles`, `consents` 표. `getCurrentUser()`: Supabase 토큰을 확인하고 프로필을 읽는다. 처음이면 프로필을 만든다. 탈퇴한 사용자는 거른다.
- 완료 기준: 다른 코드가 Supabase를 직접 부르지 않고 이 함수만 쓴다.
- 검증: `pnpm test`

### M1-2: 카카오와 구글로 로그인한다
- Status: pending
- 참조: AUTH-1 · US-V-3 · SCR-P-4 · 목업 [SCR-P-4](mockups/public.html#SCR-P-4)
- 선행: M1-1, M0-4, E7 (카카오의 번호 받기는 E6)
- 위치: `app/(public)/login/`, `app/auth/callback/`, `proxy.ts` (제안)
- 작업: 카카오·구글 로그인 버튼, 콜백, `proxy.ts`의 토큰 갱신, 로그아웃. 로그인 뒤 들어오려던 주소로 돌아간다. 같은 이메일의 두 계정을 어떻게 묶을지 Supabase 설정을 확인해 정한다.
- 완료 기준: 두 방법으로 로그인하고 로그아웃한다. 결제 화면에서 로그인하면 그 결제 화면으로 돌아온다.
- 검증: `pnpm test:e2e` (가짜 로그인으로), 실제 카카오·구글 로그인은 프리뷰에서 직접 확인
- 막힘: E6 전에는 카카오가 번호를 주지 않는다. 직접 입력으로 동작한다.

### M1-3: 가입 정보를 입력해야 결제와 강의실에 간다
- Status: pending
- 참조: AUTH-2, AUTH-3 · US-V-3 · SCR-P-5 · 목업 [SCR-P-5](mockups/public.html#SCR-P-5) (기본, 번호 형식 오류)
- 선행: M1-2
- 위치: `app/(public)/signup/`, `server/modules/auth/` (제안)
- 작업: `completeSignup`. 이름, 번호(형식만 검사), 전체 동의와 필수 동의 3종. 동의 시각을 기록한다.
- 완료 기준: US-V-3의 인수 조건. 가입을 마치지 않은 사용자가 결제나 강의실에 가면 가입 화면으로 온다.
- 검증: `pnpm test`, `pnpm test:e2e`

### M1-4: 권한을 한 곳에서 판단한다
- Status: pending
- 참조: PRD 2절 접근 규칙, NFR-3 · [기술 명세 5절](4_tech_spec.md)
- 선행: M1-1
- 위치: `server/modules/access/` (제안)
- 작업: `canViewCourseContent`, `canViewLesson`, `canManageCourse`, `canPublishCourse`, `isAdmin`. 표가 아직 없는 부분(강의, 등록)은 M2-1, M3-1에서 채운다.
- 완료 기준: 기술 명세 5절 표의 모든 경우에 테스트가 있다.
- 검증: `pnpm test`

### M1-5: 영역별 레이아웃과 접근 거부 화면이 있다
- Status: pending
- 참조: NFR-5 · SCR-P-6 · [화면 문서 1절, 6절](3_user_flow_and_screens.md) · [프런트엔드 구조 2절](4_1_frontend_architecture.md) · 목업의 상단 메뉴와 하단
- 선행: M1-3, M1-4, M0-4
- 위치: `app/(public)/`, `app/(student)/`, `app/(studio)/`, `app/(admin)/`의 레이아웃, `components/layout/` (제안)
- 작업: 영역별 상단 메뉴, 하단 사업자 정보, 약관 페이지(내용은 E10), 접근 확인과 "찾을 수 없음".
- 완료 기준: 화면 문서 6절 표의 상황이 그대로 동작한다. 강사가 아닌 사용자에게 스튜디오가 있는지 드러나지 않는다.
- 검증: `pnpm test:e2e`

### M1-6: 내 정보를 고치고 탈퇴한다
- Status: pending
- 참조: AUTH-4, AUTH-5(P1), NOTI-4(P1) · US-S-15 · SCR-S-14 · 목업 [SCR-S-14](mockups/student.html#SCR-S-14)
- 선행: M1-5, M0-9
- 위치: `app/(student)/my/settings/` (제안)
- 작업: 이름과 번호 수정, 알림 종류별 수신 설정(결제·환불은 끌 수 없음), 다른 로그인 연결, 탈퇴.
- 완료 기준: US-S-15의 인수 조건. 탈퇴하면 이름·번호·이메일이 지워지고 결제 기록은 남는다.
- 검증: `pnpm test`, `pnpm test:e2e`

### M2. 강의와 자료

### M2-1: 강의의 데이터 구조가 있다
- Status: pending
- 참조: [기술 명세 4절](4_tech_spec.md)
- 선행: M1-1
- 위치: `server/db/schema/` (제안)
- 작업: `instructors`, `instructor_invites`, `courses`, `chapters`, `lessons`, `lesson_files`. 조건(얼리버드 가격 < 정가 등)을 DB 제약으로 건다. 운영자를 강사로 넣는 시드.
- 완료 기준: 제약을 어기는 값이 들어가지 않는다.
- 검증: `pnpm db:migrate`, `pnpm test`

### M2-2: 운영자가 강사를 초대하고, 초대받은 사람이 수락한다
- Status: pending
- 참조: STUDIO-1, ADMIN-1 · US-T-1, US-A-1 · SCR-A-2, SCR-P-7 · 목업 [SCR-A-2](mockups/admin.html#SCR-A-2), [SCR-P-7](mockups/public.html#SCR-P-7)
- 선행: M2-1, M1-5
- 위치: `server/modules/instructors/`, `app/(admin)/admin/instructors/`, `app/(public)/invite/[code]/` (제안)
- 작업: `createInstructorInvite`, `cancelInvite`, `acceptInstructorInvite`, `revokeInstructor`. 초대 수락은 한 트랜잭션. 모두 변경 기록에 남긴다.
- 완료 기준: US-T-1, US-A-1의 인수 조건. 같은 링크를 두 사람이 동시에 수락해도 한 명만 된다.
- 검증: `pnpm test` (동시 수락), `pnpm test:e2e`

### M2-3: 강사가 강의의 소개와 판매 조건을 정한다
- Status: pending
- 참조: STUDIO-2, STUDIO-8, PAY-9, CAT-3 · US-T-2 · SCR-T-2, SCR-T-1 · 목업 [SCR-T-2](mockups/studio.html#SCR-T-2) (기본, 필수 항목 누락, 결제 후 변경), [SCR-T-1](mockups/studio.html#SCR-T-1)
- 선행: M2-2
- 위치: `server/modules/courses/`, `app/(studio)/studio/` (제안)
- 작업: 스튜디오 홈(강의 목록, 할 일). `saveCourse`: 제목, 주소(자동 생성, 수정 가능), 소개, 대표 이미지, 정가, 얼리버드(가격, 종료 일시, 수량), 모집 기간, 정원, 종료일, 환불 방식.
- 완료 기준: US-T-2의 인수 조건. 얼리버드 가격이 정가 이상이면 저장되지 않는다.
- 검증: `pnpm test`, `pnpm test:e2e`

### M2-4: 강사가 커리큘럼을 짠다
- Status: pending
- 참조: STUDIO-3 · US-T-3 · SCR-T-3 · 목업 [SCR-T-3](mockups/studio.html#SCR-T-3)
- 선행: M2-3
- 위치: `app/(studio)/studio/courses/[id]/curriculum/`, `components/studio/` (제안)
- 작업: 챕터와 레슨 추가·삭제·이름 변경, 끌어서 정렬(키보드로도), 맛보기 지정.
- 완료 기준: US-T-3의 인수 조건.
- 검증: `pnpm test:e2e`

### M2-5: 마크다운이 안전하게 그려지고 복사 버튼이 붙는다
- Status: pending
- 참조: LEARN-2, LEARN-3 · [프런트엔드 구조 6.1](4_1_frontend_architecture.md)
- 선행: M0-4
- 위치: `components/lesson/`, `lib/markdown/` (제안)
- 작업: 서버에서 마크다운을 HTML로 바꾼다. HTML 태그를 걸러 낸다. 코드 강조, 복사 버튼("복사했어요"로 잠깐 바뀜).
- 완료 기준: 스크립트가 들어간 본문이 실행되지 않는다. 복사하면 내용이 그대로 클립보드에 들어간다.
- 검증: `pnpm test` (걸러 내기), `pnpm test:e2e` (복사)

### M2-6: 강사가 레슨을 쓰고 공개한다
- Status: pending
- 참조: STUDIO-4, STUDIO-5, LEARN-4 · US-T-4 · SCR-T-4 · 목업 [SCR-T-4](mockups/studio.html#SCR-T-4) (영상 부분 제외)
- 선행: M2-4, M2-5, M0-6
- 위치: `app/(studio)/studio/courses/[id]/lessons/[lessonId]/`, `server/modules/courses/` (제안)
- 작업: 본문 편집과 미리보기, 이미지와 첨부를 저장소로 직접 올리기, 초안·공개·예약, 자동 저장, 나갈 때 확인.
- 완료 기준: US-T-4의 인수 조건.
- 검증: `pnpm test:e2e`

### M2-7: 누구나 강의 목록과 소개를 본다
- Status: pending
- 참조: CAT-1, 2, 3, 4, 5(P1), 6(P1), 7 · US-V-1, US-V-2 · SCR-P-1, P-2, P-3 · 목업 [SCR-P-1](mockups/public.html#SCR-P-1), [SCR-P-2](mockups/public.html#SCR-P-2) (네 상태), [SCR-P-3](mockups/public.html#SCR-P-3)
- 선행: M2-6
- 위치: `server/modules/catalog/`, `app/(public)/` (제안)
- 작업: 목록(모집 중, 다가오는 라이브, 그 밖), 소개(앵커 탭, 따라오는 구매 카드, 휴대폰 하단 바, 스펙 표, 날짜로 계산한 환불 표, 얼리버드 표시), 맛보기 레슨. 본문은 캐시하고 구매 카드는 요청마다 그린다. 메타데이터.
- 완료 기준: US-V-1, US-V-2의 인수 조건. 공개되지 않은 강의는 주소로도 보이지 않는다. 얼리버드가 끝나면 정가만 보인다.
- 검증: `pnpm test`, `pnpm test:e2e` (PC와 휴대폰)
- 메모: 끝나면 실제 도메인에 올린다(E2 심사용).

### M2-8: 등록한 수강생이 강의실에서 자료를 본다
- Status: pending
- 참조: LEARN-1, 4, 5, 6 · US-S-3, US-S-4 · SCR-S-3, S-4, S-5 · 목업 [SCR-S-3](mockups/student.html#SCR-S-3), [SCR-S-4](mockups/student.html#SCR-S-4), [SCR-S-5](mockups/student.html#SCR-S-5) (영상 자리는 비움)
- 선행: M2-7
- 위치: `server/modules/learning/`, `app/(student)/my/`, `app/(student)/learn/[courseId]/`, `app/api/files/` (제안)
- 작업: 내 강의실, 강의실 홈(목차, 레슨 상태), 레슨(본문, 첨부, 이전·다음, 커리큘럼 옆 패널), 첨부 내려받기. 등록은 M3 전까지 테스트용으로 직접 넣는다.
- 완료 기준: US-S-3, US-S-4의 인수 조건. 등록하지 않은 사용자가 레슨이나 첨부 주소로 들어가도 볼 수 없다.
- 검증: `pnpm test:e2e` (권한 없는 접근 포함)

### M2-9: 강의 안에서 검색한다 (P1)
- Status: pending
- 참조: LEARN-7 · US-S-5 · SCR-S-11 · 목업 [SCR-S-11](mockups/student.html#SCR-S-11)
- 선행: M2-8 (질문 검색은 M5-2 뒤에 붙인다)
- 위치: `app/(student)/learn/[courseId]/search/`, `server/modules/learning/` (제안)
- 작업: 레슨 제목과 본문 검색. 등록한 강의의 공개 레슨만.
- 완료 기준: US-S-5의 인수 조건.
- 검증: `pnpm test`

### M2-10: 강사가 공개를 신청하고 운영자가 승인한다
- Status: pending
- 참조: STUDIO-7, ADMIN-1, ADMIN-4 · US-T-5, US-A-2 · SCR-A-3 · 목업 [SCR-A-3](mockups/admin.html#SCR-A-3) (기본, 반려)
- 선행: M2-7, M0-9
- 위치: `server/modules/courses/`, `app/(admin)/admin/courses/` (제안)
- 작업: `submitCourseForReview`(빠진 필수 항목 목록), `reviewCourse`(승인, 사유와 함께 반려), 판매 중지와 숨김. 결과 알림을 넣는다.
- 완료 기준: US-T-5, US-A-2의 인수 조건. 판매를 중지해도 기존 수강생은 계속 본다.
- 검증: `pnpm test`, `pnpm test:e2e`

### M3. 결제, 쿠폰, 환불

### M3-1: 결제의 데이터 구조가 있다
- Status: pending
- 참조: [기술 명세 4절](4_tech_spec.md)
- 선행: M2-1
- 위치: `server/db/schema/` (제안)
- 작업: `coupons`, `coupon_courses`, `coupon_redemptions`, `enrollments`, `payments`, `refunds`. 유일 조건과 금액 제약. `access`의 등록 확인을 채운다.
- 완료 기준: (사용자, 강의)에 유효한 등록이 둘이 될 수 없다. `amount`가 음수가 될 수 없다.
- 검증: `pnpm db:migrate`, `pnpm test`

### M3-2: 결제 금액을 계산한다
- Status: pending
- 참조: PAY-9, PAY-11, PAY-13 · [기술 명세 6.1](4_tech_spec.md)
- 선행: M3-1
- 위치: `server/modules/pricing/quote.ts` (제안)
- 작업: `pricing.quote`. 얼리버드 유효 조건, 쿠폰 확인과 이유 코드 7종, 정액·정률, 0원.
- 완료 기준: 기술 명세 6.1의 모든 갈래에 테스트가 있다: 얼리버드 유효·시각 지남·수량 소진, 쿠폰 7가지 오류, 정률의 버림, 쿠폰이 가격보다 클 때 0원.
- 검증: `pnpm test`

### M3-3: 강사와 운영자가 쿠폰을 만들고 중지한다
- Status: pending
- 참조: PAY-10, ADMIN-7, STUDIO-2 · US-T-15, US-A-8 · SCR-T-10, SCR-A-9 · 목업 [SCR-T-10](mockups/studio.html#SCR-T-10) (네 상태), [SCR-A-9](mockups/admin.html#SCR-A-9)
- 선행: M3-1, M2-3
- 위치: `server/modules/coupons/`, `app/(studio)/studio/courses/[id]/coupons/`, `app/(admin)/admin/coupons/` (제안)
- 작업: `createCoupon`, `stopCoupon`, 사용 현황. 강사는 자기 강의만, 운영자는 여러 강의에.
- 완료 기준: US-T-15, US-A-8의 인수 조건. 강사가 다른 강의의 쿠폰을 만들 수 없다.
- 검증: `pnpm test`, `pnpm test:e2e`

### M3-4: 결제 화면에서 쿠폰을 넣고 금액을 본다
- Status: pending
- 참조: PAY-1, 5, 10, 13, CAT-3 · US-S-1, US-S-16 · SCR-S-1 · 목업 [SCR-S-1](mockups/student.html#SCR-S-1) (다섯 상태)
- 선행: M3-2, M2-8
- 위치: `app/(student)/checkout/[courseId]/`, `components/checkout/`, `server/modules/payments/` (제안)
- 작업: `quoteCheckout`, `createOrder`. 금액 내역, 쿠폰 적용과 빼기, 결제 수단, 환불 규정 표. 쿠폰 확인에 엄격한 요청 제한.
- 완료 기준: US-S-16의 인수 조건. 모집 기간 밖, 정원 초과, 중복 등록이 거부된다.
- 검증: `pnpm test`, `pnpm test:e2e`

### M3-5: 결제를 확정하면 등록이 생긴다
- Status: pending
- 참조: PAY-2, 3, 4, 12 · US-S-1 · [기술 명세 6.2](4_tech_spec.md) · [백엔드 구조 5.3](4_2_backend_architecture.md)
- 선행: M3-4
- 위치: `server/modules/payments/service.ts`, `server/modules/enrollment/`, `app/api/webhooks/toss/` (제안)
- 작업: `payments.confirm`. 주문 → 강의 → 쿠폰 순서로 잠근다. 수량 확정 → PG 승인 → 결제·쿠폰 사용·등록을 한 트랜잭션에. 0원 주문. 웹훅 경로. 결제 정리 작업. 대기 주문 정리.
- 완료 기준: 웹훅이 두 번 와도 등록은 하나다. 브라우저를 닫아도 등록이 생긴다. 정원·얼리버드·쿠폰이 한 자리 남았을 때 두 명이 동시에 결제하면 한 명만 그 조건으로 확정된다. 금액이 다르면 확정되지 않는다. 수량이 없으면 PG 승인을 부르지 않는다.
- 검증: `pnpm test` (동시 결제, 웹훅 중복, 금액 불일치, 승인 후 커밋 실패)

### M3-6: 결제 완료와 결제 내역을 본다
- Status: pending
- 참조: PAY-6, PAY-7 · US-S-2 · SCR-S-2, S-12 · 목업 [SCR-S-2](mockups/student.html#SCR-S-2) (세 상태), [SCR-S-12](mockups/student.html#SCR-S-12)
- 선행: M3-5
- 위치: `app/(student)/checkout/[courseId]/complete/`, `app/(student)/my/payments/` (제안)
- 작업: 완료 화면(확인 중이면 다시 확인, 알림 받을 번호와 바꾸기 링크), 결제 내역의 금액 내역과 영수증.
- 완료 기준: US-S-2의 인수 조건.
- 검증: `pnpm test:e2e`

### M3-7: 환불 금액을 계산한다
- Status: pending
- 참조: RFD-2, RFD-7 · [기술 명세 6.3](4_tech_spec.md)
- 선행: M3-1
- 위치: `server/modules/refunds/quote.ts` (제안)
- 작업: `refunds.quote`. 세 방식, 개강 전 전액, 진행된 라이브 수, 원 미만 버림, 이미 환불한 금액.
- 완료 기준: 경계값 테스트: 개강 직전과 직후, 1/3과 1/2 구간의 바로 앞뒤, N일째. 예) 260,000원의 2/3은 173,333원.
- 검증: `pnpm test`
- 메모: 라이브 표(M6-1)가 생기기 전에는 라이브 일정을 인자로 받는 순수 함수로 만든다.

### M3-8: 수강생이 환불을 신청한다
- Status: pending
- 참조: RFD-1, 3, 4, 8(P1) · US-S-12 · SCR-S-13 · 목업 [SCR-S-13](mockups/student.html#SCR-S-13) (다섯 상태)
- 선행: M3-7, M3-6
- 위치: `server/modules/refunds/`, `server/workflows/refund.ts`, `app/(student)/my/payments/[id]/refund/` (제안)
- 작업: `quoteRefund`, `requestRefund`, 환불 작업(취소 API, 멱등 키, 재시도), 확인 대화상자.
- 완료 기준: US-S-12의 인수 조건. PG 환불이 실패하면 등록이 유지되고 `refunds(failed)`가 된다.
- 검증: `pnpm test` (가짜 결제의 실패), `pnpm test:e2e`

### M3-9: 수강 기간이 끝나면 접근이 닫힌다
- Status: pending
- 참조: TERM-1, 2, 3(P1), 4(P1) · US-S-13, US-T-12 · [백엔드 구조 7.2](4_2_backend_architecture.md)
- 선행: M3-5
- 위치: `server/modules/enrollment/`, `server/schedules/` (제안)
- 작업: 만료일 = 강의 종료일 + 6개월. 등록 만료 작업. 강사와 운영자의 기간 연장. 만료 임박 알림을 넣는다.
- 완료 기준: US-S-13, US-T-12의 인수 조건. 만료 작업이 돌지 않아도 만료일이 지나면 접근이 닫힌다.
- 검증: `pnpm test` (시각을 바꿔서)

### M3-10: 운영자가 등록과 환불을 직접 처리한다
- Status: pending
- 참조: PAY-8(P1), RFD-5, ADMIN-2, ADMIN-3 · US-A-3, US-A-4 · SCR-A-4, SCR-A-5 · 목업 [SCR-A-4](mockups/admin.html#SCR-A-4), [SCR-A-5](mockups/admin.html#SCR-A-5) (세 상태)
- 선행: M3-8
- 위치: `server/modules/admin/`, `app/(admin)/admin/users/`, `app/(admin)/admin/payments/` (제안)
- 작업: 사용자 검색과 상세, 결제 없이 등록, 등록 끝내기, 다른 금액으로 환불(사유 필수, 결제 금액 이하).
- 완료 기준: US-A-3, US-A-4의 인수 조건. 모두 변경 기록에 남는다.
- 검증: `pnpm test`, `pnpm test:e2e`

### M3-11: 토스페이먼츠로 실제 결제와 환불이 된다
- Status: blocked
- 참조: PAY-1 · [기술 명세 12절](4_tech_spec.md) 토스페이먼츠
- 선행: M3-8, E2
- 위치: `server/adapters/payment/toss.ts`, `components/checkout/` (제안)
- 작업: 결제창 SDK, 승인, 전액·부분 취소(멱등 키), 웹훅 서명 검증, 영수증 주소.
- 완료 기준: 테스트 키로 카드와 간편결제 승인, 전액·부분 취소, 웹훅 처리가 된다.
- 검증: 프리뷰에서 테스트 결제를 직접 한다.
- 막힘: E2(가입). 테스트 키는 가입 전에도 받을 수 있으므로 테스트 키로 먼저 진행한다.

### M4. 녹화본과 진도

### M4-1: 영상과 진도의 데이터 구조가 있다
- Status: pending
- 참조: [기술 명세 4절](4_tech_spec.md)
- 선행: M2-1
- 위치: `server/db/schema/` (제안)
- 작업: `videos`, `lesson_progress`, `playback_sessions`.
- 완료 기준: 사용자당 재생 세션이 한 줄이다.
- 검증: `pnpm db:migrate`

### M4-2: 강사가 영상을 올린다
- Status: pending
- 참조: STUDIO-6 · US-T-8 · SCR-T-4 · 목업 [SCR-T-4](mockups/studio.html#SCR-T-4) (영상의 네 상태)
- 선행: M4-1, M2-6
- 위치: `server/modules/media/`, `app/api/uploads/video/`, `app/api/webhooks/mux/`, `components/studio/` (제안)
- 작업: 직접 업로드 주소, 업로드 진행률, 처리 상태 웹훅, 공개와 비공개, 영상 교체 시 이전 영상 삭제.
- 완료 기준: US-T-8의 인수 조건(라이브 녹화 부분 제외). 업로드가 앱 서버를 거치지 않는다.
- 검증: `pnpm test` (가짜 영상 서비스), `pnpm test:e2e`

### M4-3: 권한이 있는 사람만 재생 토큰을 받고, 한 기기에서만 본다
- Status: pending
- 참조: VOD-1, VOD-5, AUTH-6 · US-S-14 · [기술 명세 6.4](4_tech_spec.md) · [백엔드 구조 6.2](4_2_backend_architecture.md)
- 선행: M4-1, M3-1
- 위치: `server/modules/media/`, `app/api/playback/` (제안)
- 작업: `issuePlaybackToken`, `heartbeat`. 워터마크 문구를 서버가 만든다.
- 완료 기준: 등록이 없거나 환불·만료된 사용자는 토큰을 받지 못한다. 두 번째 세션이 생기면 첫 세션의 신호가 `active: false`를 받는다.
- 검증: `pnpm test`

### M4-4: 녹화본을 재생한다
- Status: pending
- 참조: VOD-2, 3, 4, 6(P1) · US-S-7, US-S-14 · SCR-S-5 · 목업 [SCR-S-5](mockups/student.html#SCR-S-5) (세 상태) · [프런트엔드 구조 6.2](4_1_frontend_architecture.md)
- 선행: M4-3, M2-8
- 위치: `components/player/` (제안)
- 작업: 플레이어 컴포넌트(속도, 자막, 전체 화면, 이어 보기), 워터마크 겹치기, 다른 기기 안내와 "여기서 보기", 준비 중 상태. **먼저 Mux Player와 Video.js 중 무엇으로 DRM을 재생할지 작은 실험으로 정한다**(기술 명세 13절의 가정).
- 완료 기준: US-S-7, US-S-14의 인수 조건. 전체 화면에서도 워터마크가 보인다.
- 검증: `pnpm test:e2e` (가짜 영상), 실제 재생은 M4-7

### M4-5: 진도가 기록된다
- Status: pending
- 참조: PROG-1, PROG-2 · US-S-8
- 선행: M4-3
- 위치: `server/modules/learning/`, `components/lesson/` (제안)
- 작업: 80% 시청 자동 완료, 직접 완료 표시와 풀기, 진도율. 라이브 참석 완료는 M6-4에서 붙인다.
- 완료 기준: US-S-8의 인수 조건(라이브 부분 제외).
- 검증: `pnpm test`, `pnpm test:e2e`

### M4-6: 강사가 수강생 현황을 본다
- Status: pending
- 참조: PROG-3, PROG-4(P1), NFR-4 · US-T-11 · SCR-T-8 · 목업 [SCR-T-8](mockups/studio.html#SCR-T-8)
- 선행: M4-5, M3-1
- 위치: `app/(studio)/studio/courses/[id]/students/` (제안)
- 작업: 수강생별 진도와 레슨별 완료율, 라이브 출석과 녹화본 시청을 나눠 표시(출석 값은 M6-4 뒤에 채워진다), CSV, 가려진 번호.
- 완료 기준: US-T-11의 인수 조건. 서버가 가린 번호를 내려 준다.
- 검증: `pnpm test`, `pnpm test:e2e`

### M4-7: Mux로 실제 DRM 재생이 된다
- Status: blocked
- 참조: VOD-2, NFR-7 · [기술 명세 12절](4_tech_spec.md) Mux
- 선행: M4-4, E4
- 위치: `server/adapters/video/mux.ts` (제안)
- 작업: 직접 업로드, 재생 토큰과 DRM 라이선스 토큰, 웹훅 서명 검증, 주소로 영상 만들기.
- 완료 기준: 크롬, 사파리, 엣지, iOS 사파리, 안드로이드 크롬에서 DRM 녹화본이 재생된다. 토큰 없이 재생 주소를 열면 재생되지 않는다.
- 검증: 기기별로 직접 확인한다.
- 막힘: E4(DRM 승인, FairPlay 인증서)

### M5. 질문, 공지, 알림

### M5-1: 질문과 공지의 데이터 구조가 있다
- Status: pending
- 참조: [기술 명세 4절](4_tech_spec.md)
- 선행: M2-1
- 위치: `server/db/schema/` (제안)
- 작업: `questions`, `answers`, `notices`.
- 완료 기준: 마이그레이션이 적용된다.
- 검증: `pnpm db:migrate`

### M5-2: 수강생이 질문하고 답한다
- Status: pending
- 참조: QNA-1, 2, 3, 4, 5, 6 · US-S-9, US-S-10 · SCR-S-7, S-8, S-9 · 목업 [SCR-S-7](mockups/student.html#SCR-S-7), [SCR-S-8](mockups/student.html#SCR-S-8), [SCR-S-9](mockups/student.html#SCR-S-9)
- 선행: M5-1, M2-8, M0-9
- 위치: `server/modules/qna/`, `app/(student)/learn/[courseId]/questions/`, `components/qna/` (제안)
- 작업: 질문 목록과 필터, 작성(코드 블록, 이미지), 답변, 해결 표시, 수정과 삭제, 레슨 화면의 질문 목록. 답변·새 질문 알림을 넣는다.
- 완료 기준: US-S-9, US-S-10의 인수 조건. 남의 글은 고칠 수 없다.
- 검증: `pnpm test`, `pnpm test:e2e`

### M5-3: 강사가 답이 없는 질문을 모아 본다
- Status: pending
- 참조: QNA-4, QNA-7(P1) · US-T-9 · SCR-T-6 · 목업 [SCR-T-6](mockups/studio.html#SCR-T-6)
- 선행: M5-2
- 위치: `app/(studio)/studio/courses/[id]/questions/` (제안)
- 작업: 강사 답변 없는 질문 필터, 강사 답변 표시, 글 삭제, 이전 기수 질문 공개 설정.
- 완료 기준: US-T-9의 인수 조건.
- 검증: `pnpm test:e2e`

### M5-4: 강사가 공지를 올린다 (P1)
- Status: pending
- 참조: NOTI-5 · US-S-11, US-T-10 · SCR-S-10, SCR-T-7 · 목업 [SCR-S-10](mockups/student.html#SCR-S-10), [SCR-T-7](mockups/studio.html#SCR-T-7) (쓰기, 게시 확인)
- 선행: M5-1, M0-9
- 위치: `server/modules/notices/`, 해당 경로 (제안)
- 작업: 공지 작성과 게시(확인 대화상자, 받는 사람 수), 수강생의 공지 목록, 공지 알림 작업(묶음으로 나눠서).
- 완료 기준: US-S-11, US-T-10의 인수 조건.
- 검증: `pnpm test`, `pnpm test:e2e`

### M5-5: 알림이 한 번씩만, 제때 나간다
- Status: pending
- 참조: NOTI-1, 2, 3, 4 · [기술 명세 6.6](4_tech_spec.md) · [백엔드 구조 7절](4_2_backend_architecture.md)
- 선행: M0-9, M0-6
- 위치: `server/modules/notifications/`, `server/workflows/`, `server/schedules/`, `app/api/webhooks/solapi/` (제안)
- 작업: 발송 작업(수신 설정과 등록 재확인 → 발송 → 결과 기록), 예약 알림 발송 작업, 결과 웹훅, 결과 맞추기 작업, 일정이 바뀔 때 예약 취소.
- 완료 기준: 같은 알림이 두 번 가지 않는다. 환불한 수강생에게 라이브 알림이 가지 않는다. 문자로 대신 보낸 건은 `fallback_sent`가 된다.
- 검증: `pnpm test` (가짜 알림)

### M5-6: 알림이 종류별로 연결돼 있다
- Status: pending
- 참조: PRD 4.11의 알림 목록 · [화면 문서 5절](3_user_flow_and_screens.md) 도착 화면
- 선행: M5-5, M3-8, M5-2
- 위치: 각 모듈의 서비스 (제안)
- 작업: 결제 완료, 개강 안내, 녹화본 등록, 새 공지, 질문에 답변, 새 질문, 만료 임박, 환불 완료, 강의 심사 결과. 링크는 화면 문서 5절의 화면으로 간다. 라이브 시작 알림은 M6-2에서 붙인다.
- 완료 기준: 알림마다 통합 테스트가 있고, 링크가 맞는 화면으로 간다.
- 검증: `pnpm test`

### M5-7: 알림톡 템플릿 문안이 있다
- Status: pending
- 참조: NOTI-1 · [6_vendor_decisions.md](6_vendor_decisions.md) 4절의 알림톡 규칙
- 선행: M5-6
- 위치: `documentations/` 또는 `server/modules/notifications/templates.ts` (제안)
- 작업: 알림 종류마다 문안, 변수, 버튼 링크를 쓴다. 정보성 메시지 규칙을 지킨다. 공지 알림은 반려될 수 있으므로 문자용 문안도 함께 쓴다.
- 완료 기준: 운영자가 문안을 확인했다. E9의 심사 신청에 쓸 수 있다.
- 검증: 운영자 확인
- 막힘: 알림 목록과 시점은 PRD의 가정이다. 이 작업에서 운영자에게 확정받는다.

### M5-8: 솔라피로 실제 알림톡과 문자가 나간다
- Status: blocked
- 참조: NOTI-1, NOTI-2 · [기술 명세 12절](4_tech_spec.md) 솔라피
- 선행: M5-7, E8, E9
- 위치: `server/adapters/message/solapi.ts` (제안)
- 작업: 알림톡 발송(문자 대체), 결과 웹훅과 서명 검증, 결과 조회.
- 완료 기준: 실제 휴대폰으로 알림톡을 받는다. 알림톡을 막은 번호는 문자를 받는다.
- 검증: 직접 받아 본다.
- 막힘: E8, E9

### M6. 라이브

### M6-1: 라이브의 데이터 구조가 있다
- Status: pending
- 참조: [기술 명세 4절](4_tech_spec.md)
- 선행: M2-1
- 위치: `server/db/schema/` (제안)
- 작업: `live_sessions`, `live_attendances`, `chat_messages`, `chat_mutes`. `refunds.quote`가 실제 라이브 일정을 읽게 잇는다.
- 완료 기준: 환불 계산이 실제 라이브 일정으로 나온다.
- 검증: `pnpm db:migrate`, `pnpm test`

### M6-2: 강사가 라이브 일정을 잡고, 수강생이 미리 알림을 받는다
- Status: pending
- 참조: LIVE-1, LIVE-9 · US-T-6 · SCR-T-3
- 선행: M6-1, M5-5
- 위치: `server/modules/live/`, 커리큘럼 화면 (제안)
- 작업: `scheduleLive`. 하루 전과 10분 전 알림 예약. 일정을 바꾸면 다시 예약. 강의실·대시보드·소개 페이지에 일정 표시.
- 완료 기준: US-T-6의 인수 조건.
- 검증: `pnpm test` (시각을 바꿔서)

### M6-3: 강사가 브라우저에서 라이브를 연다
- Status: pending
- 참조: LIVE-2, LIVE-6 · US-T-7 · SCR-T-5 · 목업 [SCR-T-5](mockups/studio.html#SCR-T-5) (네 상태) · [프런트엔드 구조 6.3](4_1_frontend_architecture.md)
- 선행: M6-2, M0-6
- 위치: `app/(studio)/studio/courses/[id]/live/[liveId]/`, `components/live/`, `server/modules/live/` (제안)
- 작업: `startLive`, `endLive`. 장치 선택과 점검, 화면 공유, 시청자 수, 종료 확인, 탭 닫기 경고, 권한이 막혔을 때 안내.
- 완료 기준: US-T-7의 인수 조건.
- 검증: `pnpm test:e2e` (가짜 라이브), 실제 송출은 M6-8

### M6-4: 등록한 수강생만 라이브를 보고, 출석이 기록된다
- Status: pending
- 참조: LIVE-3, LIVE-7(P1), PROG-5, AUTH-6 · US-S-6 · SCR-S-6 · 목업 [SCR-S-6](mockups/student.html#SCR-S-6) (다섯 상태)
- 선행: M6-3, M4-3, M4-5
- 위치: `app/(student)/learn/[courseId]/live/[liveId]/`, `components/live/`, `server/modules/live/` (제안)
- 작업: `live.join`. 시청 전용 토큰(송출과 데이터 전송을 명시적으로 막음), 출석 기록, 레슨 완료 처리, 다른 기기 입장 시 이전 참가자 내보내기, 시작 전·종료 상태, 워터마크.
- 완료 기준: US-S-6의 인수 조건. 등록이 없으면 토큰을 받지 못한다. 수강생 토큰으로 송출할 수 없다.
- 검증: `pnpm test`, `pnpm test:e2e`

### M6-5: 라이브에서 채팅하고, 강사가 관리한다
- Status: pending
- 참조: LIVE-5 · US-S-6, US-T-7 · 목업 SCR-S-6 "채팅 차단됨", SCR-T-5의 채팅
- 선행: M6-4
- 위치: `server/modules/live/`, `components/live/` (제안)
- 작업: `sendChatMessage`(차단 확인 → 저장 → 방에 보내기), `moderateChat`(삭제, 차단). 요청 제한.
- 완료 기준: 차단된 수강생의 메시지가 방에 가지 않는다. 지운 메시지가 모든 시청자 화면에서 사라진다.
- 검증: `pnpm test`, `pnpm test:e2e`

### M6-6: 진행 중인 라이브가 어디서든 보인다
- Status: pending
- 참조: [3_1_ui_benchmark.md](3_1_ui_benchmark.md) 3절 #6 · 목업 [SCR-S-3](mockups/student.html#SCR-S-3), [SCR-S-4](mockups/student.html#SCR-S-4)의 라이브 배너
- 선행: M6-4
- 위치: `components/layout/` (제안)
- 작업: 수강생 영역 위쪽의 라이브 배너, 강의실과 대시보드의 입장 버튼.
- 완료 기준: 등록한 강의에 라이브가 진행 중이면 배너가 보이고, 끝나면 사라진다.
- 검증: `pnpm test:e2e`

### M6-7: 라이브가 끝나면 녹화본이 레슨에 붙는다
- Status: pending
- 참조: LIVE-6 · US-T-8 · [기술 명세 6.5](4_tech_spec.md) · [백엔드 구조 6.3](4_2_backend_architecture.md)
- 선행: M6-3, M4-2
- 위치: `server/workflows/recording.ts`, `app/api/webhooks/livekit/`, `server/schedules/` (제안)
- 작업: 녹화 등록 작업, LiveKit 웹훅, 라이브 맞추기 작업(통지를 놓쳤을 때).
- 완료 기준: 라이브가 끝나면 녹화본이 비공개로 붙는다. 강사가 공개하면 알림이 나간다. 웹훅이 오지 않아도 맞추기 작업이 붙인다.
- 검증: `pnpm test` (가짜 라이브와 영상)

### M6-8: LiveKit으로 실제 라이브가 된다
- Status: blocked
- 참조: LIVE-4, NFR-1 · [기술 명세 12절, 13절](4_tech_spec.md)
- 선행: M6-7, M4-7, E5
- 위치: `server/adapters/live/livekit.ts` (제안)
- 작업: 토큰, 방 생성과 자동 녹화, 참가자 내보내기, 방에 메시지 보내기, 웹훅 검증. **녹화 파일을 Supabase Storage에 받을 수 있는지 먼저 확인한다.** 안 되면 다른 S3 호환 저장소를 쓴다.
- 완료 기준: 브라우저에서 송출하고 다른 기기에서 본다. 녹화가 Mux의 DRM 녹화본이 된다. 테스트 시청자 300명 이상에서 끊기지 않는다.
- 검증: 부하 시험과 직접 확인
- 막힘: E5

### M7. 매출과 운영

### M7-1: 매출 집계를 본다
- Status: pending
- 참조: SETL-6, SETL-7(P1), STUDIO-10(P1) · US-A-6, US-T-13 · SCR-A-6, SCR-T-9 · 목업 [SCR-A-6](mockups/admin.html#SCR-A-6), [SCR-T-9](mockups/studio.html#SCR-T-9) · [기술 명세 6.7](4_tech_spec.md)
- 선행: M3-8
- 위치: `server/modules/sales/`, `app/(admin)/admin/sales/`, `app/(studio)/studio/sales/`, `app/api/admin/sales.csv/` (제안)
- 작업: 기간·강의·강사별 집계, CSV. 강사는 자기 강의만.
- 완료 기준: US-A-6, US-T-13의 인수 조건. 결제 금액 = 정가 합계 − 얼리버드 할인 − 쿠폰 할인이 맞는다. 강사가 다른 강사의 매출을 볼 수 없다.
- 검증: `pnpm test`

### M7-2: 운영자가 실패 건을 보고 처리한다
- Status: pending
- 참조: ADMIN-6(P1), NFR-2, NFR-8 · US-A-5 · SCR-A-7, SCR-A-1 · 목업 [SCR-A-7](mockups/admin.html#SCR-A-7) (기본, 실패 없음), [SCR-A-1](mockups/admin.html#SCR-A-1)
- 선행: M3-10, M5-5
- 위치: `server/modules/admin/`, `server/schedules/`, `app/(admin)/admin/` (제안)
- 작업: 운영자 홈, 실패 건(환불 실패, 등록 없는 결제, 알림 실패, 오래 처리 중인 영상), 다시 시도, 처리 표시, 정합성 점검 작업, 운영자에게 급한 건 알리기.
- 완료 기준: US-A-5의 인수 조건. 일부러 어긋나게 만든 데이터가 실패 건에 나온다.
- 검증: `pnpm test`

### M7-3: 변경 기록을 본다
- Status: pending
- 참조: ADMIN-5 · US-A-7 · SCR-A-8 · 목업 [SCR-A-8](mockups/admin.html#SCR-A-8)
- 선행: M3-10
- 위치: `app/(admin)/admin/audit/` (제안)
- 작업: 기록 목록과 필터. 읽기 전용.
- 완료 기준: US-A-7의 인수 조건. 지금까지 만든 운영자·강사 동작이 모두 기록돼 있는지 점검한다.
- 검증: `pnpm test`

### M7-4: 이전 기수를 복제한다 (P1)
- Status: pending
- 참조: STUDIO-9 · US-T-14
- 선행: M2-10
- 위치: `server/modules/courses/`, `server/workflows/` (제안)
- 작업: 강의 복제 작업. 소개, 커리큘럼, 레슨 본문, 첨부를 복사한다. 수강생, 진도, 질문, 라이브 일정, 쿠폰은 복사하지 않는다.
- 완료 기준: US-T-14의 인수 조건.
- 검증: `pnpm test`

### M8. 개강 준비

### M8-1: 접근성과 한국어 UI를 점검한다
- Status: pending
- 참조: [화면 문서 7.6, 7.7](3_user_flow_and_screens.md) · [프런트엔드 구조 8절](4_1_frontend_architecture.md)
- 선행: M6-6, M7-2
- 작업: 주요 화면의 자동 접근성 검사, 결제와 레슨 화면의 키보드 조작, 대비, 한국어 UI 점검, 문구 통일(상태 이름, 버튼).
- 완료 기준: 자동 검사의 오류가 없다. 결제를 키보드만으로 끝낼 수 있다.
- 검증: `pnpm test:e2e`, `pnpm check:ko`, 직접 확인

### M8-2: 목업과 대조한다
- Status: pending
- 참조: [화면 문서의 Mockup review record](3_user_flow_and_screens.md)
- 선행: M8-1
- 작업: 화면 40개의 상태 88개를 구현과 하나씩 대조한다. 다른 곳은 고치거나, 목업을 고쳐 운영자의 승인을 다시 받는다.
- 완료 기준: 대조표가 채워져 있고 남은 차이가 없다.
- 검증: 대조표

### M8-3: 보안을 점검한다
- Status: pending
- 참조: [기술 명세 10절](4_tech_spec.md)
- 선행: M7-2
- 작업: 권한 우회(레슨, 첨부, 재생 토큰, 라이브 입장, 스튜디오, 운영자), 웹훅 위조, 쿠폰 추측, 금액 변조, 요청 제한, 개인정보 노출(강사 화면, 로그, PostHog), 행 수준 보안.
- 완료 기준: 중요한 문제가 모두 해결됐다.
- 검증: 보안 리뷰 결과

### M8-4: 성능과 부하를 확인한다
- Status: pending
- 참조: NFR-1, NFR-6 · [백엔드 구조 11절](4_2_backend_architecture.md)
- 선행: M6-8
- 작업: 공개 페이지와 강의실의 표시 시간, 개강 직전의 동시 결제, 500명의 재생 신호.
- 완료 기준: 강의실 본문이 2초 안에 보인다(가정). 동시 결제에서 수량이 넘지 않는다.
- 검증: 부하 시험 결과

### M8-5: 백업에서 복구해 본다
- Status: pending
- 참조: NFR-9
- 선행: M0-2
- 작업: 운영 DB의 백업을 별도 프로젝트에 복구한다.
- 완료 기준: 복구한 DB로 앱이 뜬다.
- 검증: 직접 확인

### M8-6: 실제 강의를 넣는다
- Status: pending
- 선행: M2-10, E10
- 작업: 운영자가 첫 기수의 소개, 가격, 커리큘럼, 레슨, 라이브 일정, 약관을 넣는다.
- 완료 기준: 강의 소개 페이지가 공개돼 있다.
- 검증: 운영자 확인

### M8-7: 리허설을 한다
- Status: blocked
- 선행: M3-11, M4-7, M5-8, M6-8, M8-2, M8-3, M8-6
- 작업: 6절의 개강 체크리스트를 실제 서비스로 전부 돌린다.
- 완료 기준: 체크리스트가 모두 통과한다.
- 검증: 체크리스트
- 막힘: 외부 서비스의 실제 연동(E2, E4, E5, E8, E9)

### M8-8: 문제가 생겼을 때 할 일을 적어 둔다
- Status: pending
- 선행: M7-2
- 작업: 환불 실패, 라이브 끊김, 결제 오류, 알림 실패 때의 대응 순서를 문서로 쓴다. 라이브가 안 될 때 쓸 외부 화상회의 링크를 공지하는 방법을 포함한다.
- 완료 기준: 운영자가 읽고 따라 할 수 있다.
- 검증: 운영자 확인

## 6. 개강 체크리스트

M8-7에서 사람이 실제 서비스로 확인한다.

- [ ] 실제 카드와 간편결제로 결제하면 바로 강의실에 들어간다
- [ ] 얼리버드 가격과 쿠폰이 함께 적용되고, 마지막 한 자리에서 두 명이 결제하면 한 명만 그 가격으로 된다
- [ ] 결제 완료 알림톡이 온다. 알림톡을 막은 번호에는 문자가 온다
- [ ] 개강 전 환불은 전액, 개강 후 환불은 규정대로 계산되고 실제로 카드가 취소된다
- [ ] 환불하면 바로 강의실 접근이 닫힌다
- [ ] 크롬, 사파리, 엣지, iOS 사파리, 안드로이드 크롬에서 녹화본이 재생되고 워터마크가 보인다
- [ ] 다운로드 도구로 녹화본을 저장할 수 없다
- [ ] 두 번째 기기에서 재생하면 첫 기기가 멈춘다
- [ ] 강사가 브라우저에서 라이브를 열고, 300명 이상이 동시에 끊김 없이 본다
- [ ] 라이브 채팅에서 강사가 메시지를 지우고 수강생의 채팅을 막을 수 있다
- [ ] 라이브가 끝나면 녹화본이 레슨에 붙고, 공개하면 알림톡이 간다
- [ ] 질문에 답하면 질문자에게 알림톡이 간다
- [ ] 라이브 하루 전과 10분 전에 알림이 온다. 일정을 바꾸면 바뀐 시각에 온다
- [ ] 휴대폰 브라우저에서 결제, 레슨 열람, 녹화본 재생, 라이브 시청, 질문 작성이 된다
- [ ] 초대 링크로 강사가 되고, 그 강사가 만든 강의가 운영자 승인 뒤 판매된다
- [ ] 매출 집계의 숫자가 토스페이먼츠 화면의 결제·취소 금액과 맞는다
- [ ] 운영자 화면의 실패 건이 비어 있다
- [ ] 약관, 개인정보처리방침, 환불 규정, 사업자 정보가 사이트에 있다

## 7. 요구사항 추적

요구사항마다 스토리, 화면, 작업, 확인 방법을 잇는다. 설계는 [기술 명세 14절](4_tech_spec.md)의 대응표를 본다. "통합"은 `pnpm test`, "E2E"는 `pnpm test:e2e`, "수동"은 6절의 체크리스트다.

| 요구사항 | 스토리 | 화면 | 작업 | 확인 |
|---|---|---|---|---|
| AUTH-1 | US-V-3 | SCR-P-4 | M1-1, M1-2 | E2E, 수동 |
| AUTH-2, AUTH-3 | US-V-3 | SCR-P-5 | M1-3 | 통합, E2E |
| AUTH-4, AUTH-5 | US-S-15 | SCR-S-14 | M1-6 | 통합, E2E |
| AUTH-6 | US-S-14 | SCR-S-5, S-6 | M4-3, M4-4, M6-4 | 통합, 수동 |
| CAT-1, CAT-2 | US-V-1 | SCR-P-1, P-2 | M2-7 | E2E |
| CAT-3, CAT-4 | US-S-1 | SCR-P-2 | M2-7, M3-4 | 통합, E2E |
| CAT-5 | US-V-1 | SCR-P-2 | M2-7 | 수동 |
| CAT-6 | US-V-2 | SCR-P-3 | M2-7 | E2E |
| CAT-7 | US-S-1 | SCR-P-1, P-2 | M2-7 | 통합, E2E |
| PAY-1 | US-S-1 | SCR-S-1 | M3-4, M3-11 | 수동 |
| PAY-2, PAY-3, PAY-4 | US-S-1 | SCR-S-1, S-2 | M3-5 | 통합 |
| PAY-5 | US-S-1 | SCR-P-2, S-1 | M3-4 | 통합 |
| PAY-6, PAY-7 | US-S-2 | SCR-S-2, S-12 | M3-6 | E2E |
| PAY-8 | US-A-3 | SCR-A-4 | M3-10 | 통합 |
| PAY-9 | US-S-1, US-T-2 | SCR-T-2, S-1 | M2-3, M3-2 | 통합 |
| PAY-10 | US-S-16, US-T-15, US-A-8 | SCR-S-1, T-10, A-9 | M3-3, M3-4 | 통합, E2E |
| PAY-11, PAY-13 | US-S-16 | SCR-S-1 | M3-2, M3-4 | 통합 |
| PAY-12 | US-S-1, US-S-16 | SCR-S-1 | M3-5 | 통합 (동시 결제), 수동 |
| RFD-1, RFD-3, RFD-4 | US-S-12 | SCR-S-13 | M3-8 | 통합, 수동 |
| RFD-2, RFD-7 | US-S-12 | SCR-S-13, P-2, S-1 | M3-7 | 통합 |
| RFD-5 | US-A-4 | SCR-A-5 | M3-10 | 통합 |
| RFD-8 | US-S-12 | SCR-S-13 | M3-8 | 통합 |
| TERM-1, TERM-2 | US-S-13 | SCR-S-3, S-4 | M3-9 | 통합 |
| TERM-3 | US-S-13 | | M3-9, M5-6 | 통합 |
| TERM-4 | US-T-12 | SCR-T-8, A-4 | M3-9 | 통합 |
| LEARN-1, 4, 5, 6 | US-S-3, US-S-4 | SCR-S-3, S-4, S-5 | M2-8 | E2E |
| LEARN-2, LEARN-3 | US-S-4 | SCR-S-5 | M2-5 | 통합, E2E |
| LEARN-7 | US-S-5 | SCR-S-11 | M2-9 | 통합 |
| VOD-1, VOD-5 | US-S-7 | SCR-S-5 | M4-3 | 통합 |
| VOD-2 | US-S-7 | SCR-S-5 | M4-7 | 수동 |
| VOD-3, VOD-4, VOD-6 | US-S-7 | SCR-S-5 | M4-4 | E2E, 수동 |
| PROG-1, PROG-2 | US-S-8 | SCR-S-4, S-5 | M4-5, M6-4 | 통합 |
| PROG-3, PROG-4 | US-T-11 | SCR-T-8 | M4-6 | 통합 |
| PROG-5 | US-S-6, US-S-8 | SCR-S-6 | M6-4 | 통합 |
| LIVE-1, LIVE-9 | US-T-6 | SCR-T-3, S-3, S-4 | M6-2 | 통합, 수동 |
| LIVE-2 | US-T-7 | SCR-T-5 | M6-3, M6-8 | 수동 |
| LIVE-3, LIVE-7 | US-S-6 | SCR-S-6 | M6-4 | 통합 |
| LIVE-4 | US-S-6 | SCR-S-6 | M6-8 | 수동 (부하) |
| LIVE-5 | US-S-6, US-T-7 | SCR-S-6, T-5 | M6-5 | 통합, 수동 |
| LIVE-6 | US-T-8 | SCR-T-4 | M6-7 | 통합, 수동 |
| QNA-1 ~ QNA-6 | US-S-9, US-S-10 | SCR-S-7, S-8, S-9 | M5-2 | 통합, E2E |
| QNA-4, QNA-7 | US-T-9 | SCR-T-6 | M5-3 | E2E |
| NOTI-1, NOTI-2, NOTI-3 | 각 알림의 스토리 | [화면 문서 5절](3_user_flow_and_screens.md) | M5-5, M5-6, M5-8 | 통합, 수동 |
| NOTI-4 | US-S-15 | SCR-S-14 | M1-6, M5-5 | 통합 |
| NOTI-5 | US-S-11, US-T-10 | SCR-S-10, T-7 | M5-4 | 통합 |
| STUDIO-1 | US-T-1, US-A-1 | SCR-P-7, A-2 | M2-2 | 통합, E2E |
| STUDIO-2, STUDIO-8 | US-T-2 | SCR-T-2 | M2-3, M3-3 | 통합 |
| STUDIO-3 | US-T-3 | SCR-T-3 | M2-4 | E2E |
| STUDIO-4, STUDIO-5 | US-T-4 | SCR-T-4 | M2-6 | E2E |
| STUDIO-6 | US-T-8 | SCR-T-4 | M4-2 | 통합 |
| STUDIO-7 | US-T-5, US-A-2 | SCR-T-2, A-3 | M2-10 | 통합 |
| STUDIO-9 | US-T-14 | SCR-T-1 | M7-4 | 통합 |
| STUDIO-10 | US-T-13 | SCR-T-9 | M7-1 | 통합 |
| SETL-6, SETL-7 | US-A-6 | SCR-A-6 | M7-1 | 통합, 수동 |
| ADMIN-1 | US-A-1, US-A-2 | SCR-A-2, A-3 | M2-2, M2-10 | 통합 |
| ADMIN-2, ADMIN-3 | US-A-3, US-A-4 | SCR-A-4, A-5 | M3-10 | 통합 |
| ADMIN-4 | US-A-2 | SCR-A-3 | M2-10 | 통합 |
| ADMIN-5 | US-A-7 | SCR-A-8 | M0-9, M7-3 | 통합 |
| ADMIN-6 | US-A-5 | SCR-A-7, A-1 | M7-2 | 통합 |
| ADMIN-7 | US-A-8 | SCR-A-9 | M3-3 | 통합 |
| NFR-1 | | | M6-8, M8-4 | 수동 (부하) |
| NFR-2 | US-A-5 | SCR-A-7 | M3-5, M7-2 | 통합 |
| NFR-3 | | | M1-4, M2-8, M4-3, M6-4, M8-3 | 통합, E2E |
| NFR-4 | US-T-11 | SCR-T-8 | M4-6, M0-8 | 통합 |
| NFR-5 | | SCR-P-6 | M1-5, E10 | 수동 |
| NFR-6 | | | M8-4 | 수동 |
| NFR-7 | | | M4-7 | 수동 |
| NFR-8 | US-A-5 | SCR-A-7 | M0-8, M7-2 | 통합 |
| NFR-9 | | | M8-5 | 수동 |

PRD에서 없앤 요구사항(RFD-6, LIVE-8, SETL-1~5)에는 작업이 없다.

## 8. 위험과 남은 결정

### 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 토스페이먼츠 심사가 늦어진다 | 결제를 받을 수 없다 | E2를 가장 먼저 시작한다. M2-7 직후 판매 화면을 올린다. 첫 기수는 운영자 수동 등록(M3-10)으로 대체할 수 있다 |
| Mux DRM 승인이나 FairPlay 인증서가 늦어진다 | 녹화본을 DRM으로 보호하지 못한다 | 녹화본은 개강 후에 올라오므로 첫 녹화본 공개일까지 끝내면 된다. 그 전에는 토큰 재생과 워터마크로 운영한다 |
| Mux Player가 유지보수 모드다 | 플레이어를 바꿔야 할 수 있다 | M4-4에서 먼저 실험하고 정한다. 플레이어는 컴포넌트 하나 안에 가둔다 |
| LiveKit 녹화를 Supabase Storage에 받지 못한다 | 녹화 등록이 막힌다 | M6-8에서 먼저 확인한다. 다른 S3 호환 저장소를 쓴다 |
| 알림톡 템플릿이 반려된다 | 알림이 안 간다 | 문안을 정보성으로만 쓴다. 반려되면 문자로 보낸다. 공지 알림은 처음부터 문자 문안을 준비한다 |
| 라이브가 개강일에 끊긴다 | 첫 수업 실패 | M6-8 부하 시험, M8-7 리허설. 비상용 외부 화상회의 링크를 준비한다(M8-8) |
| 결제 확정의 잠금 때문에 결제가 밀린다 | 개강 직전 결제 지연 | M8-4에서 동시 결제를 시험한다. PG 호출에 짧은 제한 시간을 둔다 |
| 코딩 에이전트가 권한 확인을 빠뜨린다 | 유료 자료 유출 | 권한 판단을 `access` 한 곳에 둔다. 권한 없는 접근을 E2E로 고정한다. 돈·권한 작업은 운영자가 검토한다 |
| 카카오 비즈 앱 심사가 늦어진다 | 번호를 미리 채우지 못한다 | 수강생이 직접 입력한다. 기능은 그대로 동작한다 |
| Vercel Schedules가 Beta다 | 예약 작업이 불안정할 수 있다 | 같은 경로를 Cron Jobs로 부를 수 있게 만든다 |

### 운영자가 정해야 하는 것

구현을 시작하는 데는 막히지 않는다. 표의 작업을 하기 전에 정한다.

| 정할 것 | 필요한 작업 | 지금의 가정 |
|---|---|---|
| 정확한 개강일 | M8-6 | 2027년 1월 중 |
| 알림 목록과 시점 | M5-7 | PRD 4.11의 표 |
| 강의당 동시 접속 상한 | M8-4 | 500명 |
| 결제 기록 보관 기간, 녹화본 삭제 시점 | 개강 후 | 지우지 않는다 |
| PRD 9절의 가정 7개 (얼리버드와 쿠폰 동시 적용, 0원 등록, 강사의 매출 열람 등) | M3-2, M3-5, M7-1 | PRD의 가정대로 |

## 9. 실행 지시

구현을 맡은 에이전트는 이렇게 한다.

1. 1절의 순서로 문서를 읽는다. 목업을 브라우저로 열어 본다.
2. 5절에서 선행이 모두 끝난 `pending` 작업을 고른다. `Status`를 `in progress`로 바꾼다.
3. 참조한 스토리의 인수 조건을 테스트로 먼저 쓴다.
4. 구현한다. 화면은 목업의 해당 상태와 같게 만든다.
5. 2절의 완료 기준을 확인한다. 통과한 명령어와 직접 확인한 내용을 PR에 적는다. 돌리지 않은 검증을 통과했다고 쓰지 않는다.
6. `Status`를 `complete`로 바꾼다. `Status`만 바꾸는 것은 이 문서의 재검토가 필요 없다.
7. 계약(데이터 모델, 인터페이스, 오류 코드)을 바꿔야 하면 기술 명세를 함께 고친다. 화면을 목업과 다르게 만들어야 하면 멈추고 운영자에게 묻는다.
8. 8절의 "운영자가 정해야 하는 것"을 만나면 가정으로 넘어가지 말고 묻는다.
