import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, isUnknownResult } from "./graphql.ts";

test("연결·시간 초과·내부 오류만 저장 결과를 모르는 실패다", () => {
  for (const code of ["NETWORK", "NO_DATA", "INTERNAL_ERROR"]) {
    assert.equal(isUnknownResult(new ApiError(code)), true, code);
  }
  for (const code of ["OFFLINE", "FORBIDDEN", "INVALID_INPUT", "ALREADY_JOINED"]) {
    assert.equal(isUnknownResult(new ApiError(code)), false, code);
  }
  assert.equal(isUnknownResult(new TypeError("x")), true);
});
