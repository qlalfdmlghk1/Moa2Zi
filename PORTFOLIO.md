# 모앗쥐 (Moa2Zi)

> 소비 습관을 지도·통계·챌린지·소셜 게임으로 시각화하는 모바일 퍼스트 가계부 플랫폼

## 한눈에 보기

### 사용 기술

`React 18` `TypeScript` `Vite` `Tailwind CSS` `Zustand` `React Query` `Axios` `React Router 7` `Radix UI (shadcn)` `Recharts` `Naver Maps API` `STOMP/WebSocket` `React Hook Form` `Framer Motion` `Lottie`

---

## 🎯 핵심 어필 포인트

### 1. 서버/클라이언트 상태 분리 — Zustand + React Query 하이브리드

- **문제:** 사용자 인증 상태, API 캐싱, 폼 상태가 한 곳에 뒤섞이면 리렌더링 범위가 넓어지고 캐시 무효화 로직이 복잡해진다.
- **해결:** Zustand는 인증 플래그 하나만 관리하고, 서버 데이터는 React Query에 위임했다. 전역 default(staleTime 5분)을 baseline으로 두고, 데이터 특성별로 staleTime/gcTime을 차등 설계했다 — 정적 데이터(카테고리·약관·행정구역)는 `gcTime ≥ staleTime` 원칙에 따라 1시간으로 동기화하고, 사용자 정보는 staleTime 0 + `refetchOnWindowFocus`로 항상 최신을 보장했다.
- **효과:** 전역 상태 스토어가 1개로 유지되어 상태 추적이 단순해졌고, 정적 데이터는 페이지를 떠났다 돌아와도 캐시가 살아있어 불필요한 재요청이 제거되었다.

### 2. 토큰 자동 갱신 인터셉터 — Axios + axios-auth-refresh

- **문제:** 만료된 토큰으로 요청이 실패할 때마다 수동으로 갱신 로직을 호출하면 중복 갱신 요청과 레이스 컨디션이 발생한다.
- **해결:** Axios request 인터셉터에서 토큰 부재 시 선제 갱신하고, `axios-auth-refresh` 라이브러리로 401/403 응답 시 자동 재발급 후 원래 요청을 재시도하도록 설계했다. 갱신 중복 요청은 플래그로 방지했다.
- **효과:** 사용자는 세션 만료를 인지하지 못한 채 끊김 없이 서비스를 이용하며, 모든 API 호출에서 인증 처리 보일러플레이트가 제거되었다.

### 3. STOMP 기반 실시간 채팅 — WebSocket + SockJS

- **문제:** 라운지(소셜 게임) 기능에서 참여자 간 실시간 메시지 교환이 필요하지만, 폴링 방식은 지연이 크고 서버 부하가 높다.
- **해결:** SockJS 위에 STOMP 프로토콜을 적용하여 `/topic/chat/{loungeId}`를 구독하고, 커스텀 훅 `useStompClient`로 연결·구독·해제 생명주기를 캡슐화했다.
- **효과:** 실시간 채팅·퀴즈 게임 결과 전달이 가능해졌고, 컴포넌트 언마운트 시 자동 정리되어 메모리 누수를 방지했다.

### 4. 지도 기반 소비 시각화 — Naver Maps + 클러스터 마커

- **문제:** 소비 내역을 리스트로만 확인하면 지역별 소비 패턴을 파악하기 어렵다.
- **해결:** Naver Maps API로 줌 레벨·카테고리·기간에 따른 클러스터 마커를 렌더링하고, 15초 간격 위치 추적으로 100m 이상 이동 시 해당 위치의 소비 알림을 표시하는 `useGeoAlert` 훅을 구현했다.
- **효과:** 사용자가 지도 위에서 직관적으로 소비 핫스팟을 파악할 수 있고, 위치 기반 알림으로 과소비 구간에서 즉각 피드백을 받을 수 있다.

### 5. Recharts 기반 소비 분석 대시보드

- **문제:** 카테고리별 지출 비율, 월별 변화 추이, YONO 지수 등 다양한 시각화가 필요하지만, 각 차트마다 설정 코드가 중복된다.
- **해결:** `ChartContainer` 래퍼로 공통 config(색상·라벨·툴팁)를 주입하고, `CommonLineChart`·`CommonPieChart` 공통 컴포넌트로 재사용 가능한 차트 인터페이스를 설계했다.
- **효과:** 새로운 통계 차트 추가 시 config 객체만 정의하면 되어 개발 속도가 빨라졌고, 일관된 시각적 스타일이 유지되었다.

### 6. shadcn/Radix UI 기반 컴포넌트 시스템

- **문제:** 접근성(ARIA)을 준수하면서도 프로젝트 디자인에 맞는 커스텀 UI가 필요하다.
- **해결:** Radix UI 프리미티브 위에 Tailwind CSS로 스타일링한 shadcn 패턴을 채택하여 Dialog, Drawer, Select, OTP Input 등 18개 컴포넌트를 구성했다. `cva`(class-variance-authority)로 variant 기반 스타일 분기를 처리했다.
- **효과:** 키보드 내비게이션·스크린리더 대응이 기본 보장되면서도, 디자인 변경 시 Tailwind 클래스만 수정하면 되어 유지보수가 간편해졌다.

### 7. 모바일 퍼스트 반응형 설계

- **문제:** 가계부 앱 특성상 모바일 사용 비율이 높은데, 데스크톱 기준으로 먼저 개발하면 모바일 UX가 후순위로 밀린다.
- **해결:** max-width 600px 컨테이너 기반으로 설계하고, xs(360px)·sm(480px)·pc(600px) 3단계 브레이크포인트를 적용했다. Framer Motion과 Lottie로 모바일에 적합한 마이크로 인터랙션을 추가했다.
- **효과:** 모바일 환경에서 터치 친화적인 UX를 제공하면서도, 태블릿·데스크톱에서도 깨지지 않는 레이아웃을 유지했다.

---

## 📑 목차

1. [프로젝트 개요](#1-프로젝트-개요)
2. [아키텍처 설계](#2-아키텍처-설계)
3. [상태 관리 전략](#3-상태-관리-전략)
4. [API 레이어 설계](#4-api-레이어-설계)
5. [인증 시스템](#5-인증-시스템)
6. [실시간 통신 — 라운지 채팅](#6-실시간-통신--라운지-채팅)
7. [지도 기반 소비 시각화](#7-지도-기반-소비-시각화)
8. [데이터 시각화](#8-데이터-시각화)
9. [디자인 시스템](#9-디자인-시스템)
10. [기술적 의사결정 요약](#10-기술적-의사결정-요약)
11. [프로젝트를 통해 배운 점](#11-프로젝트를-통해-배운-점)

---

## 1. 프로젝트 개요

모앗쥐는 일상 소비를 기록·분석·공유하는 모바일 가계부 플랫폼이다. 단순한 입출금 기록을 넘어 지도 위 소비 시각화, 카테고리별 통계, 소셜 챌린지, 실시간 퀴즈 게임 등 금융 습관 개선을 유도하는 기능을 제공한다.

### 페이지 구성

| 페이지 | 설명 |
|--------|------|
| **가계부 캘린더** | 월별·일별 소비 내역을 캘린더 형태로 조회 |
| **소비 통계** | 카테고리별 지출 비율, 월별 변화 추이, YONO 지수 차트 |
| **소비 지도** | Naver Maps 위에 클러스터 마커로 소비 위치 시각화 |
| **챌린지** | 절약 챌린지 참여·추천·내 챌린지 관리 |
| **라운지** | 실시간 채팅 + 퀴즈 게임 + 랭킹 |
| **친구** | 친구 목록·요청·친구의 가계부 캘린더 열람 |
| **자산 연결** | 은행·카드 계좌 연동 및 본인 인증 |
| **용돈 관리** | 용돈 기록 및 현황 조회 |
| **프로필·설정** | 프로필 수정, 앱 설정 |

---

## 2. 아키텍처 설계

> **핵심:** 기능 기반 디렉토리 구조로 관심사를 분리하고, 서비스·훅·컴포넌트 간 단방향 의존성을 유지한다.

```
요청 흐름:
Component → Custom Hook → React Query → Service (Axios) → Server

디렉토리 구조:
src/
├── pages/           ← 페이지 단위 진입점
├── components/      ← 기능별 UI 그룹 (feature-based)
│   ├── common/      ← 공통 레이아웃 (Header, Footer, NavBar)
│   ├── ui/          ← shadcn/Radix 기반 원자 컴포넌트 (18개)
│   ├── expenseMap/  ← 지도 관련 컴포넌트
│   ├── lounge/      ← 라운지/게임 컴포넌트
│   └── ...          ← 기능별 디렉토리
├── hooks/           ← 비즈니스 로직 캡슐화
├── services/        ← API 호출 레이어 (14개 서비스 모듈)
├── stores/          ← Zustand 전역 상태 (인증)
├── types/           ← TypeScript 타입 정의
├── constants/       ← 상수 데이터
├── utils/           ← 순수 유틸리티 함수
└── lib/             ← 라이브러리 설정 (queryClient, tokenReissue)
```

**의존성 방향:** `pages → components → hooks → services → lib`으로 단방향을 유지하여 순환 참조를 방지했다.

---

## 3. 상태 관리 전략

> **핵심:** 클라이언트 상태(Zustand)와 서버 상태(React Query)를 명확히 분리하고, 데이터 특성에 따라 캐시 정책을 차등 적용한다.

| 상태 유형 | 관리 도구 | 예시 |
|-----------|-----------|------|
| 서버 데이터 캐싱 | React Query (`useQuery`) | 사용자 정보, 카테고리, 약관, 행정구역 |
| 동적 캐시 fetch | React Query (`fetchQuery`) | 이벤트 핸들러 안의 캐싱 (지도 좌표 변환 등) |
| 토큰 캐싱 | React Query (`setQueryData`) | `["accessToken"]` 키로 캐시 |
| 클라이언트 플래그 | React Query (`setQueryData`) | `["agreement"]`, `["verification"]` |
| 인증 플래그 | Zustand | `isLoggedIn` (boolean) |
| UI 로컬 상태 | useState | 모달 열림, 폼 입력값 |

### React Query 캐시 정책

전역 default를 안전한 baseline(`staleTime: 5분`)으로 두고, 데이터 특성에 따라 개별 query에서 오버라이드했다.

| 영역 | staleTime | gcTime | 적용 위치 | 의도 |
|------|-----------|--------|-----------|------|
| **전역 default** | 5분 | 5분 (기본) | `lib/queryClient.ts` | 신규 query의 안전한 baseline |
| **사용자 정보** | 0 | 5분 | `useUserInfo.ts` | `refetchOnWindowFocus`와 결합한 stale-while-revalidate |
| **카테고리** (수입/지출/서브) | 1시간 | 1시간 | `useCategoriesQuery.ts` | 정적 데이터, 변경 빈도 거의 0 |
| **약관** (목록/상세) | 1시간 | 1시간 | `useTermsQuery.ts` | 정적 데이터, 회원가입 흐름 반복 참조 |
| **행정구역** (시/구/동) | 1시간 | 1시간 | `useSigundong.ts` | 정적 데이터, 단계별 탐색 시 캐시 hit 활용 |

**설계 원칙:**

1. **`gcTime ≥ staleTime` 강제** — 정적 데이터는 한 변수(`STATIC_DATA_TTL`)로 묶어 두 값을 동기화. staleTime이 살아있는데 캐시가 GC되어 버리는 모순을 방지한다.
2. **단일 QueryClient 인스턴스** — `main.tsx`에서 새 인스턴스를 만들지 않고 `lib/queryClient`를 재사용. 5개 모듈(인터셉터·STOMP·라우트가드·설정·HTTP)이 모두 같은 캐시를 공유한다.
3. **fetchQuery로 hook 규칙 우회** — 이벤트 핸들러처럼 `useQuery`를 못 쓰는 곳은 `queryClient.fetchQuery`로 캐싱 레이어만 도입.

Zustand 스토어는 인증 상태 하나만 관리하여 전역 상태의 복잡도를 최소화했다.

---

## 4. API 레이어 설계

> **핵심:** Axios 인스턴스에 인터셉터 체인을 구성하여, 인증·에러 처리·토큰 갱신을 모든 API 호출에 투명하게 적용한다.

```
요청 흐름:
Component
  → useQuery / useMutation (React Query)
    → Service 함수 (auth.ts, transaction.ts 등 14개 모듈)
      → Axios 인스턴스 (http.ts)
        → [Request 인터셉터] 토큰 주입 / 선제 갱신
          → Server
        → [Response 인터셉터] 401·403 시 자동 갱신 + 재시도
```

서비스 모듈은 도메인별로 분리(auth, transaction, statistics, map, lounge, friend 등)하여 각 모듈이 하나의 API 영역만 담당한다. 모든 서비스 함수는 Axios 인스턴스를 공유하므로 인증 로직을 중복 작성할 필요가 없다.

---

## 5. 인증 시스템

> **핵심:** Request/Response 양방향 인터셉터로 토큰 갱신을 자동화하고, 사용자가 세션 만료를 체감하지 않도록 한다.

```
인증 흐름:
로그인 → accessToken 발급 → QueryClient 캐시에 저장
  ↓
모든 API 요청 → Request 인터셉터가 캐시에서 토큰 조회 → "access" 헤더에 주입
  ↓
토큰 없음 → 선제적으로 reissueToken() 호출 → 갱신 후 요청 진행
  ↓
401/403 응답 → axios-auth-refresh가 자동 갱신 → 원래 요청 재시도
  ↓
갱신 실패 → 로그아웃 처리
```

- **중복 갱신 방지:** 갱신 진행 중 플래그로 동시 요청의 중복 갱신을 차단
- **Public 엔드포인트:** `auth: false` 커스텀 헤더로 인증이 불필요한 요청을 구분
- **쿠키 기반:** `withCredentials: true`로 HttpOnly 쿠키를 통한 리프레시 토큰 관리
- **라우트 가드:** `PublicRoute` 컴포넌트가 로그인 상태에서 인증 페이지 접근을 차단

---

## 6. 실시간 통신 — 라운지 채팅

> **핵심:** STOMP + SockJS로 실시간 채팅을 구현하고, `useStompClient` 훅으로 연결 생명주기를 관리한다.

```
연결 흐름:
useStompClient(loungeId)
  → SockJS 연결 (ws-stomp 엔드포인트)
    → STOMP CONNECT (accessToken 전달)
      → SUBSCRIBE /topic/chat/{loungeId}
        → 메시지 수신 콜백 실행

메시지 발행:
PUBLISH /app/chat/send → { memberId, content, messageType, loungeId }
```

| 메시지 타입 | 용도 |
|-------------|------|
| `CHAT` | 일반 텍스트 메시지 |
| `IMAGE` | 이미지 메시지 |
| `OUT` | 퇴장 알림 |
| `TIME` | 시간 구분 메시지 |

훅 내부에서 `loungeId` 변경 시 기존 연결을 해제하고 새로 구독하며, 컴포넌트 언마운트 시 `deactivate()`로 자원을 정리한다.

---

## 7. 지도 기반 소비 시각화

> **핵심:** Naver Maps에 줌 레벨·필터 연동 클러스터 마커를 표시하고, 위치 기반 소비 알림으로 실시간 피드백을 제공한다.

```
데이터 흐름:
MapPage
  → SearchContainer (카테고리·키워드·기간 필터)
    → getClusterMarkers({ lat, lng, zoomLevel, keyword, categoryId, startDate, endDate })
      → MapView (클러스터 마커 렌더링)

위치 알림:
useGeoAlert
  → 15초 간격 위치 추적
    → 100m 이상 이동 감지
      → getTransactionAlerts() API 호출
        → MapAlertBar (소비 알림 표시, 5초 후 자동 숨김)
```

시·군·동 3단계 셀렉터(`SiGuDongSelector`)로 행정구역 기반 필터링을 지원하고, SVG 아이콘을 Base64 Data URI로 변환하여 커스텀 마커를 렌더링한다.

---

## 8. 데이터 시각화

> **핵심:** Recharts 기반 공통 차트 컴포넌트와 config 패턴으로 일관된 시각화를 제공한다.

| 차트 | 용도 | 구현 |
|------|------|------|
| **라인 차트** | YONO 지수 추이 | `CommonLineChart` + ReferenceArea |
| **파이 차트** | 카테고리별 지출 비율 | `CommonPieChart` + 색상 config |
| **막대/영역** | 월별 지출 변화 | `ExpenseChangeChart` |

`ChartContainer` 래퍼가 `ChartContext`를 통해 색상·라벨·툴팁 설정을 주입하므로, 새 차트를 추가할 때 config 객체만 정의하면 된다.

---

## 9. 디자인 시스템

> **핵심:** CSS 변수 기반 디자인 토큰 + Tailwind CSS + Radix UI 프리미티브로 일관된 UI를 구축한다.

| 요소 | 구현 |
|------|------|
| 색상 체계 | Primary(#FFAA64 오렌지), Positive(블루), Negative(레드), Neutral(그레이) |
| 타이포그래피 | SUITE 폰트, 300~700 웨이트 |
| 브레이크포인트 | xs(360px), sm(480px), pc(600px) — 모바일 퍼스트 |
| 컴포넌트 라이브러리 | shadcn 패턴의 Radix UI 래퍼 18개 (Dialog, Drawer, Select, OTP Input 등) |
| 애니메이션 | Framer Motion (페이지 전환), Lottie (마이크로 인터랙션), CSS shimmer 효과 |
| 다크 모드 | CSS 클래스 기반 지원 (next-themes) |

---

## 10. 기술적 의사결정 요약

| 결정 | 선택한 이유 |
|------|-------------|
| **React 18 + Vite** | SWC 기반 빠른 HMR로 모바일 UI 개발 이터레이션 속도 향상 |
| **Zustand** | 인증 플래그 하나만 관리하므로 Redux 대비 보일러플레이트가 불필요 |
| **React Query** | 데이터 특성별 staleTime/gcTime 차등 적용으로 네트워크 요청 최적화. 정적 데이터는 1시간 캐싱, 사용자 정보는 stale-while-revalidate 패턴 |
| **axios-auth-refresh** | 401 응답 시 자동 갱신 + 원래 요청 재시도를 선언적으로 처리 |
| **STOMP + SockJS** | 브라우저 호환성(SockJS 폴백)과 토픽 기반 Pub/Sub(STOMP) 동시 확보 |
| **Naver Maps API** | 국내 서비스 대상으로 한국 지도 정확도와 주소 API가 우수 |
| **Recharts** | React 친화적 선언형 API로 차트 커스터마이징이 용이 |
| **shadcn + Radix UI** | 접근성 기본 보장 + Tailwind로 자유로운 스타일 커스터마이징 |
| **React Hook Form** | 비제어 컴포넌트 기반으로 폼 리렌더링 최소화 |
| **Tailwind CSS** | 유틸리티 퍼스트 접근으로 모바일 반응형 스타일링 생산성 향상 |

---

## 11. 프로젝트를 통해 배운 점

**1. 상태를 분류하면 복잡도가 줄어든다**
서버 상태와 클라이언트 상태를 분리하자 "언제 리페치할지", "어디에 저장할지"라는 고민이 대부분 사라졌다. Zustand 스토어가 1개로 유지된 것이 이 전략의 효과를 증명한다.

**2. 인터셉터는 횡단 관심사의 최적 해법이다**
인증 토큰 관리를 인터셉터에 집중시키자, 14개 서비스 모듈에서 인증 관련 코드가 완전히 제거되었다. 횡단 관심사는 각 호출 지점이 아닌 파이프라인 레벨에서 처리하는 것이 유지보수에 유리하다.

**3. 실시간 통신은 생명주기 관리가 핵심이다**
WebSocket 연결은 열기보다 닫기가 더 중요하다. 커스텀 훅으로 연결·구독·해제를 캡슐화하면서 메모리 누수와 좀비 연결 문제를 체계적으로 방지할 수 있었다.

**4. 지도 + 데이터 = UX 차별화**
기존 가계부 앱의 리스트·차트 중심 UI에 지도 시각화를 더하자 사용자가 소비 패턴을 공간적으로 인지할 수 있게 되었다. 데이터의 표현 방식을 바꾸는 것만으로도 큰 UX 차이를 만들 수 있다.

**5. Headless UI + 유틸리티 CSS는 생산성과 접근성을 동시에 잡는다**
Radix UI가 키보드·스크린리더 대응을 처리하고, Tailwind가 스타일링 속도를 높여주면서 접근성을 타협하지 않고도 빠르게 UI를 구축할 수 있었다.
