/** 공개 화면(P-01·P-02)의 값과 규칙. 서버 스키마의 PublicStore·PublicGameSession과 같다. */
import type { GameStatus } from "@/lib/domain";

export type StoreSummary = {
  id: string;
  name: string;
  location: string;
  imageUrl: string | null;
  openGameCount: number;
};

export type TodayGame = {
  id: string;
  name: string;
  round: number;
  startTime: string;
  status: GameStatus;
  waitingCount: number;
  minPlayers: number | null;
};

export type StoreDetail = {
  id: string;
  name: string;
  location: string;
  address: string | null;
  imageUrl: string | null;
  reservationNotice: string | null;
  reservationUrl: string | null;
  todayGames: TodayGame[];
};

/** 검색어는 적은 그대로 두고 비교할 때만 앞뒤 공백을 뺀다. */
export function filterStores<T extends { name: string; location: string }>(
  stores: T[],
  region: string,
  query: string,
): T[] {
  const needle = query.trim().toLocaleLowerCase("ko");
  return stores.filter(
    (store) =>
      (region === "" || store.location === region) &&
      store.name.toLocaleLowerCase("ko").includes(needle),
  );
}

/** 영업일은 06:00에 시작한다. 00:30은 21:00 뒤다. */
function businessMinutes(time: string): number {
  const [hour, minute] = time.split(":").map(Number);
  return (hour < 6 ? hour + 24 : hour) * 60 + minute;
}

/** 영업일 기준 시간순, 종료한 게임은 맨 아래. */
export function sortTodayGames<T extends Pick<TodayGame, "startTime" | "status" | "round">>(
  games: T[],
): T[] {
  return games.toSorted(
    (a, b) =>
      Number(a.status === "CLOSED") - Number(b.status === "CLOSED") ||
      businessMinutes(a.startTime) - businessMinutes(b.startTime) ||
      a.round - b.round,
  );
}

const TITLE_LIMIT = 60;

/** 60자를 넘지 않게 지점명을 자른다. */
export function storeTitle(name: string, location: string): string {
  const build = (shown: string) => `${shown} (${location}) 오늘 게임 | TEXHOL`;
  const full = build(name);
  if (full.length <= TITLE_LIMIT) return full;
  const room = Math.max(1, name.length - (full.length - TITLE_LIMIT) - 1);
  return build(`${name.slice(0, room)}…`);
}

export function storeDescription(name: string, location: string): string {
  return `${location} ${name}의 오늘 게임 시작 시간, 예약 상태, 예약 인원을 확인하세요.`;
}

/** 점장이 적은 주소는 http(s)만 링크·이미지로 쓴다. */
export function httpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

/**
 * 지점 구조화 데이터(AC-165). 주소가 없는 지점은 넣지 않는다(address가 필수 속성).
 * 점장이 적은 값이 들어가므로 "<"를 바꿔 script를 벗어나지 못하게 한다.
 */
export function localBusinessJsonLd(
  store: Pick<StoreDetail, "name" | "address" | "imageUrl">,
  url: string | null,
): string | null {
  const address = store.address?.trim();
  if (!address) return null;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: store.name,
    image: httpUrl(store.imageUrl) ?? undefined,
    address: { "@type": "PostalAddress", streetAddress: address, addressCountry: "KR" },
    url: url ?? undefined,
  }).replace(/</g, "\\u003c");
}
