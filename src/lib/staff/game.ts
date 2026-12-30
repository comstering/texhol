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
    game: { name: string; buyInAmount: number; rebuyAmount: number; rebuyLimit: number | null };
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

export type GameSessionData = GameData["gameSession"];

/** 원 단위 금액의 서버 상한 */
export const MAX_PAYMENT = 100_000_000;
/** 한 번에 넣을 수 있는 닉네임 수(서버 상한) */
export const MAX_NICKNAMES = 50;

/** 쉼표·줄바꿈으로 나눠 앞뒤 공백을 지우고, 같은 값은 한 번만 */
export function parseNicknames(input: string): string[] {
  return [...new Set(input.split(/[,\n]/).map((name) => name.trim()).filter(Boolean))];
}

export type RejectedNickname = {
  nickname: string;
  reason: "BLANK" | "TOO_LONG" | "ALREADY_WAITING" | "ALREADY_ENTERED";
};

const REJECT_LABEL: Record<RejectedNickname["reason"], string> = {
  BLANK: "빈 닉네임",
  TOO_LONG: "20자를 넘어요",
  ALREADY_WAITING: "이미 예약 대기",
  ALREADY_ENTERED: "이미 참가 중",
};

/** 일부만 들어갔을 때의 안내 */
export function partialMessage(added: number, rejected: RejectedNickname[]): string {
  const reasons = rejected.map((item) => `${item.nickname}: ${REJECT_LABEL[item.reason]}`);
  return `${added}명 추가. 추가하지 못한 닉네임 - ${reasons.join(", ")}`;
}

/** 결제를 펼치는 대상: 대기 예약의 참가 등록, 참가자의 리바이 */
export type PayTarget = { kind: "checkin" | "rebuy"; id: string };

/** 그 줄에서 지금 결제할 수 있는지 */
export function canPay(target: PayTarget, session: GameSessionData): boolean {
  if (session.status === "CLOSED") return false;
  return target.kind === "checkin"
    ? session.reservations.some((item) => item.id === target.id)
    : session.entries.some((item) => item.id === target.id && item.status === "ALIVE");
}

/** 응답을 받지 못해 결과를 모르는 결제. before는 누를 때의 결제 기록 수다. */
export type PayAttempt = PayTarget & { nickname: string; before: number; message: string };

/** 나중에 읽은 값에 그 결제가 들어 있는지 */
export function isSaved(attempt: PayAttempt, session: GameSessionData): boolean {
  if (attempt.kind === "checkin") {
    return (
      !session.reservations.some((item) => item.id === attempt.id) &&
      session.entries.some((item) => item.nickname === attempt.nickname)
    );
  }
  const entry = session.entries.find((item) => item.id === attempt.id);
  return entry !== undefined && entry.buyIns.length > attempt.before;
}
