import assert from "node:assert/strict";
import { test } from "node:test";
import { closeSummary, settledOpenAttempts } from "./today.ts";

test("마감 확인은 종료되지 않은 게임과 그 대기 예약만 센다", () => {
  assert.deepEqual(
    closeSummary([
      { status: "RECRUITING", waitingCount: 3 },
      { status: "EARLY_CLOSE", waitingCount: 2 },
      { status: "CLOSED", waitingCount: 9 },
    ]),
    { games: 2, reservations: 5 },
  );
  assert.deepEqual(closeSummary([]), { games: 0, reservations: 0 });
});

test("결과를 모르던 게임 열기는 다음 부가 보이거나 영업일이 바뀌면 확인된다", () => {
  const attempt = { date: "2026-12-30", gameId: "2", name: "데일리", round: 1 };
  const today = (date: string, nextRound: number) => ({
    businessDay: { date, gameSessions: [] },
    games: [{ id: "2", name: "데일리", startTime: "21:00", buyInAmount: 30000, nextRound }],
  });

  assert.deepEqual(settledOpenAttempts([attempt], null), []);
  assert.deepEqual(settledOpenAttempts([attempt], today("2026-12-30", 1)), []);
  assert.deepEqual(settledOpenAttempts([attempt], today("2026-12-30", 2)), [
    { gameId: "2", message: "데일리 1부가 열려 있어요" },
  ]);
  assert.deepEqual(settledOpenAttempts([attempt], today("2026-12-31", 1)), [
    { gameId: null, message: "영업일이 바뀌었어요. 목록을 확인해 주세요." },
  ]);
});
