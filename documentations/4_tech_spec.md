# DoClass 기술 명세

> 초안 v2 · 2026-12-07
> 기준: [PRD v3](1_product_requirements_document.md), [유저 스토리 v2](2_user_stories.md), [화면 문서 v2](3_user_flow_and_screens.md), 승인된 목업 M2 ([mockups/index.html](mockups/index.html), 2026-12-07 승인).
> 세부 구조는 [4_1_frontend_architecture.md](4_1_frontend_architecture.md)와 [4_2_backend_architecture.md](4_2_backend_architecture.md)로 나눈다.

**표기**

- **확정**: 사용자가 정했거나 확인한 것
- **위임**: 사용자가 작성자에게 맡긴 것. 근거를 함께 적는다
- **가정**: 작성자가 정한 기술 세부. 구현 중 확인할 방법을 적는다
- 외부 서비스의 사실은 2026-12-07에 공식 문서로 확인했다. 출처는 12절에 있다. 구현할 때는 설치된 버전의 문서를 다시 본다.

## 1. 설계 원칙

1. **하나의 Next.js 앱으로 만든다.** 화면과 서버를 한 저장소, 한 배포로 둔다. 운영자 한 명이 코딩 에이전트와 함께 만들고 운영하기에 가장 단순하다.
2. **외부 서비스는 어댑터 뒤에 둔다.** 결제, 영상, 라이브, 알림은 앱이 정의한 인터페이스로만 부른다. 가짜 구현으로 먼저 개발하고, 서비스를 바꿔도 나머지 코드는 그대로다.
3. **돈과 권한은 서버가 판단한다.** 가격, 할인, 환불 금액, 접근 권한은 서버가 DB를 보고 계산한다. 브라우저가 보낸 값은 믿지 않는다.
4. **외부 통지는 여러 번 와도 한 번만 처리한다.**
5. **오래 걸리거나 실패할 수 있는 일은 요청 밖에서 한다.** 환불, 알림 발송, 녹화 등록은 재시도되는 백그라운드 작업이다.
6. **상태는 DB가 기준이다.** 어긋나면 운영자 화면의 실패 건에 드러낸다(NFR-2).
7. **서비스 수를 줄인다.** 운영자 한 명이 관리한다. 같은 일을 할 수 있으면 이미 쓰는 서비스에 맡긴다.

## 2. 기술 스택

### 2.1 스택을 정한 과정

- 운영자는 개발 경험이 있고, 코딩 에이전트로 만들며, 직접 운영한다. Vercel과 PostHog를 이미 쓰고 있다.
- 첫 기수는 강의당 100명 이상, 설계 상한은 500명이다(가정). 이 규모에서는 관리형 서비스로 충분하다.
- 2026-12-07에 세 가지를 물었다: DB와 로그인, 화면 부품의 바탕, 분석과 오류 도구.

| 영역 | 선택 | 상태 | 이유와 감수하는 것 |
|---|---|---|---|
| 프레임워크 | Next.js 16 (App Router), TypeScript | 확정 (2026-11-25) | |
| 배포 | Vercel (Pro), Node.js 22 이상 | 확정 | PostHog 서버 SDK가 Node 22 이상을 요구한다 |
| DB · 로그인 · 파일 | **Supabase** (PostgreSQL, Auth, Storage) | 위임 ("알아서 정해 줘") | 카카오·구글 로그인이 기본 제공이고, DB·로그인·파일을 한 곳에서 관리한다. Vercel Marketplace로 연결하면 환경 변수가 자동으로 들어온다. 감수: 로그인 방식이 Supabase에 묶이고, Pro 플랜(월 25달러부터)이 필요하다 |
| DB 접근 | Drizzle ORM + postgres.js | 가정 | 결제와 환불에 트랜잭션과 행 잠금이 필요하다. 타입이 스키마에서 나온다 |
| 화면 부품 | **shadcn/ui + Tailwind CSS v4**, 승인된 목업의 치수(원티드 Montage 값) | 확정 ("shadcn/ui + Montage 치수") | 부품 코드가 저장소에 있어 자유롭게 고친다. 코딩 에이전트가 잘 다룬다. 감수: Montage 값을 토큰으로 옮겨 적어야 한다 |
| 결제 | 토스페이먼츠 직연동 | 확정 (2026-11-25) | [6_vendor_decisions.md](6_vendor_decisions.md) |
| 녹화본 | Mux (DRM) | 확정 (2026-11-25) | 워터마크와 한 기기 제한은 직접 만든다 |
| 라이브와 채팅 | LiveKit Cloud | 확정 (2026-11-25) | |
| 알림 | 솔라피 (알림톡 + 문자 대체) | 확정 (2026-11-25) | |
| 분석과 오류 | **PostHog** | 확정 ("PostHog") | 이미 쓰는 도구. 사용 현황과 오류 추적을 한 곳에서 본다 |
| 백그라운드 작업 | Vercel Workflows | 가정 | 여러 단계 작업이 오류와 배포를 넘어 이어진다 |
| 예약 작업 | Vercel Schedules (Beta) | 가정 | Cron Jobs는 레거시가 됐다. Beta라서 문제가 생기면 같은 경로를 Cron Jobs로 부른다 |
| 테스트 | Vitest, Playwright | 가정 | |
| 패키지 관리 | pnpm | 가정 | |

**쓰지 않기로 한 것**

- **Redis**: 한 기기 재생 제한에 쓰려던 것을 PostgreSQL의 표 하나로 바꿨다. 재생 신호는 동시 시청자 500명, 30초 주기면 초당 17건 정도라 DB로 충분하다. 서비스가 하나 줄어든다.
- **별도 검색 서비스**: 강의 안 검색은 PostgreSQL로 한다.
- **Montage 패키지 설치**: 화면 부품은 shadcn/ui로 만들고 Montage는 치수만 따른다.

**검토한 대안**

| 대안 | 고르지 않은 이유 |
|---|---|
| DB는 Neon, 로그인은 앱 안 라이브러리 | 한 서비스에 덜 묶이지만, 로그인·세션 코드를 직접 관리하고 파일 저장소를 따로 붙여야 한다. 운영자 한 명에게는 관리할 것이 늘어난다 |
| 원티드 Montage 라이브러리 | 목업과 가장 비슷하게 나오지만, 강조색 변경 같은 수정 범위가 라이브러리에 달려 있다 |

### 2.2 시작 틀 (스타터)

| 후보 | 출처 | 포함된 것 | 판단 |
|---|---|---|---|
| **Vercel Supabase Starter** | vercel.com/templates/next.js/supabase, 저장소 `vercel/next.js`의 `examples/with-supabase` | App Router, TypeScript, Tailwind, shadcn/ui, `@supabase/ssr` 쿠키 로그인, 비밀번호 로그인 화면 | **선택.** 고른 스택과 그대로 맞는다 |
| `create-next-app` + 직접 구성 | nextjs.org | 빈 Next.js | Supabase 연결과 shadcn 설정을 직접 해야 한다 |

- 확인일 2026-12-07. 템플릿 페이지에 라이선스가 적혀 있지 않다. 저장소(`vercel/next.js`)의 라이선스를 구현 첫 작업에서 확인한다.
- **고칠 것**: 비밀번호 로그인 화면을 지우고 카카오·구글 로그인으로 바꾼다. `middleware.ts`가 있으면 `proxy.ts`로 바꾼다. 디자인 토큰을 목업 값으로 바꾼다. Drizzle을 추가한다.
- 스타터의 기능이 요구사항이 되지는 않는다. 쓰지 않는 예제 페이지는 지운다.

## 3. 시스템 구성

```mermaid
flowchart LR
  B["브라우저<br/>수강생 · 강사 · 운영자"]
  subgraph V["Vercel"]
    N["Next.js 앱<br/>페이지 · 서버 액션 · API"]
    W["Workflows<br/>환불 · 알림 · 녹화 등록"]
    S["Schedules<br/>만료 · 알림 예약 · 정리"]
  end
  subgraph SB["Supabase"]
    DB[("PostgreSQL")]
    AU["Auth<br/>카카오 · 구글"]
    ST["Storage<br/>첨부 · 이미지 · 녹화 임시 파일"]
  end
  PG["토스페이먼츠"]
  MX["Mux<br/>DRM 녹화본"]
  LK["LiveKit Cloud<br/>라이브 · 채팅 · 녹화"]
  SO["솔라피<br/>알림톡 · 문자"]
  PH["PostHog"]

  B --> N
  B -- "로그인" --> AU
  B -- "재생 (토큰)" --> MX
  B -- "송출·시청·채팅 (토큰)" --> LK
  B -- "결제창" --> PG
  B -- "파일 직접 업로드" --> ST
  B -- "영상 직접 업로드" --> MX
  N --> DB
  N --> W
  S --> W
  W --> DB
  W --> PG
  W --> SO
  W --> MX
  LK -- "녹화 파일" --> ST
  PG -- "웹훅" --> N
  MX -- "웹훅" --> N
  LK -- "웹훅" --> N
  SO -- "웹훅" --> N
  N --> PH
  B --> PH
```

영상과 라이브의 데이터는 브라우저와 외부 서비스 사이를 직접 오간다. 앱 서버는 "누가 볼 수 있는가"를 판단해 짧은 수명의 토큰만 발급한다. Vercel Functions의 요청 본문은 4.5MB까지라서 영상과 첨부는 브라우저에서 직접 올린다.

## 4. 데이터 모델

- 금액은 원 단위 정수(`integer`)다. 시각은 `timestamptz`로 UTC에 저장하고 화면에서 한국 시간으로 보여 준다.
- 모든 표에 `id uuid`(기본 키), `created_at`, `updated_at`이 있다. 아래 표에서는 생략한다.
- 사용자 계정 자체는 Supabase Auth(`auth.users`)가 가진다. 앱의 표는 그 ID를 참조한다.
- 앱의 표는 서버에서만 접근한다. 브라우저가 Supabase로 직접 읽고 쓰지 못하도록 모든 표에 행 수준 보안을 켜고 허용 정책을 두지 않는다.
- `?`는 비어 있을 수 있는 열이다.

```mermaid
erDiagram
  profiles ||--o| instructors : ""
  instructors ||--o{ courses : "소유"
  courses ||--o{ chapters : ""
  chapters ||--o{ lessons : ""
  lessons ||--o| videos : ""
  lessons ||--o| live_sessions : ""
  lessons ||--o{ lesson_files : ""
  courses ||--o{ coupon_courses : ""
  coupons ||--o{ coupon_courses : ""
  profiles ||--o{ enrollments : ""
  courses ||--o{ enrollments : ""
  enrollments ||--o| payments : ""
  payments ||--o{ refunds : ""
  coupons ||--o{ coupon_redemptions : ""
  payments ||--o| coupon_redemptions : ""
  profiles ||--o{ lesson_progress : ""
  live_sessions ||--o{ live_attendances : ""
  courses ||--o{ questions : ""
  questions ||--o{ answers : ""
  courses ||--o{ notices : ""
  profiles ||--o{ notifications : ""
```

| 표 | 열 | 지켜야 하는 것 |
|---|---|---|
| `profiles` | `user_id uuid`(auth.users, 유일), `name text`, `email text`, `phone text?`, `is_admin boolean`, `signup_completed_at timestamptz?`, `deleted_at timestamptz?` | `phone`은 `01012345678` 형식으로 저장. 가입을 마치려면 이름, 번호, 필수 동의가 있어야 한다 |
| `consents` | `user_id`, `kind text`(terms / privacy / alimtalk), `version text`, `agreed_at timestamptz` | |
| `instructors` | `user_id`(유일), `bio text`, `status text`(active / revoked), `revoked_at?` | 운영자 본인도 한 줄을 가진다 |
| `instructor_invites` | `code text`(유일), `created_by`, `expires_at`, `accepted_by?`, `accepted_at?`, `canceled_at?` | 한 번만 수락된다. 수락은 한 트랜잭션에서 `accepted_by`를 채우고 `instructors`를 만든다 |
| `courses` | `instructor_id`, `slug text`(유일), `title`, `summary`, `description text`, `cover_path text?`, `list_price int`, `early_price int?`, `early_ends_at timestamptz?`, `early_quota int?`, `enroll_starts_at`, `enroll_ends_at`, `capacity int?`, `starts_at`, `ends_at`, `refund_policy text`(prorated / tiered / full_within_days), `refund_days int?`, `status text`(draft / in_review / rejected / on_sale / paused / hidden), `review_note text?` | `early_price < list_price`. `early_price`가 있으면 `early_ends_at`과 `early_quota` 중 하나 이상이 있다 |
| `chapters` | `course_id`, `position int`, `title` | |
| `lessons` | `chapter_id`, `position int`, `title`, `body_md text`, `status text`(draft / published), `publish_at timestamptz?`, `is_preview boolean`, `search tsvector`, `deleted_at?` | 수강생에게는 `published`이고 `publish_at`이 지난 것만 보인다 |
| `lesson_files` | `lesson_id`, `name`, `storage_path`, `size_bytes bigint` | 비공개 버킷 |
| `videos` | `lesson_id`(유일), `mux_asset_id text?`, `mux_playback_id text?`, `mux_upload_id text?`, `duration_sec int?`, `status text`(uploading / processing / ready / failed), `is_public boolean`, `source text`(upload / live) | |
| `live_sessions` | `lesson_id`(유일), `scheduled_at`, `duration_min int`, `room_name text?`, `egress_id text?`, `status text`(scheduled / live / ended / canceled), `started_at?`, `ended_at?` | |
| `live_attendances` | `live_session_id`, `user_id`, `joined_at` | (라이브, 사용자)에 하나 |
| `coupons` | `code text`(유일, 대문자), `discount_type text`(amount / percent), `discount_value int`, `starts_at`, `ends_at`, `max_redemptions int`, `redeemed_count int`, `created_by`, `stopped_at?` | `percent`는 1~100. `redeemed_count <= max_redemptions` |
| `coupon_courses` | `coupon_id`, `course_id` | 쿠폰이 쓸 수 있는 강의. 강사가 만든 쿠폰은 자기 강의만 |
| `coupon_redemptions` | `coupon_id`, `user_id`, `payment_id`(유일) | (쿠폰, 사용자)에 하나 |
| `enrollments` | `user_id`, `course_id`, `status text`(active / refunded / ended), `source text`(payment / admin / free), `starts_at`, `expires_at`, `refund_policy text`, `refund_days int?` | (사용자, 강의)에 `active`는 하나. 환불 규정은 등록 시점의 값을 복사한다 |
| `payments` | `enrollment_id?`, `user_id`, `course_id`, `order_id text`(유일), `list_price int`, `early_discount int`, `coupon_discount int`, `amount int`, `used_early_bird boolean`, `status text`(pending / paid / failed / partially_refunded / refunded), `toss_payment_key text?`, `method text?`, `receipt_url text?`, `paid_at?` | `amount = list_price − early_discount − coupon_discount`, `amount >= 0` |
| `refunds` | `payment_id`, `amount int`, `kind text`(auto / manual), `reason text?`, `status text`(requested / done / failed), `toss_cancel_key text?`, `requested_by`, `attempts int` | 환불 합계는 결제 금액을 넘지 않는다. `manual`은 `reason`이 있어야 한다 |
| `lesson_progress` | `user_id`, `lesson_id`, `completed_at?`, `completed_by text?`(video / live / manual), `position_sec int`, `watched_ratio numeric` | (사용자, 레슨)에 하나 |
| `playback_sessions` | `user_id`(유일), `session_id uuid`, `target text`, `last_seen_at` | 사용자당 한 줄. 새 재생이 덮어쓴다 |
| `questions` | `course_id`, `lesson_id?`, `author_id`, `title`, `body_md`, `resolved_at?`, `search tsvector`, `deleted_at?` | |
| `answers` | `question_id`, `author_id`, `body_md`, `by_instructor boolean`, `deleted_at?` | |
| `notices` | `course_id`, `author_id`, `title`, `body_md`, `published_at` | |
| `chat_messages` | `live_session_id`, `user_id`, `body text`, `deleted_at?` | 라이브 채팅 기록 |
| `chat_mutes` | `live_session_id`, `user_id`, `muted_by` | |
| `notifications` | `user_id`, `kind text`, `dedupe_key text`(유일), `payload jsonb`, `status text`(scheduled / sent / fallback_sent / failed / canceled), `send_at`, `sent_at?`, `provider_message_id text?`, `error text?` | |
| `notification_prefs` | `user_id`, `kind`, `enabled boolean` | 결제·환불 알림은 끌 수 없다 |
| `webhook_events` | `source text`, `event_id text`, `payload jsonb`, `processed_at?` | (출처, 이벤트 ID)는 유일 |
| `audit_logs` | `actor_id`, `action text`, `target_type`, `target_id`, `before jsonb?`, `after jsonb?`, `reason text?` | 추가만 한다 |

없앤 것(PRD v3): 강사별 정산 표(`settlements`, `settlement_items`), 강사 수수료율, 정산 계좌.

## 5. 권한 모델

접근 판단은 `access` 모듈 한 곳에 둔다. 페이지, 서버 액션, API, 토큰 발급이 모두 같은 함수를 부른다.

| 함수 | 참이 되는 조건 |
|---|---|
| `canViewCourseContent(user, course)` | 운영자이거나, 그 강의의 활동 중인 강사이거나, `enrollments`에 `active`이고 `expires_at > now`인 등록이 있다 |
| `canViewLesson(user, lesson)` | 위 조건을 만족하고 레슨이 공개 상태이며 공개 시각이 지났다. 맛보기 레슨은 누구나 본다. 강사와 운영자는 초안도 본다 |
| `canManageCourse(user, course)` | 운영자이거나, `instructors.status = active`이고 그 강의의 소유자다 |
| `canPublishCourse(user)` | 운영자다 |
| `isAdmin(user)` | `profiles.is_admin` |

- 역할과 등록은 요청마다 DB에서 읽는다. 로그인 토큰에 넣어 두지 않는다. 그래야 환불이나 자격 회수가 바로 반영된다.
- Supabase의 로그인 토큰은 만료 전까지 유효하다. 그래서 토큰은 "누구인가"만 증명하고, "무엇을 할 수 있는가"는 항상 DB로 판단한다.

## 6. 핵심 흐름

### 6.1 결제 금액 계산 (PAY-9~13)

`pricing.quote(course, user, couponCode?, now)` — 순수 계산과 조회. 결제 화면 표시와 주문 생성이 같은 함수를 쓴다.

1. 얼리버드가 유효한가: `early_price`가 있고, `early_ends_at`이 없거나 지나지 않았고, `early_quota`가 없거나 얼리버드로 결제된 수(`payments.used_early_bird`이고 `paid` 이상인 수)가 그보다 적다.
2. 적용 가격 = 유효하면 `early_price`, 아니면 `list_price`. `early_discount = list_price − 적용 가격`.
3. 쿠폰이 있으면 확인한다: 코드가 있고, 중지되지 않았고, 기간 안이고, `redeemed_count < max_redemptions`이고, 이 강의에 쓸 수 있고, 이 사용자가 쓴 적이 없다. 아니면 이유 코드를 돌려준다.
4. `coupon_discount` = 정액이면 `min(값, 적용 가격)`, 정률이면 `floor(적용 가격 × 값 / 100)`.
5. `amount = 적용 가격 − coupon_discount`.

| 이유 코드 | 화면 문구 |
|---|---|
| `COUPON_NOT_FOUND` | 쿠폰 코드를 다시 확인해 주세요 |
| `COUPON_EXPIRED` | 쿠폰 사용 기간이 지났어요 |
| `COUPON_NOT_STARTED` | 아직 쓸 수 없는 쿠폰이에요 |
| `COUPON_EXHAUSTED` | 쿠폰이 모두 사용됐어요 |
| `COUPON_NOT_FOR_COURSE` | 이 강의에는 쓸 수 없는 쿠폰이에요 |
| `COUPON_ALREADY_USED` | 이미 사용한 쿠폰이에요 |
| `COUPON_STOPPED` | 지금은 쓸 수 없는 쿠폰이에요 |

### 6.2 결제와 등록 (PAY-2~5, PAY-12)

```mermaid
sequenceDiagram
  participant U as 브라우저
  participant A as 앱 서버
  participant D as DB
  participant P as 토스페이먼츠
  U->>A: 주문 만들기 (강의, 쿠폰 코드)
  A->>D: 가입 완료, 모집 기간, 정원, 중복 등록 확인
  A->>A: pricing.quote로 금액 계산
  A->>D: payments(pending) 저장 (금액 내역 포함)
  alt 금액이 0원
    A->>D: 한 트랜잭션: 수량 확인, 쿠폰 사용 기록, 등록 생성
    A-->>U: 결제 완료 화면
  else 금액이 0원보다 큼
    A-->>U: 주문 번호, 금액
    U->>P: 결제창에서 결제
    P-->>U: 성공 주소로 이동 (paymentKey, orderId, amount)
    U->>A: 승인 요청
    A->>D: 주문을 잠그고 읽기
    A->>D: 수량 확정 (얼리버드, 쿠폰, 정원)
    alt 수량이 소진됨
      A-->>U: 바뀐 금액으로 다시 표시 (PG 승인 호출 안 함)
    else 수량 확보
      A->>P: POST /v1/payments/confirm (금액 검증)
      P-->>A: 승인
      A->>D: 한 트랜잭션: payments(paid), 쿠폰 사용 기록, 등록 생성
      A-->>U: 결제 완료 화면
    end
  end
  P->>A: 웹훅 PAYMENT_STATUS_CHANGED
  A->>D: 이미 처리됐으면 건너뜀, 아니면 같은 확정 함수
```

- **수량을 먼저 잡고 PG 승인을 부른다.** 토스페이먼츠는 결제창 인증 뒤 서버가 승인을 불러야 결제가 끝난다. 그래서 얼리버드·쿠폰·정원을 DB에서 먼저 확정하고(행 잠금), 확보되면 승인한다. 승인이 실패하면 잡은 수량을 되돌린다.
- 승인 요청과 웹훅은 같은 함수를 부르고 주문 번호로 한 번만 처리된다.
- 토스페이먼츠의 승인은 인증 후 10분 안에 불러야 한다. 지난 주문은 실패로 처리한다.
- 등록을 만들 때 그 시점의 환불 규정을 복사한다(RFD-7).
- 국내 결제의 취소는 웹훅이 오지 않으므로 취소 API의 응답으로 확정한다.

### 6.3 환불 (RFD-1~8)

`refunds.quote(enrollment, payment, lives, now)` — 순수 계산. 화면에 보여 주는 값과 실제 환불 금액이 같은 함수에서 나온다. 기준 금액은 `payments.amount`(실제 결제 금액)에서 이미 환불한 금액을 뺀 값이다.

| 방식 | 개강 후 계산 |
|---|---|
| `prorated` | `floor(기준 금액 × (전체 라이브 수 − 진행된 라이브 수) / 전체 라이브 수)` |
| `tiered` | 진행률이 1/3 미만이면 `floor(기준 금액 × 2/3)`, 1/2 미만이면 `floor(기준 금액 / 2)`, 그 이상이면 0 |
| `full_within_days` | 개강 후 `refund_days`일이 지나기 전이면 전액, 아니면 0 |

- 개강 전은 모든 방식에서 전액이다.
- "진행된 라이브 수"는 취소되지 않은 라이브 중 `scheduled_at <= now`인 수다.
- 환불 작업: `refunds(requested)` 저장 → 토스페이먼츠 취소 API 호출(`cancelAmount`, 멱등 키는 환불 ID) → 성공하면 한 트랜잭션에서 `refunds(done)`, `payments` 상태, `enrollments(refunded)`, 예약 알림 취소 → 환불 완료 알림.
- 실패하면 재시도하고, 끝내 실패하면 `refunds(failed)`로 두고 등록은 유지한다. 실패 건 화면에 나온다.
- 쓴 쿠폰은 되돌리지 않는다. 얼리버드 수량도 다시 열지 않는다(가정).

### 6.4 녹화본 재생과 한 기기 제한 (VOD-1~5, AUTH-6)

1. 레슨 화면이 서버에 재생 토큰을 요청한다.
2. 서버가 권한을 확인하고 `playback_sessions`에 사용자의 줄을 새 `session_id`로 덮어쓴다.
3. 서버가 Mux 토큰 두 개를 만든다: 재생 토큰과 DRM 라이선스 토큰. 수명은 짧게 둔다(가정: 10분). 워터마크 문구(가려진 이메일, 휴대폰 뒷자리)도 함께 돌려준다.
4. 플레이어가 30초마다(가정) 서버에 신호를 보낸다. 서버는 `session_id`가 현재 값인지 답하고 재생 위치를 저장한다.
5. 현재 세션이 아니면 플레이어가 멈추고 "다른 기기에서 재생하고 있어요"를 보여 준다. "여기서 보기"를 누르면 2번부터 다시 한다.
6. 토큰 수명이 짧으므로 신호를 무시하는 플레이어도 곧 새 토큰을 받지 못한다.

- 워터마크는 Mux가 지원하지 않으므로 플레이어 위에 겹쳐 그린다. 전체 화면에서도 보이도록 플레이어 영역 전체를 전체 화면으로 만든다. 화면 녹화까지 막지는 못하고, 유출됐을 때 누구의 계정인지 알 수 있게 하는 장치다.
- 시청 비율이 80%를 넘으면 `lesson_progress`를 `video`로 완료 처리한다(PROG-1).

### 6.5 라이브 (LIVE-1~9, PROG-5)

```mermaid
stateDiagram-v2
  [*] --> scheduled: 강사가 일정 설정
  scheduled --> live: 강사가 송출 시작 (방 생성, 자동 녹화)
  live --> ended: 강사가 종료 또는 room_finished
  ended --> 녹화등록: egress_ended
  녹화등록 --> 비공개녹화본: Mux 처리 완료
  비공개녹화본 --> 공개녹화본: 강사가 공개
  scheduled --> canceled
```

- **토큰**: 강사에게는 송출 권한, 수강생에게는 구독만 되는 토큰을 준다. LiveKit은 적지 않은 권한을 허용으로 보므로 수강생 토큰에 `canPublish: false`, `canPublishData: false`를 명시한다. 수명은 10분 이하로 둔다.
- **출석**: 시청 토큰을 발급할 때 `live_attendances`에 기록하고, 그 레슨을 `live`로 완료 처리한다.
- **한 기기 제한**: 같은 사용자가 다른 기기에서 입장하면 서버가 이전 참가자를 `removeParticipant`로 내보낸다.
- **채팅**: 수강생은 서버 액션으로 메시지를 보낸다. 서버가 차단 여부를 확인하고 `chat_messages`에 저장한 뒤 LiveKit으로 방에 보낸다. 삭제는 서버가 삭제 이벤트를 방에 보낸다. 수강생은 방에 직접 데이터를 보낼 수 없다.
- **녹화**: 방을 만들 때 자동 녹화를 켠다. 파일 출력은 3시간 한도가 있으므로 수업이 그보다 길 수 있으면 HLS 조각 출력(12시간)으로 받는다(가정: 수업은 3시간 이하이므로 MP4).
- **녹화 등록**: `egress_ended` 통지 → 녹화 파일의 짧은 수명 주소를 만든다 → Mux에 그 주소로 영상을 만든다(DRM 정책) → `videos(processing, source = live, is_public = false)` → Mux의 `video.asset.ready`로 `ready`.
- LiveKit 웹훅은 전달이 보장되지 않는다. 예약 작업이 끝났어야 할 라이브와 처리 중인 녹화를 주기적으로 LiveKit과 Mux에 물어 맞춘다.

### 6.6 알림 (NOTI-1~5)

1. 알림을 보낼 일이 생기면 `notifications`에 한 줄을 넣는다. `dedupe_key`(예: `live-10m:{라이브 ID}:{사용자 ID}`)가 같으면 넣지 않는다.
2. 즉시 알림은 바로, 예약 알림은 `send_at`에 발송 작업이 돈다.
3. 발송 전에 수신 설정과 등록 상태를 다시 확인한다.
4. 솔라피로 알림톡을 보낸다. 솔라피는 알림톡이 실패하면 문자로 대신 보낸다(기본 켜짐). 결과는 웹훅으로 받아 `sent` 또는 `fallback_sent`, `failed`로 기록한다. 웹훅을 놓칠 수 있으므로 오래 `scheduled`인 건은 조회로 맞춘다.
5. 일정이 바뀌면 아직 보내지 않은 예약 알림을 `canceled`로 바꾸고 새로 만든다.

알림 종류마다 솔라피에 등록한 템플릿 ID와 변수 이름을 코드에 표로 둔다.

### 6.7 매출 집계 (SETL-6, SETL-7)

`payments`와 `refunds`를 기간과 강의(또는 강사)로 묶는 조회다. 별도 표를 만들지 않는다.

| 값 | 계산 |
|---|---|
| 결제 건수, 정가 합계, 얼리버드 할인, 쿠폰 할인, 결제 금액 | 기간 안에 `paid_at`이 있는 결제의 합 |
| 환불 건수와 금액 | 기간 안에 완료된 `refunds`의 합 |
| 순매출 | 결제 금액 − 환불 금액 |

PG 수수료와 강사료는 계산하지 않는다.

## 7. 인터페이스

### 7.1 서버 액션 (화면에서 부르는 쓰기)

모든 서버 액션은 `{ ok: true, data } | { ok: false, code, message, fields? }`를 돌려준다. 입력은 스키마로 검증하고, 세션과 권한을 서버에서 확인한다.

| 액션 | 입력 | 결과 | 주요 오류 코드 |
|---|---|---|---|
| `completeSignup` | 이름, 휴대폰 번호, 동의 3종 | 프로필 | `INVALID_PHONE`, `CONSENT_REQUIRED` |
| `quoteCheckout` | 강의 ID, 쿠폰 코드? | 금액 내역, 쿠폰 결과 | 6.1의 쿠폰 코드, `ENROLL_CLOSED`, `COURSE_FULL`, `ALREADY_ENROLLED` |
| `createOrder` | 강의 ID, 쿠폰 코드? | 주문 번호, 금액 (0원이면 등록 완료) | 위와 같음, `SIGNUP_INCOMPLETE` |
| `confirmPayment` | 주문 번호, paymentKey, 금액 | 등록 | `PRICE_CHANGED`(바뀐 금액 포함), `AMOUNT_MISMATCH`, `PAYMENT_FAILED` |
| `quoteRefund` | 결제 ID | 환불 금액, 근거 | `NOT_REFUNDABLE`(이유 포함) |
| `requestRefund` | 결제 ID | 환불 상태 | `NOT_REFUNDABLE`, `REFUND_IN_PROGRESS` |
| `setLessonComplete` | 레슨 ID, 완료 여부 | 진도 | `FORBIDDEN` |
| `createQuestion` / `createAnswer` / `resolveQuestion` / `deletePost` | 본문 등 | 글 | `FORBIDDEN` |
| `sendChatMessage` | 라이브 ID, 본문 | 메시지 | `CHAT_MUTED`, `LIVE_NOT_RUNNING` |
| `acceptInstructorInvite` | 초대 코드 | 강사 | `INVITE_USED`, `INVITE_EXPIRED`, `INVITE_CANCELED` |
| `saveCourse` / `submitCourseForReview` | 강의 설정 | 강의 | `EARLY_PRICE_TOO_HIGH`, `MISSING_FIELDS`(빠진 항목 목록) |
| `saveLesson` / `reorderCurriculum` / `publishVideo` | | | `FORBIDDEN` |
| `createCoupon` / `stopCoupon` | 쿠폰 설정 | 쿠폰 | `COUPON_CODE_TAKEN`, `FORBIDDEN` |
| `scheduleLive` / `startLive` / `endLive` / `moderateChat` | | 토큰 또는 상태 | `FORBIDDEN`, `LIVE_ALREADY_ENDED` |
| `postNotice` | 제목, 본문 | 공지 | `FORBIDDEN` |
| `createInstructorInvite` / `cancelInvite` / `revokeInstructor` | | | `FORBIDDEN` |
| `reviewCourse` | 강의 ID, 승인 또는 반려, 사유? | 강의 | `REASON_REQUIRED` |
| `adminGrantEnrollment` / `adminEndEnrollment` / `extendEnrollment` | | 등록 | `FORBIDDEN` |
| `adminManualRefund` | 결제 ID, 금액, 사유 | 환불 상태 | `AMOUNT_EXCEEDS_PAID`, `REASON_REQUIRED` |

### 7.2 API 라우트

| 경로 | 용도 | 인증 |
|---|---|---|
| `POST /api/webhooks/toss` | 결제 상태 통지 | `tosspayments-webhook-signature` 검증. 10초 안에 200 |
| `POST /api/webhooks/mux` | 업로드로 영상 생성, 영상 준비 완료 | Mux 서명 검증 |
| `POST /api/webhooks/livekit` | 방 종료, 녹화 종료 | LiveKit `WebhookReceiver`로 원본 본문 검증 |
| `POST /api/webhooks/solapi` | 발송 결과 | `X-Solapi-Signature` 검증 |
| `POST /api/playback/token` | 녹화본·라이브 재생 토큰 | 세션 |
| `POST /api/playback/heartbeat` | 재생 신호 | 세션 |
| `POST /api/uploads/video` | Mux 직접 업로드 주소 | 세션 (강사) |
| `POST /api/uploads/file` | Storage 업로드 주소 | 세션 |
| `GET /api/files/[id]` | 첨부 내려받기 (권한 확인 후 짧은 수명 주소로 이동) | 세션 |
| `GET /auth/callback` | 카카오·구글 로그인 뒤 돌아오는 곳 | Supabase |
| `GET /api/admin/sales.csv` | 매출 집계 내려받기 | 세션 (운영자, 강사는 자기 강의만) |

웹훅 처리 순서: 서명 검증 → `webhook_events`에 넣기(이미 있으면 200) → 필요한 값은 외부 서비스에 다시 조회 → 서비스 함수 호출 → 200. 처리 중 오류는 5xx로 답해 다시 받는다.

### 7.3 어댑터 인터페이스

| 인터페이스 | 기능 |
|---|---|
| `PaymentGateway` | 결제 승인, 전액·부분 취소(멱등 키), 거래 조회, 웹훅 서명 검증 |
| `VideoProvider` | 직접 업로드 주소, 영상 상태 조회, 외부 주소로 영상 만들기, 재생 토큰과 DRM 토큰, 삭제 |
| `LiveProvider` | 방 만들기(자동 녹화), 송출·시청 토큰, 참가자 내보내기, 방 닫기, 방에 메시지 보내기, 녹화 상태 조회 |
| `MessageSender` | 알림톡 발송(템플릿, 변수, 문자 대체), 결과 조회, 웹훅 검증 |
| `FileStorage` | 업로드 주소, 짧은 수명의 내려받기 주소, 삭제 |

각 인터페이스에 가짜 구현을 둔다. 환경 변수로 실제와 가짜를 고른다.

## 8. 인증

- Supabase Auth의 카카오·구글 로그인을 쓴다. 서버는 `@supabase/ssr`로 쿠키 세션을 읽는다.
- 요청을 가로채는 곳(`proxy.ts`)에서 토큰을 새로 고친다. 권한 판단은 그곳에서 하지 않는다.
- 서버에서 사용자를 확인할 때는 Supabase가 권하는 방법(`getClaims`)을 쓴다. 쿠키의 세션 값을 그대로 믿지 않는다.
- 처음 로그인하면 `profiles`를 만들고 `signup_completed_at`이 빈 채로 둔다. 가입 정보 입력을 마쳐야 결제와 강의실에 들어간다.
- **카카오에서 휴대폰 번호 받기**: 카카오 비즈 앱 전환과 동의 항목 심사(영업일 3~5일)가 필요하다. 받지 못하면 사용자가 직접 입력한다. 어느 쪽이든 인증번호 확인은 없다(AUTH-2).
- **같은 사람의 두 계정**: 카카오와 구글의 이메일이 같아도 Supabase 설정에 따라 한 계정으로 묶이거나 따로 만들어진다. 구현 첫 단계에서 설정을 정한다(가정: 이메일이 확인된 경우 한 계정으로 묶는다).
- 운영자는 `profiles.is_admin`을 DB에서 직접 켠다. 화면에서 운영자를 만드는 기능은 없다.

## 9. 환경과 배포

| 환경 | 용도 | 외부 서비스 |
|---|---|---|
| 로컬 | 개발 | 가짜 구현 또는 각 서비스의 테스트 키. DB는 로컬 Supabase 또는 개발용 프로젝트 |
| 프리뷰 | PR마다 자동 배포 | 테스트 키. 개발용 Supabase 프로젝트 |
| 운영 | 실제 서비스 | 실제 키. 운영 Supabase 프로젝트 (Pro) |

- 비밀 값은 Vercel 환경 변수로만 관리한다. Supabase는 Vercel Marketplace로 연결해 변수를 자동으로 받는다.
- DB 스키마 변경은 Drizzle 마이그레이션 파일로 저장소에 남긴다. 운영에는 배포 전에 적용한다.
- 서버리스에서는 Supabase의 연결 풀(트랜잭션 모드)로 접속하고 준비된 문장(prepared statements)을 끈다. 마이그레이션은 직접 연결로 한다.
- 웹훅 주소는 환경마다 따로 등록한다.
- Supabase 무료 플랜은 일주일 동안 쓰지 않으면 멈춘다. 운영은 Pro로 한다.

## 10. 보안과 개인정보

- **권한**: 5절의 함수를 거치지 않는 콘텐츠 경로를 만들지 않는다. 첨부와 영상은 짧은 수명의 주소와 토큰으로만 준다.
- **DB**: 모든 표에 행 수준 보안을 켜고 브라우저의 직접 접근을 막는다. 서버만 DB에 접속한다.
- **웹훅**: 서명을 검증한다. 금액 같은 값은 웹훅 내용이 아니라 외부 서비스에 다시 조회한 값을 쓴다.
- **개인정보**: 강사 화면에는 서버가 휴대폰 번호를 가려서 보낸다. 로그와 PostHog에 휴대폰 번호와 이메일을 보내지 않는다.
- **입력**: 모든 서버 액션과 API 입력을 스키마로 검증한다. 마크다운은 HTML을 걸러 내 스크립트가 실행되지 않게 한다.
- **요청 제한**: 로그인, 주문 생성, 쿠폰 확인, 질문 작성, 채팅, 재생 토큰에 사용자별·IP별 제한을 둔다. 쿠폰 확인은 코드를 추측하는 시도를 막기 위해 엄격하게 둔다.
- **감사 기록**: 운영자의 환불, 등록 변경, 승인, 강사 초대와 자격 회수, 쿠폰 생성과 중지, 수강 기간 연장을 남긴다.
- **탈퇴**: 이름, 번호, 이메일을 지우거나 알아볼 수 없게 바꾸고 결제 기록은 남긴다.

## 11. 테스트 전략

| 종류 | 대상 | 꼭 있어야 하는 것 |
|---|---|---|
| 단위 | 순수 계산 | 결제 금액(얼리버드 유효·만료·수량 소진, 쿠폰 정액·정률, 0원, 쿠폰 오류 7종), 환불 금액(세 방식의 경계값), 권한 판단, 진도 |
| 통합 | 서비스 + 실제 DB + 가짜 외부 서비스 | 결제 → 등록, 웹훅 중복, 정원·얼리버드·쿠폰의 동시 결제, 환불 실패 시 등록 유지, 만료 후 차단, 알림 중복 방지, 초대 링크 한 번만 수락 |
| E2E | 브라우저 | 가입 → 쿠폰 결제 → 강의실, 레슨 열람과 완료, 질문과 답변, 환불 신청, 강사 초대 → 강의 생성 → 심사 → 공개, 권한 없는 접근 차단 |
| 수동 | 실제 외부 서비스 | 실결제와 환불, 100명 이상 라이브, 기기·브라우저별 DRM 재생, 알림톡 수신 |

[2_user_stories.md](2_user_stories.md)의 인수 조건을 테스트 이름으로 옮긴다. 승인된 목업 M2의 화면 상태가 E2E의 확인 항목이 된다.

## 12. 확인한 사실과 출처 (2026-12-07)

| 항목 | 확인한 내용 | 출처 |
|---|---|---|
| Next.js | 현재 안정 버전 16.5. `middleware.ts`는 `proxy.ts`로 바뀜. 캐시는 Cache Components(`use cache`). Node 20.9 이상 | nextjs.org/docs (proxy, caching, installation) |
| Supabase Auth | 카카오와 구글이 기본 제공. 카카오 이메일 동의 항목은 비즈 앱 필요 | supabase.com/docs/guides/auth/social-login/auth-kakao |
| 카카오 전화번호 | 비즈 앱 전환과 동의 항목 심사(영업일 3~5일) 필요 | developers.kakao.com/docs/ko/kakaologin/prerequisite |
| Supabase 서버 로그인 | `@supabase/ssr`, 쿠키 세션, `proxy.ts`에서 토큰 갱신, 서버 확인은 `getClaims`. 끊은 세션의 토큰도 만료 전까지 유효 | supabase.com/docs/guides/auth/server-side/nextjs, /auth/sessions |
| Vercel 스타터 | Supabase Starter가 있고 Tailwind, shadcn/ui, 쿠키 로그인 포함. Supabase는 Vercel Marketplace 연동 제공 | vercel.com/templates/next.js/supabase, vercel.com/marketplace/supabase |
| Drizzle + Supabase | 서버리스는 연결 풀 사용, `prepare: false` | orm.drizzle.team/docs/connect-supabase |
| Supabase 요금 | Pro 월 25달러부터 (디스크 8GB, 파일 100GB, 월 사용자 10만). 무료는 1주 미사용 시 멈춤 | supabase.com/pricing |
| Supabase Storage | 비공개 버킷과 만료되는 주소, 이어 올리기(TUS), Pro 최대 파일 500GB | supabase.com/docs/guides/storage |
| Vercel 작업 | Workflows 제공. Cron Jobs는 레거시, Schedules(Beta)가 대체, Pro는 1분 주기. Queues는 Beta | vercel.com/docs/workflows, /schedules, /queues |
| Vercel Functions | 요청·응답 본문 4.5MB. Pro 기본 300초, 최대 800초 | vercel.com/docs/functions/limitations |
| 토스페이먼츠 | 승인 `POST /v1/payments/confirm`(10분 안), 취소 `POST /v1/payments/{paymentKey}/cancel`(`cancelAmount`로 부분 취소), 멱등 키 15일, 웹훅 `PAYMENT_STATUS_CHANGED`, 서명 헤더, 7회 재시도. 국내 결제 취소는 웹훅 없음 | docs.tosspayments.com/reference, /guides/v2/webhook |
| Mux | DRM 월 100달러 + 라이선스당 0.003달러, FairPlay 인증서 필요. 재생 토큰과 DRM 토큰. 직접 업로드, `video.asset.ready` 웹훅, 주소로 영상 만들기. Mux Player(웹)는 유지보수 모드 | mux.com/docs (drm, secure-video-playback, upload-files-directly, mux-player-web) |
| LiveKit | 토큰 권한은 명시하지 않으면 허용. `removeParticipant`. 자동 녹화, MP4 3시간·HLS 12시간 한도. 웹훅 `room_finished`, `egress_ended`(전달 보장 없음). 서버에서 방에 데이터 보내기 | docs.livekit.io (generating-tokens, managing-participants, autoegress, quotas-and-limits, webhooks) |
| 솔라피 | npm `solapi` 6.1.0. 알림톡 실패 시 문자 대체가 기본. 결과 웹훅과 서명 | solapi.com/developers |
| PostHog | Next.js App Router 연동, 오류 추적 제공. 서버 SDK는 Node 22 이상 | posthog.com/docs/libraries/next-js, /error-tracking/installation/nextjs |
| shadcn/ui | `shadcn@latest init`. 새 프로젝트는 Tailwind v4와 CSS 변수 테마 | ui.shadcn.com/docs/installation/next |

## 13. 가정과 남은 결정

**기술 가정 (구현 중 확인)**

| 가정 | 확인 방법 |
|---|---|
| 웹 플레이어는 Mux Player를 쓴다. 유지보수 모드지만 DRM 토큰을 지원한다. Mux가 권하는 대안은 Video.js다 | 녹화본 작업의 첫 단계에서 크롬·사파리·iOS·안드로이드로 DRM 재생을 확인하고 정한다 |
| LiveKit 녹화 파일을 Supabase Storage(S3 호환)에 받는다. LiveKit 문서에 Supabase가 이름으로 나오지는 않는다 | 라이브 작업의 첫 단계에서 확인한다. 안 되면 다른 S3 호환 저장소를 녹화 임시 저장용으로 둔다 |
| 재생 토큰 수명 10분, 재생 신호 30초 | 리허설에서 끊김과 부하를 보고 조정한다 |
| 예약 작업은 Vercel Schedules(Beta)를 쓴다 | 문제가 있으면 같은 경로를 Cron Jobs로 부른다 |
| LiveKit 유료 플랜에서 동시 녹화 수가 충분하다 (무료 플랜은 2개) | 가입 때 확인한다 |
| 한국어 검색은 PostgreSQL의 부분 일치 색인으로 한다 | 레슨 수백 개 규모에서 속도를 확인한다 |
| 카카오와 구글의 이메일이 같으면 한 계정으로 묶는다 | 계정 작업의 첫 단계에서 Supabase 설정을 확인한다 |

**사용자 결정이 필요한 것**

- [ ] 정확한 개강일 (PRD 9절)
- [ ] 알림 목록과 시점 확정 (PRD NOTI-1). 솔라피 템플릿 심사 신청 전에 필요하다
- [ ] 강의당 동시 접속 상한 (PRD NFR-1, 가정 500명)
- [ ] 결제 기록 보관 기간, 녹화본 삭제 시점 (PRD 6절)

## 14. 요구사항 대응

| PRD 영역 | 이 문서 | 세부 문서 |
|---|---|---|
| AUTH | 5절, 8절 | 4_2 3절 |
| CAT, LEARN | 4절, 5절 | 4_1 |
| PAY | 6.1, 6.2, 7.1 | 4_2 5절 |
| RFD | 6.3 | 4_2 5절 |
| TERM | 5절 | 4_2 7절 |
| VOD | 6.4 | 4_1 6절, 4_2 6절 |
| PROG | 4절, 6.4, 6.5 | 4_1 6절 |
| LIVE | 6.5 | 4_1 6절, 4_2 6절 |
| QNA | 4절, 7.1 | 4_1 |
| NOTI | 6.6 | 4_2 7절 |
| STUDIO | 4절, 5절, 7.1 | 4_1 |
| SETL | 6.7 | 4_2 |
| ADMIN | 4절, 7.1, 10절 | 4_2 8절 |
| NFR | 1절, 10절, 11절 | 4_2 |
