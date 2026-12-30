/** 예약·참가·리바이·아웃 mock. 규칙은 texhol-server docs/v2를 줄여 옮긴 것이다. */
import { randomUUID } from "node:crypto";

export function entryResolvers({ gameSessions, gameTypes, sessionOf, signedIn, fail, businessDate }) {
  const results = new Map();
  /** 같은 요청 키는 한 번만 저장한다. 내용이 다르면 REQUEST_ID_CONFLICT */
  const once = ({ clientRequestId, ...rest }, run) => {
    // 서버처럼 allowOverLimit은 비교하지 않는다.
    const payload = JSON.stringify({ ...rest, allowOverLimit: undefined });
    const previous = results.get(clientRequestId);
    if (previous && previous.payload !== payload) fail("REQUEST_ID_CONFLICT");
    if (previous) return previous.result();
    const result = run();
    results.set(clientRequestId, { payload, result });
    return result();
  };
  /** 서버처럼 스태프는 지난 영업일의 게임을 고칠 수 없다. */
  const mine = (account, session) =>
    account.role === "STAFF" && session.date !== businessDate() ? fail("FORBIDDEN") : session;
  const sessionById = (id) => gameSessions.find((item) => item.id === id) ?? fail("NOT_FOUND");
  const open = (session) => (session.status === "CLOSED" ? fail("GAME_SESSION_CLOSED") : session);
  const findEntry = (id) => {
    for (const session of gameSessions) {
      const entry = session.entries.find((item) => item.id === id);
      if (entry) return { session, entry };
    }
    return fail("NOT_FOUND");
  };
  const same = (a, b) => a.normalize("NFKC").toLowerCase() === b.normalize("NFKC").toLowerCase();
  const checkAmount = (amount) => (amount < 0 || amount > 100_000_000 ? fail("INVALID_INPUT") : amount);
  const buyIn = (type, paymentMethod, amount) => ({
    id: randomUUID(),
    type,
    paymentMethod,
    amount: checkAmount(amount),
    createdAt: new Date().toISOString(),
  });
  const newEntry = (nickname, method, amount, fromReservation) => ({
    id: randomUUID(),
    nickname,
    status: "ALIVE",
    fromReservation,
    buyIns: [buyIn("INITIAL", method, amount)],
    createdAt: new Date().toISOString(),
  });
  const entryPayload = (session, entry) => () => ({
    entry: { ...entry, rebuyCount: entry.buyIns.length - 1 },
    gameSession: sessionOf(session),
  });

  /** 닉네임을 하나씩 넣고 안 되는 것은 이유와 함께 돌려준다. */
  const addEach = (nicknames, reject, add) => {
    const added = [];
    const rejected = [];
    for (const raw of nicknames) {
      const nickname = raw.trim();
      const reason = !nickname ? "BLANK" : nickname.length > 20 ? "TOO_LONG" : reject(nickname);
      if (reason) rejected.push({ nickname, reason });
      else added.push(add(nickname));
    }
    return { added, rejected };
  };

  return {
    addReservations: ({ input }, context) => {
      const account = signedIn(context);
      return once(input, () => {
        const session = mine(account, sessionById(input.gameSessionId));
        if (session.status !== "RECRUITING") fail("GAME_NOT_RECRUITING");
        const { added, rejected } = addEach(
          input.nicknames,
          (name) =>
            session.entries.some((item) => same(item.nickname, name))
              ? "ALREADY_ENTERED"
              : session.reservations.some((item) => same(item.nickname, name))
                ? "ALREADY_WAITING"
                : null,
          (nickname) => {
            // 접수 번호는 다시 쓰지 않는다.
            session.issued = Math.max(session.issued ?? 0, ...session.reservations.map((item) => item.number)) + 1;
            const reservation = { id: randomUUID(), number: session.issued, nickname, arrivalTime: input.arrivalTime ?? null };
            session.reservations.push(reservation);
            return reservation;
          },
        );
        return () => ({ gameSession: sessionOf(session), added, rejected });
      });
    },
    checkInReservation: ({ input }, context) => {
      const account = signedIn(context);
      return once(input, () => {
        const session = open(
          gameSessions.find((item) => item.reservations.some((r) => r.id === input.reservationId)) ??
            fail("RESERVATION_NOT_WAITING"),
        );
        mine(account, session);
        const reservation = session.reservations.find((item) => item.id === input.reservationId);
        if (session.entries.some((item) => same(item.nickname, reservation.nickname))) fail("ALREADY_JOINED");
        const entry = newEntry(reservation.nickname, input.paymentMethod, input.amount, true);
        session.reservations = session.reservations.filter((item) => item !== reservation);
        session.entries.unshift(entry);
        return entryPayload(session, entry);
      });
    },
    addWalkInEntries: ({ input }, context) => {
      const account = signedIn(context);
      return once(input, () => {
        const session = open(mine(account, sessionById(input.gameSessionId)));
        checkAmount(input.amount);
        const { added, rejected } = addEach(
          input.nicknames,
          (name) => (session.entries.some((item) => same(item.nickname, name)) ? "ALREADY_ENTERED" : null),
          (nickname) => {
            const reserved = session.reservations.find((item) => same(item.nickname, nickname));
            session.reservations = session.reservations.filter((item) => item !== reserved);
            const entry = newEntry(nickname, input.paymentMethod, input.amount, Boolean(reserved));
            session.entries.unshift(entry);
            return { ...entry, rebuyCount: 0 };
          },
        );
        return () => ({ gameSession: sessionOf(session), added, rejected });
      });
    },
    addRebuy: ({ input }, context) => {
      const account = signedIn(context);
      return once(input, () => {
        const { session, entry } = findEntry(input.entryId);
        open(mine(account, session));
        if (entry.status !== "ALIVE") fail("ENTRY_OUT");
        const limit = gameTypes.find((type) => type.id === session.gameId).rebuyLimit;
        if (limit !== null && entry.buyIns.length - 1 >= limit && !input.allowOverLimit) fail("REBUY_LIMIT_EXCEEDED");
        entry.buyIns.push(buyIn("RE_BUY", input.paymentMethod, input.amount));
        return entryPayload(session, entry);
      });
    },
    setEntryOut: ({ input }, context) => {
      const account = signedIn(context);
      const { session, entry } = findEntry(input.entryId);
      open(mine(account, session));
      entry.status = input.out ? "SIT_OUT" : "ALIVE";
      return entryPayload(session, entry)();
    },
  };
}
