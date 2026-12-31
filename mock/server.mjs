/**
 * 서버 없이 화면을 띄우기 위한 개발용 GraphQL 서버. 앱 코드에는 mock이 없다.
 * 실행: yarn mock (다른 터미널에서 yarn dev:mock)
 */
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { buildSchema, graphql, GraphQLError } from "graphql";
import { accounts, gameTypes, mockPassword, pastSessions, stores, todaySessions } from "./data.mjs";
import { entryResolvers } from "./entries.mjs";
import { settingsResolvers } from "./settings.mjs";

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
/** 비활성 계정은 이미 로그인한 세션도 거절한다(AC-151). */
const signedIn = (context) => {
  const account = sessions.get(context.token);
  return account?.active ? account : fail("UNAUTHENTICATED");
};
/** MOCK_NOW(예: 2026-12-31T05:59:00+09:00)를 주면 그 시각부터 흐른다. 06:00 경계 확인용. */
const clockOffset = process.env.MOCK_NOW ? Date.parse(process.env.MOCK_NOW) - Date.now() : 0;
/** 06:00에 바뀌는 한국 시간의 영업일 */
const businessDate = () =>
  new Date(Date.now() + clockOffset + 3 * 3_600_000).toISOString().slice(0, 10);
const sessionCookie = (value, maxAge) =>
  // 서버와 달리 Secure를 붙이지 않는다(http로 띄우는 개발용).
  `texhol_session=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax`;

/** 영업일에서 days일 전 */
const daysBefore = (date, days) =>
  new Date(Date.parse(`${date}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);
/** MOCK_EMPTY=1이면 오늘 연 게임이 없는 상태로 시작한다. 지난 영업일 게임은 S-04에서 본다. */
const gameSessions = [
  ...(process.env.MOCK_EMPTY ? [] : todaySessions()).map((item) => ({ ...item, date: businessDate() })),
  ...pastSessions().map((item) => ({ ...item, date: daysBefore(businessDate(), 1) })),
];
const opened = new Map();

const nextRound = (gameId) =>
  Math.max(0, ...sessionsOf(businessDate()).filter((item) => item.gameId === gameId).map((item) => item.round)) + 1;
const gameOf = (type) => ({ ...type, nextRound: () => nextRound(type.id) });
/** 수단별 바인·리바이 건수와 금액 */
const paymentsOf = (entries) => {
  const buyIns = entries.flatMap((entry) => entry.buyIns);
  const tally = (list) => ({ count: list.length, amount: list.reduce((sum, item) => sum + item.amount, 0) });
  const summary = (list) => ({
    buyIn: tally(list.filter((item) => item.type === "INITIAL")),
    rebuy: tally(list.filter((item) => item.type === "RE_BUY")),
    total: tally(list),
  });
  const of = (method) => summary(buyIns.filter((item) => item.paymentMethod === method));
  return { cash: of("CASH"), card: of("CARD"), points: of("POINTS"), total: summary(buyIns) };
};
const sessionOf = (item) => ({
  ...item,
  businessDate: item.date,
  game: gameOf(gameTypes.find((type) => type.id === item.gameId)),
  waitingCount: item.reservations.length,
  entryCount: item.entries.length,
  activeCount: item.entries.filter((entry) => entry.status === "ALIVE").length,
  totalEntries: item.entries.reduce((sum, entry) => sum + entry.buyIns.length, 0),
  entries: item.entries.map((entry) => ({ ...entry, rebuyCount: entry.buyIns.length - 1 })),
  payments: paymentsOf(item.entries),
});
const sessionsOf = (date) => gameSessions.filter((item) => item.date === date);
/** 시작 시간순(06:00 기준), 종료는 뒤 */
const sortedSessions = (date) => {
  const order = (item) => `${item.status === "CLOSED" ? 1 : 0}${item.startTime < "06:00" ? 1 : 0}${item.startTime}`;
  return sessionsOf(date).sort((a, b) => order(a).localeCompare(order(b))).map(sessionOf);
};
const dayOf = (date) => ({
  date,
  gameSessions: () => sortedSessions(date),
  payments: () => paymentsOf(sessionsOf(date).flatMap((item) => item.entries)),
});
const today = () => dayOf(businessDate());

const rootValue = {
  ...entryResolvers({ gameSessions, gameTypes, sessionOf, signedIn, fail, businessDate }),
  ...settingsResolvers({ accounts, gameTypes, gameOf, signedIn, fail }),
  openGameSession: ({ input }, context) => {
    signedIn(context);
    const type = gameTypes.find((item) => item.id === input.gameId) ?? fail("NOT_FOUND");
    const payload = `${input.gameId}|${input.startTime}`;
    const previous = opened.get(input.clientRequestId);
    if (previous && previous.payload !== payload) fail("REQUEST_ID_CONFLICT");
    let item = previous?.item;
    if (!item) {
      item = {
        id: randomUUID(),
        date: businessDate(),
        gameId: type.id,
        round: nextRound(type.id),
        startTime: input.startTime,
        status: "RECRUITING",
        reservations: [],
        entries: [],
      };
      gameSessions.push(item);
      opened.set(input.clientRequestId, { item, payload });
    }
    return { gameSession: sessionOf(item) };
  },
  closeBusinessDay: ({ input }, context) => {
    signedIn(context);
    if (input.date > businessDate()) fail("INVALID_INPUT");
    for (const item of sessionsOf(input.date)) Object.assign(item, { status: "CLOSED", reservations: [] });
    return dayOf(input.date);
  },
  gameSession: ({ id }, context) => {
    const account = signedIn(context);
    const item = gameSessions.find((session) => session.id === id) ?? fail("NOT_FOUND");
    if (account.role === "STAFF" && item.date !== businessDate()) fail("FORBIDDEN");
    return sessionOf(item);
  },
  me: (_, context) => signedIn(context),
  businessReport: ({ date }, context) => {
    const account = signedIn(context);
    if (account.role === "STAFF" && date !== businessDate()) fail("FORBIDDEN");
    return dayOf(date);
  },
  businessDay: (_, context) => signedIn(context) && today(),
  login: ({ input }, context) => {
    const loginId = input.loginId.trim().toLowerCase();
    const record = failures.get(loginId) ?? { count: 0, until: 0 };
    if (record.until > Date.now()) fail("LOGIN_LOCKED");
    const account = accounts.find((item) => item.loginId === loginId);
    if (!account?.active || input.password !== (account.password ?? mockPassword)) {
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
