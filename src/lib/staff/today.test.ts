import assert from "node:assert/strict";
import { test } from "node:test";
import { closeSummary } from "./today.ts";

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
