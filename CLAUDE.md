# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

전국 홀덤펍 예약관리 시스템. Google AI Studio에서 개발한 UI/UX 기반.

## Commands

```bash
yarn dev          # Start dev server (localhost:3000, Turbopack)
yarn build        # Production build
yarn start        # Start production server
yarn lint         # Run ESLint
```

## Tech Stack

- **Framework**: Next.js 16.2.4 with App Router
- **React**: 19.0.0
- **TypeScript**: 5.x
- **Styling**: Tailwind CSS v4 (@tailwindcss/postcss)
- **State Management**: Zustand 5.0.12
- **Package Manager**: Yarn

## Project Structure

```
texhol/
├── app/                      # Next.js App Router
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home page (store list)
│   ├── globals.css          # Global styles + Tailwind
│   └── store/[id]/          # Store detail page
│       └── page.tsx
├── components/
│   ├── layout/              # Layout components
│   │   └── Header.tsx       # Header with Manager Mode toggle
│   ├── store/               # Store-specific components
│   │   ├── GameHeader.tsx   # Game stats header
│   │   ├── ReservationList.tsx
│   │   ├── ActivePlayersList.tsx
│   │   └── ActiveGamesSidebar.tsx
│   ├── modals/              # Modal components
│   │   ├── PaymentMethodModal.tsx
│   │   └── PaymentStatsModal.tsx
│   └── ui/                  # Reusable UI components (future)
├── lib/
│   ├── store/               # Zustand stores
│   │   └── useAppStore.ts   # Main app store
│   ├── hooks/               # Custom React hooks (future)
│   └── utils/               # Utility functions
│       └── game-stats.ts    # Game statistics calculations
├── types/
│   └── index.ts             # TypeScript type definitions
└── config/
    └── mock-data.ts         # Mock store data
```

## Architecture

### State Management (Zustand)

**useAppStore** - 전역 상태 관리
- `stores`: 매장 데이터 배열
- `isManagerMode`: 매니저 모드 토글
- Actions:
  - `toggleManagerMode()`
  - `getStoreById(id)`
  - `updateGame(storeId, gameId, updatedGame)`
  - `addReservation(storeId, gameId, reservation)`
  - `registerPlayer(storeId, gameId, reservationId, payment)`
  - `addDirectPlayer(storeId, gameId, userName, payment)`
  - `addReBuy(storeId, gameId, playerId, payment)`
  - `togglePlayerOut(storeId, gameId, playerId)`

### Type Definitions

**Core Types**:
- `Store` - 매장 (id, name, location, address, imageUrl, tags, activeGames)
- `Game` - 게임 세션 (id, name, type, session, status, startTime, limit, reservations, activePlayers)
- `Reservation` - 예약 (id, userName, arrivalTime, timestamp)
- `ActivePlayer` - 활성 플레이어 (id, userName, arrivalTime, registrationPayment, reBuys, isOut)
- `PaymentRecord` - 결제 기록 (id, method, amount, timestamp)

**Enums**:
- `GameStatus` - RECRUITING, EARLY_CLOSE, CLOSED
- `PaymentMethod` - CASH, CARD, POINTS

**Computed Stats**:
- `GameStats` - entries, alive, waiting
- `PaymentStats` - cash, card, points, total

### Styling System

**Theme Colors**:
```css
--color-bg-primary: #0a0a0a
--color-bg-secondary: #1a1a1a
--color-bg-tertiary: #2a2a2a

--color-success: #22c55e (green)
--color-danger: #ef4444 (red)
--color-warning: #f59e0b (orange)
--color-info: #3b82f6 (blue)

--color-payment-cash: #22c55e (green)
--color-payment-card: #3b82f6 (blue)
--color-payment-points: #a855f7 (purple)
```

**Custom Classes**:
- `.card` - 기본 카드 스타일
- `.btn-*` - 버튼 variants (primary, danger, secondary, ghost)
- `.badge-*` - 배지 variants (recruiting, closed, early-close)
- `.payment-*` - 결제 수단 버튼 (cash, card, points)

## Key Features

### ✅ Implemented

1. **매장 목록** - 6개 지점 카드 그리드
2. **Manager Mode** - Header 토글 버튼
3. **예약 관리** - 예약 추가, 검색, 게임 등록
4. **플레이어 관리** - 직접 추가, RE-BUY, SIT OUT
5. **결제 추적** - 현금/카드/포인트별 기록
6. **결제 현황** - 게임별 통계 모달
7. **게임 상태** - RECRUITING, EARLY_CLOSE, CLOSED
8. **실시간 카운터** - ENTRIES, ALIVE, WAITING

### 🚧 To Implement

- 게임 생성 모달
- 예약 삭제 기능
- 플레이어 검색 기능
- 리바이 히스토리 상세 보기
- 로컬 스토리지 저장
- 모바일 반응형 최적화

## Backend Integration Plan

**lomeone-server** (Spring Boot + Kotlin)
- texhol 도메인 (reservation, game, store, player)
- REST API 설계 필요
- 실시간 동기화 (WebSocket)

## Path Aliases

- `@/*` → `./` (root)
