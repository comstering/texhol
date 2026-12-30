import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canPay,
  isSaved,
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
const buyIn = { id: "b", type: "INITIAL" as const, paymentMethod: "CASH" as const, amount: 50000 };
const entry = { id: "e1", nickname: "라쿤", status: "ALIVE" as const, buyIns: [buyIn] };
const waiting = { id: "r1", number: 1, nickname: "라쿤", arrivalTime: null };

test("대상이 사라졌거나 아웃·종료면 결제할 수 없다", () => {
  const rebuy = { kind: "rebuy" as const, id: "e1" };
  assert.equal(canPay(rebuy, session({ entries: [entry] })), true);
  assert.equal(canPay(rebuy, session({ entries: [{ ...entry, status: "SIT_OUT" }] })), false);
  assert.equal(canPay(rebuy, session({ entries: [entry], status: "CLOSED" })), false);
  assert.equal(canPay({ kind: "checkin", id: "r1" }, session({ reservations: [waiting] })), true);
  assert.equal(canPay({ kind: "checkin", id: "r1" }, session({})), false);
});

test("결과를 모르던 결제는 나중에 읽은 값으로 확인한다", () => {
  const rebuy: PayAttempt = { kind: "rebuy", id: "e1", nickname: "라쿤", before: 1, message: "" };
  assert.equal(isSaved(rebuy, session({ entries: [entry] })), false);
  assert.equal(isSaved(rebuy, session({ entries: [{ ...entry, buyIns: [buyIn, buyIn] }] })), true);
  const checkin: PayAttempt = { kind: "checkin", id: "r1", nickname: "라쿤", before: 0, message: "" };
  assert.equal(isSaved(checkin, session({ reservations: [waiting] })), false);
  assert.equal(isSaved(checkin, session({})), false);
  assert.equal(isSaved(checkin, session({ entries: [entry] })), true);
});
