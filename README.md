# TEXHOL

전국 홀덤펍 예약·게임 운영 관리 웹.

앱을 처음부터 다시 만드는 중입니다. 지금은 디자인 토큰과 공통 컴포넌트까지 있고, 실제 화면은 아직 없습니다.

## 기술 스택

- Next.js 16 (App Router), React 19, TypeScript 5
- Tailwind CSS v4, Pretendard, Phosphor Icons, class-variance-authority
- Yarn

`package.json`에는 이전 앱에서 쓰던 의존성(Apollo Client, GraphQL, Zustand, RxJS)이 그대로 있습니다. 지금 코드는 쓰지 않습니다.

## 실행

```bash
yarn install
yarn dev      # http://localhost:3000
yarn test     # Node 22.18 이상(.ts를 바로 실행)
yarn lint
yarn build
yarn start
ENABLE_UI_GALLERY=1 yarn dev   # /dev/ui 에서 공통 컴포넌트 확인
```

## 환경 변수

`.env.example`을 참고해 개인 설정은 `.env.local`에 둡니다.

## 구조

```text
src/
  app/            라우트
  components/ui/  공통 컴포넌트
  lib/            포맷, 도메인 타입
```
