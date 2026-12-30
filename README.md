# TEXHOL

전국 홀덤펍 예약·게임 운영 관리 웹.

앱을 처음부터 다시 만드는 중입니다. 지금은 빌드되는 빈 앱만 있습니다.

## 기술 스택

- Next.js 16 (App Router), React 19, TypeScript 5
- Tailwind CSS v4
- Yarn

`package.json`에는 이전 앱에서 쓰던 의존성(Apollo Client, GraphQL, Zustand, RxJS, lucide-react)이 그대로 있습니다. 지금 코드는 쓰지 않습니다.

## 실행

```bash
yarn install
yarn dev      # http://localhost:3000
yarn lint
yarn build
yarn start
```

## 환경 변수

`.env.example`을 참고해 개인 설정은 `.env.local`에 둡니다.

## 구조

```text
src/app/
  layout.tsx
  page.tsx
  globals.css
```
