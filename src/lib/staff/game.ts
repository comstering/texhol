import type { BuyInKind, GameStatus, PaymentMethod } from "@/lib/domain";

export type BuyIn = { id: string; type: BuyInKind; paymentMethod: PaymentMethod; amount: number };
export type Reservation = { id: string; number: number; nickname: string; arrivalTime: string | null };
export type Entry = { id: string; nickname: string; status: "ALIVE" | "SIT_OUT"; buyIns: BuyIn[] };
export type Tally = { count: number; amount: number };
export type MethodSummary = { buyIn: Tally; rebuy: Tally; total: Tally };
export type PaymentSummary = Record<"cash" | "card" | "points" | "total", MethodSummary>;

/** S-03이 읽는 것 */
export type GameData = {
  gameSession: {
    id: string;
    round: number;
    status: GameStatus;
    game: { name: string };
    waitingCount: number;
    entryCount: number;
    activeCount: number;
    totalEntries: number;
    reservations: Reservation[];
    entries: Entry[];
    payments: PaymentSummary;
  };
  /** 게임 전환 탭 */
  businessDay: {
    gameSessions: { id: string; game: { name: string }; round: number; status: GameStatus }[];
  };
};

export const GAME_TABS = ["waiting", "entries", "payments"] as const;
export type GameTab = (typeof GAME_TABS)[number];

const lower = (value: string) => value.toLocaleLowerCase("ko-KR");
/** 전각/반각도 같게 본다. 자모만 쓴 글자는 NFKC가 합쳐 버려 원문 비교를 함께 한다. */
const fold = (value: string) => lower(value.normalize("NFKC"));

/** 닉네임 일부로 찾는다(AC-128). 빈 검색어는 전부. */
export function searchByNickname<T extends { nickname: string }>(items: T[], query: string): T[] {
  const needle = query.trim();
  if (!needle) return items;
  return items.filter(
    ({ nickname }) =>
      fold(nickname).includes(fold(needle)) || lower(nickname).includes(lower(needle)),
  );
}
