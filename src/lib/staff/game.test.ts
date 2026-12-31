import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buyInLabels,
  canPay,
  correctionOutcome,
  failureKind,
  hasAny,
  isCancelled,
  isStale,
  nicknameProblem,
  isRecorded,
  targetKey,
  parseNicknames,
  partialMessage,
  searchByNickname,
  type GameSessionData,
  type PayAttempt,
} from "./game.ts";

test("닉네임 일부로 찾고 대소문자·전각을 가리지 않는다", () => {
  const items = [{ nickname: "AllIn요정" }, { nickname: "민트초코" }];
  assert.deepEqual(searchByNickname(items, " allin "), [items[0]]);
  assert.deepEqual(searchByNickname(items, "Ａｌｌ"), [items[0]]);
  assert.deepEqual(searchByNickname(items, "초코"), [items[1]]);
  assert.deepEqual(searchByNickname(items, "  "), items);
  assert.deepEqual(searchByNickname(items, "없음"), []);
});

test("자음·모음만 쓴 닉네임도 일부로 찾는다", () => {
  const items = [{ nickname: "ㅋㅋㅠㅠ" }];
  assert.deepEqual(searchByNickname(items, "ㅋㅋ"), items);
  assert.deepEqual(searchByNickname(items, "ㅠㅠ"), items);
  assert.deepEqual(searchByNickname(items, "ㅎ"), []);
});

test("닉네임은 쉼표·줄바꿈으로 나누고 빈 값과 반복을 버린다", () => {
  assert.deepEqual(parseNicknames(" 라쿤, 치즈\n\n라쿤 ,,  "), ["라쿤", "치즈"]);
  assert.deepEqual(parseNicknames("  "), []);
});

test("일부만 들어가면 몇 명 넣었고 누가 왜 빠졌는지 알린다", () => {
  assert.equal(
    partialMessage(1, [{ nickname: "상어곰", reason: "ALREADY_ENTERED" }]),
    "1명 추가. 추가하지 못한 닉네임 - 상어곰: 이미 참가 중",
  );
});

const session = (over: Partial<GameSessionData>): GameSessionData => ({
  id: "1",
  round: 1,
  status: "RECRUITING",
  businessDate: "2026-12-31",
  game: { name: "몬스터", buyInAmount: 50000, rebuyAmount: 50000, rebuyLimit: 3 },
  waitingCount: 0,
  entryCount: 0,
  activeCount: 0,
  totalEntries: 0,
  reservations: [],
  entries: [],
  payments: {} as GameSessionData["payments"],
  ...over,
});
const buyIn = { id: "b", type: "INITIAL" as const, paymentMethod: "CASH" as const, amount: 50000, createdAt: "" };
const entry = { id: "e1", nickname: "라쿤", status: "ALIVE" as const, fromReservation: false, buyIns: [buyIn] };
const waiting = { id: "r1", number: 1, nickname: "라쿤", arrivalTime: null };

test("결제 창을 펼친 줄은 검색에 걸리지 않아도 남는다", () => {
  const items = [{ id: "e1", nickname: "상어곰" }, { id: "e2", nickname: "감자" }];
  assert.deepEqual(searchByNickname(items, "감자", "e1"), items);
  assert.deepEqual(searchByNickname(items, "감자"), [items[1]]);
});

test("대상이 사라졌거나 아웃·종료면 결제할 수 없다", () => {
  const rebuy = { kind: "rebuy" as const, id: "e1" };
  assert.equal(canPay(rebuy, session({ entries: [entry] })), true);
  assert.equal(canPay(rebuy, session({ entries: [{ ...entry, status: "SIT_OUT" }] })), false);
  assert.equal(canPay(rebuy, session({ entries: [entry], status: "CLOSED" })), false);
  assert.equal(canPay({ kind: "checkin", id: "r1" }, session({ reservations: [waiting] })), true);
  assert.equal(canPay({ kind: "checkin", id: "r1" }, session({})), false);
});

const cash = { method: "CASH" as const, amount: 50000, nickname: "라쿤" };
const rebuyBy = (id: string, paymentMethod: "CASH" | "CARD" | "POINTS", amount = 50000) => ({
  id,
  type: "RE_BUY" as const,
  paymentMethod,
  amount,
  createdAt: "",
});
const withBuyIns = (...buyIns: GameSessionData["entries"][number]["buyIns"]) =>
  session({ entries: [{ ...entry, buyIns: [...entry.buyIns, ...buyIns] }] });

test("결과를 모르던 리바이는 같은 수단·금액의 새 기록이 있을 때만 확인된다", () => {
  const attempt: PayAttempt = { kind: "rebuy", id: "e1", before: [buyIn.id], ...cash };
  assert.equal(isRecorded(attempt, withBuyIns()), false);
  assert.equal(isRecorded(attempt, withBuyIns(rebuyBy("b2", "CARD"))), false);
  assert.equal(isRecorded(attempt, withBuyIns(rebuyBy("b2", "CASH", 10000))), false);
  assert.equal(isRecorded(attempt, withBuyIns(rebuyBy("b2", "CARD"), rebuyBy("b3", "CASH"))), true);
  // 누르기 전부터 있던 같은 기록은 세지 않는다.
  const again: PayAttempt = { ...attempt, before: [buyIn.id, "b2"] };
  assert.equal(isRecorded(again, withBuyIns(rebuyBy("b2", "CASH"))), false);
});

test("결과를 모르던 참가는 바인의 수단·금액까지 맞춰 본다", () => {
  const attempt: PayAttempt = { kind: "checkin", id: "r1", before: [], ...cash };
  const joined = (paymentMethod: "CASH" | "CARD", amount: number) =>
    session({ entries: [{ ...entry, buyIns: [{ ...buyIn, type: "INITIAL", paymentMethod, amount }] }] });
  assert.equal(isRecorded(attempt, session({ reservations: [waiting] })), false);
  assert.equal(isRecorded(attempt, session({})), false);
  assert.equal(isRecorded(attempt, joined("CARD", 30000)), false);
  assert.equal(isRecorded(attempt, joined("CASH", 50000)), true);
});

test("요청 키는 대상마다 하나이고 거절된 결제는 저장 확인을 하지 않는다", () => {
  assert.equal(targetKey({ kind: "rebuy", id: "e1" }), "rebuy|e1");
  assert.equal(failureKind("REQUEST_ID_CONFLICT"), "conflict");
  assert.equal(failureKind("ALREADY_JOINED"), "stale");
  assert.equal(failureKind("REBUY_LIMIT_EXCEEDED"), "limit");
  assert.equal(failureKind("FORBIDDEN"), "rejected");
  assert.equal(failureKind("OFFLINE"), "rejected");
  assert.equal(failureKind("NETWORK"), "unknown");
  assert.equal(failureKind("INTERNAL_ERROR"), "unknown");
});

test("정정 실패는 결과를 모를 때만 다시 읽은 값을 본다", () => {
  assert.equal(correctionOutcome("DUPLICATE_NICKNAME", false, false), "duplicate");
  assert.equal(correctionOutcome("DUPLICATE_GAME_NAME", false, false), "duplicate");
  // 결과를 모른 새 항목을 다시 보냈더니 겹친다면 앞 요청이 저장한 것이다.
  assert.equal(correctionOutcome("DUPLICATE_LOGIN_ID", false, true, true), "saved");
  assert.equal(correctionOutcome("DUPLICATE_LOGIN_ID", false, false, true), "duplicate");
  assert.equal(correctionOutcome("NOT_FOUND", false, true), "gone");
  assert.equal(correctionOutcome("RESERVATION_NOT_WAITING", false, false), "gone");
  assert.equal(correctionOutcome("FORBIDDEN", false, true), "failed");
  assert.equal(correctionOutcome("NETWORK", true, true), "saved");
  assert.equal(correctionOutcome("NETWORK", true, false), "failed");
  assert.equal(correctionOutcome("NETWORK", true, null), "unknown");
});

test("저장 확인의 닉네임은 대소문자·전각을 가리지 않는다", () => {
  assert.equal(hasAny(session({ reservations: [{ ...waiting, nickname: "AllIn" }] }), ["ａｌｌｉｎ"]), true);
  assert.equal(hasAny(session({ entries: [entry] }), ["하늘"]), false);
});

test("결제 기록의 이름은 바인, 리바이 순번이다", () => {
  const buyIn = (type: "INITIAL" | "RE_BUY") => ({ id: "b", type, paymentMethod: "CASH" as const, amount: 0, createdAt: "" });
  assert.deepEqual(buyInLabels([buyIn("INITIAL"), buyIn("RE_BUY"), buyIn("RE_BUY")]), ["바인", "리바이 1", "리바이 2"]);
});

test("앞선 시도의 결과를 몰랐다면 '없다'는 거절은 저장된 것이다", () => {
  assert.equal(correctionOutcome("NOT_FOUND", false, true, true), "saved");
  assert.equal(correctionOutcome("NOT_FOUND", false, false, true), "gone");
  assert.equal(correctionOutcome("NOT_FOUND", false, null, true), "gone");
});

test("수정 화면을 연 뒤 다른 기기가 바꾸면 낡은 값이다", () => {
  const record = { kind: "record" as const, id: "b", paymentMethod: "CASH" as const, amount: 50000 };
  const now = session({ entries: [entry] });
  assert.equal(isStale(record, now), false);
  assert.equal(isStale({ ...record, amount: 30000 }, now), true);
  assert.equal(isStale(record, session({})), true);
  assert.equal(isStale({ kind: "entry", id: "e1", nickname: "라쿤" }, now), false);
  assert.equal(isStale({ kind: "entry", id: "e1", nickname: "너구리" }, now), true);
  const reserved = session({ reservations: [{ ...waiting, arrivalTime: "22:00" }] });
  const draft = { kind: "reservation" as const, id: waiting.id, nickname: waiting.nickname, arrivalTime: "22:00" };
  assert.equal(isStale(draft, reserved), false);
  assert.equal(isStale({ ...draft, arrivalTime: "20:30" }, reserved), true);
});

test("닉네임 길이는 글자로 센다", () => {
  assert.equal(nicknameProblem("🦈".repeat(20)), "");
  assert.equal(nicknameProblem("🦈".repeat(21)), "20자를 넘어요.");
  assert.equal(nicknameProblem(""), "닉네임을 적어 주세요.");
});

test("대기에서 빠져도 참가했거나 게임이 끝났으면 취소가 아니다", () => {
  assert.equal(isCancelled(session({}), waiting.id, "하늘"), true);
  assert.equal(isCancelled(session({ reservations: [waiting] }), waiting.id, waiting.nickname), false);
  assert.equal(isCancelled(session({ entries: [entry] }), waiting.id, "라쿤"), false);
  assert.equal(isCancelled(session({ status: "CLOSED" }), waiting.id, "하늘"), false);
});

test("앞선 결과를 모르면 이번 거절로 실패를 단정하지 않는다", () => {
  assert.equal(correctionOutcome("OFFLINE", false, null, true), "unknown");
  assert.equal(correctionOutcome("OFFLINE", false, false, true), "unknown");
  assert.equal(correctionOutcome("FORBIDDEN", false, true, true), "saved");
});
