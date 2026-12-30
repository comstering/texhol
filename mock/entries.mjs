/** 예약·참가·리바이·아웃·정정·게임 상태 mock. 규칙은 texhol-server docs/v2를 줄여 옮긴 것이다. */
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
  /** 취소한 예약 ID → 게임. 다시 취소해도 성공한다. */
  const cancelled = new Map();
  const findBuyIn = (id) => {
    for (const session of gameSessions) {
      for (const entry of session.entries) {
        const found = entry.buyIns.find((item) => item.id === id);
        if (found) return { session, entry, found };
      }
    }
    return fail("NOT_FOUND");
  };
  /** 그 게임의 다른 참가자·대기 예약과 겹치는 닉네임은 안 된다. */
  const freeNickname = (session, raw, self) => {
    const nickname = raw.trim();
    if (!nickname || [...nickname].length > 20) fail("INVALID_INPUT");
    const others = [...session.entries, ...session.reservations].filter((item) => item !== self);
    if (others.some((item) => same(item.nickname, nickname))) fail("DUPLICATE_NICKNAME");
    return nickname;
  };
  const waitingReservation = (id) => {
    for (const session of gameSessions) {
      const reservation = session.reservations.find((item) => item.id === id);
      if (reservation) return { session, reservation };
    }
    return fail("RESERVATION_NOT_WAITING");
  };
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
      const reason = !nickname ? "BLANK" : [...nickname].length > 20 ? "TOO_LONG" : reject(nickname);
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
        const entry = {
          ...newEntry(reservation.nickname, input.paymentMethod, input.amount, true),
          reservation,
        };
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
            const entry = {
              ...newEntry(nickname, input.paymentMethod, input.amount, Boolean(reserved)),
              reservation: reserved,
            };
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
    updateBuyIn: ({ input }, context) => {
      const account = signedIn(context);
      const { session, entry, found } = findBuyIn(input.buyInId);
      open(mine(account, session));
      Object.assign(found, { paymentMethod: input.paymentMethod, amount: checkAmount(input.amount) });
      return entryPayload(session, entry)();
    },
    deleteRebuy: ({ input }, context) => {
      const account = signedIn(context);
      const { session, entry, found } = findBuyIn(input.buyInId);
      open(mine(account, session));
      if (found.type !== "RE_BUY") fail("INVALID_INPUT");
      entry.buyIns = entry.buyIns.filter((item) => item !== found);
      return entryPayload(session, entry)();
    },
    cancelEntry: ({ input }, context) => {
      const account = signedIn(context);
      const { session, entry } = findEntry(input.entryId);
      open(mine(account, session));
      session.entries = session.entries.filter((item) => item !== entry);
      // 예약에서 온 참가는 원래 번호로 대기에 돌아온다.
      if (entry.reservation) {
        session.reservations = [...session.reservations, entry.reservation].sort((a, b) => a.number - b.number);
      }
      return { gameSession: sessionOf(session) };
    },
    renameEntry: ({ input }, context) => {
      const account = signedIn(context);
      const { session, entry } = findEntry(input.entryId);
      open(mine(account, session));
      entry.nickname = freeNickname(session, input.nickname, entry);
      return entryPayload(session, entry)();
    },
    updateReservation: ({ input }, context) => {
      const account = signedIn(context);
      const { session, reservation } = waitingReservation(input.reservationId);
      open(mine(account, session));
      reservation.nickname = freeNickname(session, input.nickname, reservation);
      reservation.arrivalTime = input.arrivalTime ?? null;
      return { gameSession: sessionOf(session) };
    },
    cancelReservation: ({ input }, context) => {
      const account = signedIn(context);
      const done = cancelled.has(input.reservationId) && sessionById(cancelled.get(input.reservationId));
      if (done) return { gameSession: sessionOf(mine(account, done)) };
      const { session, reservation } = waitingReservation(input.reservationId);
      open(mine(account, session));
      session.reservations = session.reservations.filter((item) => item !== reservation);
      cancelled.set(reservation.id, session.id);
      return { gameSession: sessionOf(session) };
    },
    updateGameSessionStatus: ({ input }, context) => {
      const account = signedIn(context);
      const session = mine(account, sessionById(input.gameSessionId));
      if (session.status !== input.status) {
        if (session.status === "CLOSED") {
          if (account.role !== "OWNER") fail("FORBIDDEN");
          if (input.status !== "EARLY_CLOSE") fail("INVALID_STATUS_CHANGE");
        }
        session.status = input.status;
        if (input.status === "CLOSED") session.reservations = [];
      }
      return { gameSession: sessionOf(session) };
    },
  };
}
