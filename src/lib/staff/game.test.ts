import assert from "node:assert/strict";
import { test } from "node:test";
import { searchByNickname } from "./game.ts";

test("닉네임 일부로 찾고 대소문자·전각을 가리지 않는다", () => {
  const items = [{ nickname: "AllIn요정" }, { nickname: "민트초코" }];
  assert.deepEqual(searchByNickname(items, " allin "), [items[0]]);
  assert.deepEqual(searchByNickname(items, "Ａｌｌ"), [items[0]]);
  assert.deepEqual(searchByNickname(items, "초코"), [items[1]]);
  assert.deepEqual(searchByNickname(items, "  "), items);
  assert.deepEqual(searchByNickname(items, "없음"), []);
});
