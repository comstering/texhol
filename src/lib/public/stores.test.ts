import assert from "node:assert/strict";
import { test } from "node:test";
import {
  filterStores,
  httpUrl,
  localBusinessJsonLd,
  sortTodayGames,
  storeTitle,
} from "./stores.ts";

const stores = [
  { name: "예시 관악점", location: "서울" },
  { name: "Sample Club", location: "부산" },
];

test("지역과 지점명으로 거른다", () => {
  assert.deepEqual(filterStores(stores, "서울", ""), [stores[0]]);
  assert.deepEqual(filterStores(stores, "", "  관악 "), [stores[0]]);
  assert.deepEqual(filterStores(stores, "", "club"), [stores[1]]);
  assert.deepEqual(filterStores(stores, "서울", "club"), []);
});

test("자정 이후 게임은 저녁 게임 뒤, 종료는 맨 아래", () => {
  const game = (startTime: string, status: "RECRUITING" | "CLOSED" = "RECRUITING") => ({
    startTime,
    status,
    round: 1,
  });
  const sorted = sortTodayGames([
    game("00:30"),
    game("19:00", "CLOSED"),
    game("21:00"),
    game("06:00"),
  ]);
  assert.deepEqual(
    sorted.map((item) => item.startTime),
    ["06:00", "21:00", "00:30", "19:00"],
  );
});

test("제목은 60자를 넘지 않는다", () => {
  assert.equal(storeTitle("예시점", "서울"), "예시점 (서울) 오늘 게임 | TEXHOL");
  const long = storeTitle("가".repeat(80), "서울");
  assert.equal(long.length, 60);
  assert.match(long, /… \(서울\) 오늘 게임 \| TEXHOL$/);
});

test("http(s)가 아닌 주소는 쓰지 않는다", () => {
  assert.equal(httpUrl("https://example.com/a"), "https://example.com/a");
  assert.equal(httpUrl("javascript:alert(1)"), null);
  assert.equal(httpUrl("data:image/png;base64,AA"), null);
  assert.equal(httpUrl("/relative"), null);
  assert.equal(httpUrl(""), null);
  assert.equal(httpUrl(null), null);
});

test("주소 없는 지점은 구조화 데이터를 넣지 않는다", () => {
  const store = { name: "예시점", imageUrl: null };
  assert.equal(localBusinessJsonLd({ ...store, address: null }, null), null);
  assert.equal(localBusinessJsonLd({ ...store, address: "  " }, null), null);
});

test("구조화 데이터는 script를 벗어나지 못한다", () => {
  const json = localBusinessJsonLd(
    { name: "</script><b>", address: "예시로 1", imageUrl: "javascript:alert(1)" },
    null,
  )!;
  assert.doesNotMatch(json, /</);
  const data = JSON.parse(json);
  assert.equal(data.name, "</script><b>");
  assert.equal(data.address.streetAddress, "예시로 1");
  assert.equal("image" in data, false);
});
