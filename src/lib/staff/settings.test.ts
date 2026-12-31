import assert from "node:assert/strict";
import { test } from "node:test";
import {
  accountProblems,
  gameDraft,
  gameInput,
  gameProblems,
  sameGame,
  scheduleLabel,
  type GameType,
} from "./settings.ts";

const draft = { ...gameDraft(null), name: "몬스터" };
const fields = (over: Partial<typeof draft>) => gameProblems({ ...draft, ...over }).map(([field]) => field);

test("게임 종류는 제한 안의 값만 저장한다", () => {
  assert.deepEqual(gameProblems(draft), []);
  assert.deepEqual(fields({ name: "  " }), ["name"]);
  assert.deepEqual(fields({ name: "가".repeat(31) }), ["name"]);
  assert.deepEqual(fields({ buyInAmount: null, rebuyAmount: 100_000_001 }), ["buyInAmount", "rebuyAmount"]);
  assert.deepEqual(fields({ buyInAmount: 0, rebuyAmount: 100_000_000 }), []);
  assert.deepEqual(fields({ description: "가".repeat(1001) }), ["description"]);
  assert.deepEqual(fields({ startTime: "" }), ["startTime"]);
});

test("리바이 한도는 0부터, 최소 인원은 1부터 999까지고 비울 수 있다", () => {
  assert.deepEqual(fields({ rebuyLimit: "0", minPlayers: "1" }), []);
  assert.deepEqual(fields({ rebuyLimit: "999", minPlayers: "999" }), []);
  assert.deepEqual(fields({ rebuyLimit: "1000", minPlayers: "0" }), ["rebuyLimit", "minPlayers"]);
  assert.deepEqual(fields({ rebuyLimit: "-1", minPlayers: "1.5" }), ["rebuyLimit", "minPlayers"]);
});

test("빈 한도는 제한 없음이고, 매주가 아니면 요일을 보내지 않는다", () => {
  const input = gameInput({ ...draft, name: " 몬스터 ", rebuyLimit: "", description: "  " });
  assert.equal(input.name, "몬스터");
  assert.equal(input.rebuyLimit, null);
  assert.equal(input.dayOfWeek, null);
  assert.equal(input.description, null);
  assert.equal(gameInput({ ...draft, scheduleType: "WEEKLY", dayOfWeek: 7 }).dayOfWeek, 7);
  assert.equal(gameInput({ ...draft, rebuyLimit: "0" }).rebuyLimit, 0);
});

test("저장한 내용과 다시 읽은 게임을 비교하고 주기를 읽기 좋게 보인다", () => {
  const game: GameType = { id: "1", ...gameInput({ ...draft, scheduleType: "WEEKLY", dayOfWeek: 6 }) };
  assert.ok(sameGame(game, gameInput({ ...draft, scheduleType: "WEEKLY", dayOfWeek: 6 })));
  assert.ok(!sameGame(game, gameInput(draft)));
  assert.equal(scheduleLabel(game), "매주 토 19:00");
  assert.equal(scheduleLabel({ ...game, scheduleType: "MONTHLY", dayOfWeek: null }), "매월 19:00");
  assert.deepEqual(gameDraft(game).rebuyLimit, "");
});

test("계정의 이름, 아이디, 비밀번호 제한", () => {
  const account = { name: "스태프", loginId: "staff.2", password: "a".repeat(8) };
  const bad = (over: Partial<typeof account>) => accountProblems({ ...account, ...over }).map(([field]) => field);
  assert.deepEqual(bad({}), []);
  assert.deepEqual(bad({ name: "" }), ["name"]);
  assert.deepEqual(bad({ loginId: "Ab" }), ["loginId"]);
  assert.deepEqual(bad({ loginId: "Staff" }), ["loginId"]);
  assert.deepEqual(bad({ password: "a".repeat(7) }), ["password"]);
  assert.deepEqual(bad({ password: "a".repeat(73) }), ["password"]);
  // 72바이트 제한: 한글 25자는 75바이트다.
  assert.deepEqual(bad({ password: "가".repeat(25) }), ["password"]);
});
