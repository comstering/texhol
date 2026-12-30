import assert from "node:assert/strict";
import { test } from "node:test";
import {
  caretAfterDigits,
  formatWon,
  MAX_AMOUNT_DIGITS,
  parseAmount,
  formatTime,
  formatBusinessDate, formatMonthDay,
  parseDateParam,
} from "./format.ts";

test("빈 칸은 0이 아니라 null이다", () => {
  assert.equal(parseAmount(""), null);
  assert.equal(parseAmount("원"), null);
});

test("직접 적은 0은 0이다", () => {
  assert.equal(parseAmount("0"), 0);
});

test("음수 기호와 구분자는 버린다", () => {
  assert.equal(parseAmount("-50,000"), 50000);
  assert.equal(parseAmount("50,000원"), 50000);
});

test("자릿수를 넘는 입력은 받지 않는다", () => {
  assert.equal(parseAmount("1,500,000,000"), undefined);
  assert.equal(parseAmount("9".repeat(20)), undefined);
  assert.equal(parseAmount("9".repeat(MAX_AMOUNT_DIGITS)), 999_999_999);
});

test("원 단위 표시", () => {
  assert.equal(formatWon(1234567), "1,234,567원");
});

test("커서는 같은 숫자 뒤에 남는다", () => {
  assert.equal(caretAfterDigits("50,000", 0), 0);
  assert.equal(caretAfterDigits("50,000", 2), 2);
  assert.equal(caretAfterDigits("50,000", 3), 4);
  assert.equal(caretAfterDigits("50,000", 9), 6);
});

test("영업일은 요일까지 보인다", () => {
  assert.equal(formatBusinessDate("2026-12-31"), "12월 31일 (목)");
});

test("문장 안의 영업일은 월·일만 쓴다", () => {
  assert.equal(formatMonthDay("2026-12-30"), "12월 30일");
});

test("기록 시각은 서울 시각으로 보인다", () => {
  assert.equal(formatTime("2026-12-30T20:12:00Z"), "05:12");
  assert.equal(formatTime("2026-12-31T00:05:00+09:00"), "00:05");
  assert.equal(formatTime(""), "");
});

test("날짜 주소 값은 있는 날짜만 받는다", () => {
  assert.equal(parseDateParam("2026-12-31"), "2026-12-31");
  // 날짜 칸에 연도를 치는 중간값
  assert.equal(parseDateParam("0002-12-31"), null);
  assert.equal(parseDateParam("2026-02-30"), null);
  assert.equal(parseDateParam("2026-13-01"), null);
  assert.equal(parseDateParam("2026-1-1"), null);
  assert.equal(parseDateParam(""), null);
  assert.equal(parseDateParam(undefined), null);
});
