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

/** 대소문자·전각/반각을 같게 본다. */
const fold = (value: string) => value.normalize("NFKC").toLocaleLowerCase("ko-KR");

/** 닉네임 일부로 찾는다(AC-128). 빈 검색어는 전부. */
export function searchByNickname<T extends { nickname: string }>(items: T[], query: string): T[] {
  const needle = fold(query.trim());
  return needle ? items.filter((item) => fold(item.nickname).includes(needle)) : items;
}
