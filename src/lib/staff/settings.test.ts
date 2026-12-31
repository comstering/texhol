import assert from "node:assert/strict";
import { test } from "node:test";
import {
  accountProblems,
  editState,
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

test("열어 둔 사이 바뀐 게임은 옛값으로 덮지 않는다", () => {
  const opened: GameType = { id: "1", ...gameInput(draft) };
  const unchanged = gameInput(draft);
  const mine = gameInput({ ...draft, rebuyLimit: "5" });
  const theirs = { ...opened, buyInAmount: 70_000 };
  assert.equal(editState(opened, opened, [], mine), "save");
  assert.equal(editState(theirs, opened, [], mine), "changed");
  assert.equal(editState({ ...opened, active: false }, opened, [], mine), "changed");
  assert.equal(editState(undefined, opened, [], mine), "changed");
  // 바꾼 것이 없으면 그사이 남이 바꿨어도 보내지 않는다.
  assert.equal(editState(theirs, opened, [], unchanged), "unchanged");
});

test("결과를 모르는 저장 뒤에는 내가 보낸 값을 남의 변경으로 보지 않는다", () => {
  const opened: GameType = { id: "1", ...gameInput(draft) };
  const first = gameInput({ ...draft, buyInAmount: 80_000 });
  const landed: GameType = { id: "1", ...first };
  const back = gameInput(draft);
  // 뒤늦게 보인 내 저장
  assert.equal(editState(landed, opened, [first], first), "saved");
  assert.equal(editState(opened, opened, [first], first), "save");
  // 값을 되돌려 저장하면, 아직 안 보여도 보낸다.
  assert.equal(editState(opened, opened, [first], back), "save");
  assert.equal(editState(landed, opened, [first], back), "save");
  assert.equal(editState({ ...opened, buyInAmount: 70_000 }, opened, [first], back), "changed");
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
