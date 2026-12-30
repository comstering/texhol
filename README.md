# TEXHOL PRD

전국 홀덤펍 지점의 게임 세션, 예약, 참가자, 리바이, 결제 현황을 실시간에 가깝게 관리하기 위한 운영 도구다.

## 1. 제품 목적

홀덤펍 운영자는 매장별로 동시에 열리는 게임의 예약 대기열, 실제 참가자, 생존/싯아웃 상태, 리바이, 결제 수단을 빠르게 확인하고 처리해야 한다. TEXHOL은 이 과정을 한 화면에서 처리하도록 만들어진 예약/게임 운영 관리 시스템이다.

## 2. 목표

- 지점별 진행 중인 게임과 예약 상태를 빠르게 파악한다.
- 예약자를 실제 참가자로 등록하고 결제 수단을 기록한다.
- 현장 직접 참가자, 리바이, 싯아웃 상태를 운영자가 즉시 반영한다.
- 게임별 결제/바이인 통계를 확인해 일마감과 정산을 돕는다.
- 향후 `lomeone-server` GraphQL API와 연결해 mock 상태에서 실데이터 운영으로 전환한다.

## 3. 사용자

- 일반 사용자: 지점 목록과 게임 정보를 확인하고 예약 흐름에 진입하는 사용자.
- 매장 매니저: 예약 등록, 참가자 관리, 리바이, 싯아웃, 게임 생성/마감, 통계 확인을 수행하는 운영자.
- 관리자: 지점, 게임 종류, 운영 통계, 백엔드 연동 상태를 관리하는 사용자.

## 4. 핵심 기능

### 4.1 지점 목록

- 전국 지점을 카드 그리드로 표시한다.
- 각 지점은 이름, 지역, 대표 이미지로 구분한다.
- 매니저 모드에서는 신규 지점 추가 UI를 제공한다.

### 4.2 지점 상세

- 선택한 지점의 활성 게임 목록을 표시한다.
- 게임별 예약 대기 인원, 엔트리 수, 생존 인원, 상태를 확인한다.
- 매니저 모드에서 게임 추가, 게임 상태 변경, Daily Close를 수행한다.

### 4.3 예약 관리

- 플레이어 닉네임과 도착 시간을 기준으로 예약을 생성한다.
- 예약자는 `WAITING`, `REGISTERED`, `CANCELLED` 상태를 가진다.
- 예약 등록 시 결제 수단을 선택하고 실제 참가자로 전환한다.
- 예약 취소와 예약자 변경은 GraphQL API 계약에 포함되어 있다.

### 4.4 참가자 관리

- 예약 없이 현장 참가자를 직접 등록한다.
- 참가자는 `ALIVE`, `SIT_OUT` 상태를 가진다.
- 참가자별 초기 결제 수단과 리바이 이력을 기록한다.
- 리바이는 현금, 카드, 포인트 중 하나의 결제 수단으로 추가한다.

### 4.5 결제 및 통계

- 게임별 결제 수단 통계를 제공한다.
- 기간별 바이인/리바이 통계를 관리자 페이지에서 확인한다.
- 결제 수단은 `CASH`, `CARD`, `POINTS`를 지원한다.

### 4.6 게임 관리

- 게임 종류는 `DAILY`, `WEEKLY`, `MONTHLY`, `CUSTOM` 스케줄 타입을 가진다.
- 게임 세션은 `RECRUITING`, `EARLY_CLOSE`, `CLOSED` 상태를 가진다.
- Daily Close는 현재 게임을 정리하고 스케줄 기준으로 새 게임을 생성하는 운영 액션이다.

## 5. 현재 구현 상태

### 완료

- Next.js App Router 기반 프론트엔드
- Tailwind CSS v4 다크 테마
- Zustand 기반 mock 운영 상태
- 지점 목록, 지점 상세, 관리자 페이지
- 예약 추가/취소/등록 흐름
- 직접 참가자 추가, 리바이, 싯아웃
- 게임 생성 모달, 지점 생성 모달
- 결제 수단 선택 및 통계 모달
- `lomeone-server` DGS GraphQL schema 기준 TypeScript 타입/operation 정리

### 진행 중

- 실제 상세/관리자 화면의 GraphQL query/mutation 전환
- Zustand mock 상태와 GraphQL API 상태의 단일화
- 서버 연결 실패 시 mock fallback 정책 정리
- 모바일 레이아웃 최적화
- toast/confirm 공통 UI 정리

## 6. 기술 구조

- Framework: Next.js 16.2.4
- React: 19.0.0
- Language: TypeScript 5
- Styling: Tailwind CSS v4
- State: Zustand 5.0.12
- GraphQL: Apollo Client 4.1.9
- Package Manager: Yarn

```text
src/
  app/
    page.tsx
    store/[id]/page.tsx
    store/[id]/admin/page.tsx
  components/
    admin/
    game-session/
    home/
    layout/
    modals/
    store/
    store-detail/
    store-list/
    ui/
  config/
    mock-data.ts
  lib/
    apollo/
    graphql/
    hooks/
    store/
    utils/
  types/
    index.ts
```

## 7. Backend 연동 계약

백엔드는 `lomeone-server`의 DGS GraphQL API를 목표로 한다.

기본 endpoint:

```bash
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:8080/graphql
```

주요 Query:

- `stores`
- `store(id)`
- `gameTypesByStore(storeId)`
- `gameSessionsByStore(storeId, status)`
- `reservationsByGameSession(gameSessionId)`
- `gameEntriesByGameSession(gameSessionId)`
- `player(id)`
- `playerByNickname(nickname)`

주요 Mutation:

- `createStore`
- `createPlayer`
- `findOrCreatePlayer`
- `createGameType`
- `createGameSession`
- `updateGameSessionStatus`
- `createReservation`
- `registerReservation`
- `cancelReservation`
- `changeReservationPlayer`
- `createGameEntry`
- `addReBuy`
- `toggleSitOut`
- `changeGameEntryPlayer`

## 8. 비기능 요구사항

- 운영 화면은 빠르게 스캔 가능해야 한다.
- 예약/참가자 처리 버튼은 즉각적인 피드백을 제공해야 한다.
- 서버 연결 실패 시 개발 환경에서는 mock 데이터로 계속 확인할 수 있어야 한다.
- 모바일/태블릿에서도 핵심 운영 액션이 가능해야 한다.
- 빌드와 lint는 CI 품질 게이트로 사용할 수 있어야 한다.

## 9. 실행 방법

```bash
yarn install
yarn dev
yarn build
yarn lint
```

개발 서버:

```bash
http://localhost:3000
```

## 10. 검증 상태

- `yarn build`: 성공
- `yarn lint`: 성공, 기존 warning 존재

## 11. 문서 관리 정책

- git에 올리는 주요 문서는 `README.md`, `CONTEXT.md`로 제한한다.
- AI agent 전용 문서와 임시 분석 문서는 git에서 제외한다.
- 상세 진행 기록과 다음 작업 맥락은 `CONTEXT.md`에 유지한다.
