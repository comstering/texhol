import assert from "node:assert/strict";
import { test } from "node:test";
import { loginHref, safeNext } from "./auth.ts";

test("로그인 뒤에는 스태프 화면으로만 간다", () => {
  assert.equal(safeNext("/staff/report?date=2026-12-30"), "/staff/report?date=2026-12-30");
  assert.equal(safeNext("/staff/games/3"), "/staff/games/3");
  for (const value of [
    undefined,
    ["/staff"],
    "https://evil.example",
    "//evil.example",
    "/staffx",
    "/staff/../privacy",
    "/staff/%2e%2e/privacy",
  ]) {
    assert.equal(safeNext(value), "/staff", String(value));
  }
});

test("원래 화면을 로그인 주소에 담는다", () => {
  assert.equal(loginHref("/staff"), "/login");
  assert.equal(loginHref("/staff/games/3"), "/login?next=%2Fstaff%2Fgames%2F3");
});
