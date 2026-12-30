/**
 * 서버 없이 화면을 띄우기 위한 개발용 GraphQL 서버. 앱 코드에는 mock이 없다.
 * 실행: yarn mock (다른 터미널에서 yarn dev:mock)
 */
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { buildSchema, graphql, GraphQLError } from "graphql";
import { accounts, mockPassword, stores } from "./data.mjs";

const port = Number(process.env.MOCK_PORT ?? 4000);
/** 느린 서버를 흉내 낸다(로딩 표시 확인용). */
const delay = Number(process.env.MOCK_DELAY_MS ?? 0);
const origin = `http://127.0.0.1:${port}`;
const schema = buildSchema(readFileSync(new URL("./schema.graphqls", import.meta.url), "utf8"));

/** 메모리에만 둔다. 다시 켜면 로그인과 잠금이 모두 풀린다. */
const sessions = new Map();
const failures = new Map();
const LOCK_MS = 60_000;

const fail = (code) => {
  throw new GraphQLError(code, { extensions: { code } });
};
const signedIn = (context) => sessions.get(context.token) ?? fail("UNAUTHENTICATED");
/** 06:00에 바뀌는 한국 시간의 영업일 */
const businessDate = () =>
  new Date(Date.now() + 3 * 3_600_000).toISOString().slice(0, 10);
const sessionCookie = (value, maxAge) =>
  // 서버와 달리 Secure를 붙이지 않는다(http로 띄우는 개발용).
  `texhol_session=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax`;

const rootValue = {
  me: (_, context) => signedIn(context),
  businessDay: (_, context) => signedIn(context) && { date: businessDate() },
  login: ({ input }, context) => {
    const loginId = input.loginId.trim().toLowerCase();
    const record = failures.get(loginId) ?? { count: 0, until: 0 };
    if (record.until > Date.now()) fail("LOGIN_LOCKED");
    const account = accounts.find((item) => item.loginId === loginId);
    if (!account || input.password !== mockPassword) {
      const count = record.count + 1;
      failures.set(loginId, { count: count % 5, until: count >= 5 ? Date.now() + LOCK_MS : 0 });
      fail(count >= 5 ? "LOGIN_LOCKED" : "LOGIN_FAILED");
    }
    failures.delete(loginId);
    const token = randomUUID();
    sessions.set(token, account);
    context.setCookie = sessionCookie(token, 30 * 86_400);
    return { expiresAt: new Date(Date.now() + 12 * 3_600_000).toISOString(), account };
  },
  logout: (_, context) => {
    sessions.delete(context.token);
    context.setCookie = sessionCookie("", 0);
    return true;
  },
  publicStores: () => stores(origin),
  publicStore: ({ id }) => stores(origin).find((store) => store.id === id) ?? null,
};

const image = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
<rect width="640" height="360" fill="#2b3a55"/><text x="320" y="192" fill="#fff" font-size="40" text-anchor="middle" font-family="sans-serif">예시 사진</text></svg>`;

createServer((request, response) => {
  if (request.method === "GET" && request.url === "/images/store.svg") {
    response.writeHead(200, { "content-type": "image/svg+xml; charset=utf-8" }).end(image);
    return;
  }
  if (request.method !== "POST" || request.url !== "/graphql") {
    response.writeHead(404).end();
    return;
  }

  let body = "";
  request.on("data", (chunk) => (body += chunk));
  request.on("end", async () => {
    await new Promise((resolve) => setTimeout(resolve, delay));
    try {
      const { query, variables } = JSON.parse(body);
      const contextValue = {
        token: /(?:^|;\s*)texhol_session=([^;]*)/.exec(request.headers.cookie ?? "")?.[1],
      };
      const result = await graphql({
        schema,
        source: query,
        rootValue,
        contextValue,
        variableValues: variables,
      });
      const headers = { "content-type": "application/json" };
      if (contextValue.setCookie) headers["set-cookie"] = contextValue.setCookie;
      response.writeHead(200, headers).end(JSON.stringify(result));
    } catch {
      response.writeHead(400).end();
    }
  });
}).listen(port, "127.0.0.1", () => console.log(`mock GraphQL: ${origin}/graphql`));
