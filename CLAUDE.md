# CLAUDE.md

전국 홀덤펍 예약·게임 운영 관리(TEXHOL)의 웹 앱.

## 기준 문서

| 무엇 | 어디 |
| --- | --- |
| 요구사항·수용 기준(REQ, AC) | `texhol-prd` 레포의 `PRD.md` |
| 화면·토큰·컴포넌트 규격(DAC) | `texhol-design` 레포의 `DESIGN-SPEC.md`. 시안(`prototype/`) 코드는 옮겨 쓰지 않는다 |
| API 계약 | `texhol-server`의 `api/src/main/resources/schema/`(GraphQL) |

문서끼리 다르면 작업을 멈추고 물어본다. 이전 앱의 화면과 코드는 참고하거나 되살리지 않는다.

## 명령

```bash
yarn install
yarn dev                         # http://localhost:3000 (GRAPHQL_URL의 서버를 쓴다)
yarn mock && yarn dev:mock       # 서버 없이: 터미널 두 개에서 각각 실행
yarn test                        # src/**/*.test.ts (node --test, Node 22.18 이상)
yarn lint
yarn build
ENABLE_UI_GALLERY=1 yarn dev     # /dev/ui 에서 공통 컴포넌트 확인
```

## 스택

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4(`src/app/globals.css`의 `@theme`), Pretendard(자체 제공), `@phosphor-icons/react`, `class-variance-authority`. 패키지 관리는 Yarn.

## 구조

```text
src/
  app/            라우트
  app/api/graphql 브라우저용 같은 출처 프록시(세션 쿠키)
  components/public/ 공개 화면 전용
  components/auth/ 로그인·로그아웃
  components/staff/ 스태프 화면 전용
  lib/api/        GraphQL 호출(서버·브라우저)
  lib/staff/      스태프 화면의 타입, 계산, 조회 훅(useStaffData)
  components/ui/  공통 컴포넌트
  lib/            포맷, 도메인 타입
```

`@/*`는 `./src/*`다. `mock/`은 개발용 GraphQL 서버다. 앱 코드에는 mock을 넣지 않는다(AC-158).

## 규칙

- 색·둥글기·글꼴은 `globals.css`의 토큰 이름으로만 쓴다. 컴포넌트에 hex를 쓰지 않는다.
- 아이콘은 Phosphor 하나만 쓴다. 장식 아이콘은 `aria-hidden`, 아이콘만 있는 버튼은 `aria-label`.
- 누르는 대상은 44×44px 이상. 360px 폭에서 가로 스크롤이 없어야 한다.
- 라이트·다크는 시스템 설정을 따른다. 화면 안 전환 버튼은 두지 않는다.
- "저장하지 못했어요"는 실패가 확실할 때만 쓴다. 결과를 모르면(`isUnknownResult`) "확인하지 못했어요"로 알린다.
- 저장: 낙관적 갱신 없음. 저장 중에는 같은 동작·닫기·전환을 막고, 실패하면 입력을 남긴 채 오류를 보인다(DESIGN-SPEC 5장 "저장 규칙").
- 시트에서 하는 정정·변경(요청 키가 없는 mutation)은 `useCorrection`으로 저장한다. 응답을 잃으면 다시 읽어 확인한다.
  - 게임 설정·계정(S-05, S-06)은 `useSettingSave`를 쓴다. 값 전체를 보내는 수정은 저장 전에 열 때의 값과 견준다.
- 알림(live region)은 미리 렌더해 두고 글자만 바꾼다.
- 공개 화면은 서버 렌더링에 `h1` 하나. 스태프 화면은 `noindex`.
- 닉네임·안내문은 사용자 입력이다. HTML로 넣지 않는다.
- 스태프 화면의 서버 조회는 `staffQuery`를 쓴다(로그인 확인과 원래 화면 복귀). 브라우저의 변경은 `clientRequest`를 쓴다.
- 저장 뒤에도 바뀌는 스태프 화면의 목록은 브라우저에서 `useStaffData`로 읽는다(로딩·오류·빈 상태를 둔다. 8초마다 다시 읽고 끊기면 안내한다). 다시 읽기에 실패하면 보던 목록과 시트를 그대로 둔다. 읽은 값으로 저장 여부를 확인한다.
- 저장 뒤 갱신에 `router.refresh()`를 쓰지 않는다. Next 16.2.4에서 `loading.tsx`·`<Suspense>` 경계가 있으면 반영이 간헐적으로 2.7초 안팎 멎는 것을 확인했다(Next를 올리면 다시 확인).
- 다시 눌러도 두 번 저장되지 않게 `clientRequestId`를 화면에 보인 대상마다 하나씩 유지한다.
  - 수단·금액처럼 다시 누를 때 바꿀 수 있는 값은 키에 넣지 않는다. 서버가 `REQUEST_ID_CONFLICT`로 앞 요청이 저장됐음을 알려 준다.
  - 서버가 오류 코드로 거절한 것은 저장 확인을 하지 않는다. 확인은 결과를 모를 때만 하고, 같은 내용의 새 기록이 있는지 본다.
  - 화면은 뒤에서 다시 읽힌다. 키에 바뀌는 값(부 번호, 결제 건수)을 넣었다면, 결과를 모르는 시도를 기억해 다음 조회에서 확인하고 다음 것을 새로 저장하지 않게 한다.

## 작업 방식

- `main`에 직접 커밋하지 않는다. 브랜치 → PR, 머지는 사용자가 한다.
- PR 전에 코드 리뷰를 받고, PR 본문에는 Chrome에서 띄운 화면 캡처(PC 1280×800, 모바일 360×740)를 넣는다.
- 공개 레포다. 비밀값과 개인 정보를 커밋하지 않는다.
