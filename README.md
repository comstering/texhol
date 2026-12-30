# TEXHOL

전국 홀덤펍 예약·게임 운영 관리 웹.

앱을 처음부터 다시 만드는 중입니다. 지금은 공개 화면(지점 찾기, 지점 페이지, 개인정보처리방침)까지 있습니다. 로그인과 스태프 화면은 아직 없습니다.

## 기술 스택

- Next.js 16 (App Router), React 19, TypeScript 5
- Tailwind CSS v4, Pretendard, Phosphor Icons, class-variance-authority
- Yarn

`package.json`에는 이전 앱에서 쓰던 의존성(Apollo Client, GraphQL, Zustand, RxJS)이 그대로 있습니다. 앱 코드는 아직 쓰지 않고, `graphql`만 mock 서버가 씁니다.

## 실행

```bash
yarn install
yarn dev      # http://localhost:3000 (GRAPHQL_URL의 서버를 쓴다)
yarn mock     # 서버가 없을 때: 예시 데이터를 주는 GraphQL 서버(4000). MOCK_DELAY_MS로 지연
              # MOCK_EMPTY=1이면 오늘 연 게임이 없는 상태
              # MOCK_NOW=2026-12-31T05:59:00+09:00처럼 시계를 옮겨 06:00 경계 확인
              # 로그인 예시 계정은 mock/data.mjs에 있다
yarn dev:mock # 다른 터미널에서, mock에 붙여 실행
yarn test     # Node 22.18 이상(.ts를 바로 실행)
yarn lint
yarn build
yarn start
ENABLE_UI_GALLERY=1 yarn dev   # /dev/ui 에서 공통 컴포넌트 확인
```

## 환경 변수

| 이름 | 설명 |
| --- | --- |
| `GRAPHQL_URL` | GraphQL 서버 주소(서버에서만 읽음) |
| `SITE_URL` | 공개 주소. 비우면 canonical·sitemap을 내지 않음 |

`.env.example`을 참고해 개인 설정은 `.env.local`에 둡니다.

## 구조

```text
src/
  app/            라우트
  components/public/ 공개 화면 전용
  lib/api/        GraphQL 조회
  components/ui/  공통 컴포넌트
  lib/            포맷, 도메인 타입
```
