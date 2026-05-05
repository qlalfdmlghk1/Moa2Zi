# 모앗쥐(Moa2Zi) 도메인 가이드

> 이 문서는 프로젝트의 도메인 지식을 정리합니다.
> Claude와 대화 중 도메인 관련 내용이 나오면 이 문서에 반영됩니다.

---

## 1. 프로젝트 개요

**모앗쥐(Moa2Zi)** 는 일상 소비를 기록·분석·공유하는 **모바일 퍼스트 가계부 플랫폼**입니다.
단순 입출금 기록을 넘어 지도 시각화, 카테고리별 통계, 소셜 챌린지, 실시간 퀴즈 게임 등 금융 습관 개선을 유도하는 기능을 제공합니다.

### 사용 기술

| 영역 | 스택 |
|------|------|
| 프레임워크/빌드 | React 18, TypeScript, Vite |
| 라우팅 | React Router 7 |
| 상태 관리 | Zustand (클라이언트), React Query (서버) |
| 네트워크 | Axios, axios-auth-refresh |
| UI/스타일 | Tailwind CSS, Radix UI(shadcn), cva |
| 차트 | Recharts |
| 지도 | Naver Maps API |
| 실시간 통신 | STOMP, SockJS, WebSocket |
| 폼 | React Hook Form |
| 애니메이션 | Framer Motion, Lottie |

---

## 2. 도메인 용어 (Glossary)

| 용어 | 영문 | 설명 |
|------|------|------|
| 가계부 | account book | 사용자의 일일/월별 소비·수입 기록 |
| 거래 내역 | transaction | 단건 입출금 기록 |
| YONO 지수 | YONO index | "You Only Need One" 기반 절약·소비 패턴 점수 지표 |
| 소비 지도 | expense map | 거래 발생 위치를 지도 위에 시각화한 화면 |
| 클러스터 마커 | cluster marker | 줌 레벨에 따라 인접 거래를 그룹핑한 지도 마커 |
| 라운지 | lounge | 실시간 채팅·퀴즈 게임이 이루어지는 소셜 게임 공간 |
| 챌린지 | challenge | 절약 목표를 공유·경쟁하는 소셜 미션 |
| 자산 연결 | asset connection | 외부 은행/카드 계좌를 연동하는 기능 |
| 용돈 | allowance | 사용자가 별도로 관리하는 소액 자금 |
| 토큰 갱신 | token reissue | accessToken 만료 시 자동 재발급 흐름 |
| 위치 기반 알림 | geo alert | 사용자가 일정 거리 이상 이동 시 해당 지역 소비 알림 |

---

## 3. 핵심 엔티티

### 3.1 사용자 (Member)

| 필드 | 설명 |
|------|------|
| memberId | 사용자 식별자 |
| nickname | 닉네임 |
| profileImage | 프로필 이미지 URL |
| isLoggedIn | 로그인 상태 (Zustand 관리) |

### 3.2 거래 (Transaction)

| 필드 | 설명 |
|------|------|
| transactionId | 거래 식별자 |
| amount | 금액 (양수: 수입, 음수: 지출) |
| categoryId | 카테고리 식별자 |
| lat / lng | 거래 발생 위치 좌표 |
| transactionDate | 거래 일시 |
| memo | 메모 |

### 3.3 챌린지 (Challenge)

| 필드 | 설명 |
|------|------|
| challengeId | 챌린지 식별자 |
| title | 챌린지명 |
| period | 진행 기간 |
| participants | 참여자 목록 |
| status | 상태 (모집/진행/종료) |

### 3.4 라운지 (Lounge)

| 필드 | 설명 |
|------|------|
| loungeId | 라운지 식별자 |
| title | 라운지명 |
| memberCount | 참여 인원 |
| chatMessages | 메시지 목록 (STOMP 수신) |

### 3.5 친구 (Friend)

| 필드 | 설명 |
|------|------|
| friendId | 친구 식별자 |
| nickname | 친구 닉네임 |
| status | 관계 상태 (요청/수락/차단) |

---

## 4. 비즈니스 규칙

### 4.1 인증

- accessToken은 **React Query 캐시(`["accessToken"]`)** 에 저장
- refreshToken은 **HttpOnly 쿠키**로 관리 (`withCredentials: true`)
- 모든 API 요청 시 Request 인터셉터가 캐시에서 토큰을 읽어 `access` 헤더 주입
- 401/403 응답 → axios-auth-refresh가 자동 재발급 + 원래 요청 재시도
- 갱신 진행 중 플래그로 **중복 갱신 차단**
- 인증 불필요한 요청은 `auth: false` 커스텀 헤더로 구분
- 갱신 실패 시 로그아웃 처리 + 인증 페이지로 이동
- `PublicRoute` 컴포넌트가 로그인 상태에서 인증 페이지 접근 차단

### 4.2 가계부/거래

- 거래 금액은 **양수(수입) / 음수(지출)** 부호로 구분
- 거래는 카테고리·날짜·위치 좌표를 가질 수 있음
- 월별/일별 캘린더 형태로 조회 가능
- YONO 지수는 일정 기간 소비 패턴을 점수화한 지표

### 4.3 소비 지도

- Naver Maps 줌 레벨에 따라 클러스터 마커 표시
- 필터 조건: 키워드, 카테고리, 기간, 시·군·동
- `useGeoAlert` 훅이 **15초 간격 위치 추적** → 100m 이상 이동 시 해당 지역 소비 알림
- 알림 표시 후 5초 뒤 자동 숨김
- 커스텀 마커는 SVG 아이콘 → Base64 Data URI로 변환하여 렌더링

### 4.4 라운지/실시간 채팅

- SockJS 위에 STOMP 프로토콜
- 구독: `/topic/chat/{loungeId}`
- 발행: `/app/chat/send` (`{ memberId, content, messageType, loungeId }`)
- 메시지 타입: `CHAT`, `IMAGE`, `OUT`, `TIME`
- `useStompClient` 훅이 연결·구독·해제 생명주기 관리
- `loungeId` 변경 시 기존 연결 해제 후 새로 구독
- 컴포넌트 언마운트 시 `deactivate()`로 자원 정리 (메모리 누수/좀비 연결 방지)

### 4.5 친구/소셜

- 친구는 요청 → 수락 흐름
- 수락된 친구의 가계부 캘린더 열람 가능
- 챌린지·라운지에 친구 초대 가능

### 4.6 반응형/모바일 퍼스트

- max-width 600px 컨테이너 기반 레이아웃
- 브레이크포인트: xs(360px), sm(480px), pc(600px)
- 모바일 터치 환경 우선 설계

---

## 5. 상태 흐름

### 5.1 인증 흐름

```
로그인 요청 (이메일/비밀번호)
    ↓
accessToken 발급 → React Query 캐시 저장 (["accessToken"])
    ↓
Zustand isLoggedIn = true
    ↓
이후 모든 API 요청
    ↓
[Request 인터셉터] 캐시에서 토큰 조회 → "access" 헤더 주입
    ↓
[토큰 없음] reissueToken() 선제 호출 → 갱신 후 진행
    ↓
[401/403 응답] axios-auth-refresh 자동 갱신 → 원래 요청 재시도
    ↓
[갱신 실패] 로그아웃 + 인증 페이지 이동
```

### 5.2 라운지 채팅 연결 흐름

```
useStompClient(loungeId)
    ↓
SockJS 연결 (ws-stomp 엔드포인트)
    ↓
STOMP CONNECT (accessToken 전달)
    ↓
SUBSCRIBE /topic/chat/{loungeId}
    ↓
메시지 수신 콜백 실행 (CHAT/IMAGE/OUT/TIME)
    ↓
컴포넌트 언마운트 → deactivate() (자원 정리)
```

### 5.3 위치 기반 알림 흐름

```
useGeoAlert 활성화
    ↓
15초 간격 위치 추적
    ↓
이전 위치 대비 100m 이상 이동 감지
    ↓
getTransactionAlerts() API 호출
    ↓
MapAlertBar 표시
    ↓
5초 후 자동 숨김
```

---

## 6. 메뉴 / 페이지 구조

| 페이지 | 설명 |
|--------|------|
| **가계부 캘린더** | 월별·일별 소비 내역을 캘린더 형태로 조회 |
| **소비 통계** | 카테고리별 지출 비율, 월별 변화 추이, YONO 지수 차트 |
| **소비 지도** | Naver Maps 위 클러스터 마커로 소비 위치 시각화 |
| **챌린지** | 절약 챌린지 참여·추천·내 챌린지 관리 |
| **라운지** | 실시간 채팅 + 퀴즈 게임 + 랭킹 |
| **친구** | 친구 목록·요청·친구 가계부 캘린더 열람 |
| **자산 연결** | 은행/카드 계좌 연동 및 본인 인증 |
| **용돈 관리** | 용돈 기록 및 현황 조회 |
| **프로필·설정** | 프로필 수정, 앱 설정 |

---

## 7. 디렉토리 구조 (요약)

```
src/
├── pages/           ← 페이지 단위 진입점
├── components/
│   ├── common/      ← 공통 레이아웃 (Header, Footer, NavBar)
│   ├── ui/          ← shadcn/Radix 기반 원자 컴포넌트 (18개)
│   ├── expenseMap/  ← 지도 관련 컴포넌트
│   ├── lounge/      ← 라운지/게임 컴포넌트
│   └── ...          ← 기능별 디렉토리
├── hooks/           ← 비즈니스 로직 캡슐화 (use*)
├── services/        ← API 호출 레이어 (도메인별 14개 모듈)
├── stores/          ← Zustand 전역 상태 (인증)
├── types/           ← TypeScript 타입 정의
├── constants/       ← 상수 데이터
├── utils/           ← 순수 유틸리티 함수
└── lib/             ← 라이브러리 설정 (queryClient, tokenReissue)
```

**의존성 방향:** `pages → components → hooks → services → lib` 단방향 (순환 참조 방지)

---

## 8. 디자인 시스템

| 요소 | 구현 |
|------|------|
| 색상 | Primary(#FFAA64 오렌지), Positive(블루), Negative(레드), Neutral(그레이) |
| 폰트 | SUITE (300~700 weight) |
| 브레이크포인트 | xs(360px), sm(480px), pc(600px) — 모바일 퍼스트 |
| 컴포넌트 | shadcn 패턴의 Radix UI 래퍼 18개 (Dialog, Drawer, Select, OTP Input 등) |
| variant 처리 | `cva` (class-variance-authority) |
| 애니메이션 | Framer Motion (페이지 전환), Lottie (마이크로 인터랙션), CSS shimmer |
| 다크 모드 | CSS 클래스 기반 (next-themes) |

---

## 9. 외부 시스템 연동

| 시스템 | 용도 | 연동 방식 |
|--------|------|----------|
| Naver Maps API | 소비 지도 시각화, 클러스터 마커, 행정구역 셀렉터 | JavaScript SDK |
| WebSocket(STOMP) 서버 | 라운지 실시간 채팅 | SockJS + STOMP |
| 자산 연결 외부 인증 | 은행/카드 계좌 연동 시 본인 인증 | 외부 API |

---

## 변경 이력

| 날짜 | 변경 내용 |
|------|-----------|
| 2026-05-05 | 초기 도메인 가이드 작성 (프로젝트 개요, 용어, 엔티티, 비즈니스 규칙, 상태 흐름, 디렉토리, 디자인 시스템) |
