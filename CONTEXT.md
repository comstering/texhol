# CONTEXT.md

**프로젝트**: texhol  
**목적**: 전국 홀덤펍 예약관리 시스템  
**마지막 업데이트**: 2026-04-22

## 현재 상태

### 완료된 기능 (100% MVP 완료)

✅ **프로젝트 Setup**
- Next.js 16.2.4 + React 19 + TypeScript
- Tailwind CSS v4 다크 테마
- Zustand 상태 관리
- 프로젝트 구조 설계 (완전히 새로 구성)

✅ **메인 페이지**
- 6개 지점 카드 그리드
- 이미지, 지점명, 위치, 태그
- "지점 들어가기" 링크

✅ **지점 상세 페이지**
- **GameHeader**: ENTRIES/ALIVE/WAITING 카운터
- **ReservationList**: 예약 추가/REGISTER
- **ActivePlayersList**: 직접 추가/RE-BUY/SIT OUT
- **ActiveGamesSidebar**: 게임 목록 + 상태 표시

✅ **Manager Mode**
- Header 토글 버튼
- Zustand로 전역 상태 관리
- Manager 전용 기능 조건부 표시

✅ **결제 시스템**
- 💵 현금 / 💳 카드 / 🎯 포인트
- PaymentMethodModal (결제 수단 선택)
- PaymentStatsModal (결제 현황 통계)
- 각 플레이어별 결제 기록 추적

✅ **게임 관리**
- 예약 → 게임 등록 (결제 선택)
- 직접 플레이어 추가
- 리바이 추가
- Sit Out / Re-enter
- 게임 조기 마감
- 게임 상태 변경 (RECRUITING → EARLY_CLOSE → CLOSED)

## 최근 변경 사항

### 2026-04-22 (UI 디자인 복원)
- 🎨 **원본 디자인 완전 복원** (~/Downloads/texhol-예약-관리-시스템 참조)
- ✨ 타입 시스템 개선 (PaymentMethod → string union, ReBuyRecord 구조 변경)
- 🔧 모든 컴포넌트 원본 스타일링 적용
  - Header: 회전 로고, Manager Mode 배지
  - GameHeader: Glass-card, ENTRIES/ALIVE/WAITING stats
  - ReservationList: 다중 이름 입력, 검색, EditableName, 예약 취소
  - ActivePlayersList: Re-buy 히스토리 badges, Sit Out, EditableName
  - PaymentMethodModal: 현금/카드/매장포인트 버튼 스타일
  - PaymentStatsModal: 결제 통계 glass-card 스타일
- 📝 EditableName 컴포넌트 추가 (클릭하여 이름 수정)
- 🔄 Store actions 확장 (cancelReservation, updateReservationName, updatePlayerName)

### 2026-04-23 (재구성)
- 🔥 **전체 프로젝트 재구성** (완전히 새로 시작)
- ✨ Zustand 도입으로 상태 관리 단순화
- 🎨 Tailwind CSS v4 커스텀 테마 (CSS variables)
- 📁 깔끔한 프로젝트 구조 설계
- 🚀 모든 핵심 기능 구현 완료

## TODO / 계획

### Phase 1.5: UI/UX 개선
- [ ] 게임 생성 모달
- [ ] 예약 삭제 기능
- [ ] 플레이어 검색 필터링
- [ ] 리바이 히스토리 상세 보기
- [ ] 로딩 상태 표시
- [ ] Toast 알림 시스템
- [ ] 에러 처리

### Phase 1.6: 반응형 & 최적화
- [ ] 모바일 레이아웃
- [ ] 태블릿 최적화
- [ ] 애니메이션 개선
- [ ] 성능 최적화

### Phase 2: 데이터 영속성
- [ ] LocalStorage 저장
- [ ] SessionStorage (Manager Mode)
- [ ] IndexedDB (대용량 데이터)

### Phase 3: Backend Integration
- [ ] lomeone-server API 설계
- [ ] API 클라이언트 구현
- [ ] Mock 데이터 → API 전환
- [ ] 인증/권한 시스템
- [ ] WebSocket 실시간 동기화

## 알려진 이슈

*없음*

## 기술 부채

- Mock 데이터 하드코딩 (추후 API로 전환)
- 폼 유효성 검증 미비
- 에러 바운더리 미구현
- 접근성 (a11y) 개선 필요

## Backend 연동 계획

### API 설계 (예상)
```
GET    /api/stores                    # 매장 목록
GET    /api/stores/:id                # 매장 상세
GET    /api/stores/:id/games          # 매장별 게임
POST   /api/games                     # 게임 생성
PATCH  /api/games/:id                 # 게임 업데이트
POST   /api/reservations              # 예약 생성
DELETE /api/reservations/:id          # 예약 삭제
POST   /api/players                   # 플레이어 등록
POST   /api/players/:id/rebuy         # 리바이
PATCH  /api/players/:id/status        # 플레이어 상태 변경
GET    /api/games/:id/stats           # 결제 현황
```

## 참고 사항

- **상태 관리**: Zustand (간단하고 빠름)
- **스타일링**: Tailwind v4 (native CSS variables)
- **타입 안전성**: TypeScript strict mode
- **빌드 도구**: Turbopack (Next.js 16)
