import type { BuyInKind, GameStatus, PaymentMethod } from "@/lib/domain";

export type BuyIn = {
  id: string;
  type: BuyInKind;
  paymentMethod: PaymentMethod;
  amount: number;
  createdAt: string;
};
export type Reservation = { id: string; number: number; nickname: string; arrivalTime: string | null };
export type Entry = {
  id: string;
  nickname: string;
  status: "ALIVE" | "SIT_OUT";
  /** 참가를 취소하면 예약이 대기로 돌아간다. */
  fromReservation: boolean;
  buyIns: BuyIn[];
};
export type Tally = { count: number; amount: number };
export type MethodSummary = { buyIn: Tally; rebuy: Tally; total: Tally };
export type PaymentSummary = Record<"cash" | "card" | "points" | "total", MethodSummary>;

const METHOD_FIELDS = "buyIn { count amount } rebuy { count amount } total { count amount }";
/** PaymentSummary를 읽는 GraphQL 선택 */
export const PAYMENT_FIELDS = `
  cash { ${METHOD_FIELDS} }
  card { ${METHOD_FIELDS} }
  points { ${METHOD_FIELDS} }
  total { ${METHOD_FIELDS} }
`;

/** S-03이 읽는 것 */
export type GameData = {
  gameSession: {
    id: string;
    round: number;
    status: GameStatus;
    /** 이 게임의 영업일 "YYYY-MM-DD" */
    businessDate: string;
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
    /** 지금의 영업일 */
    date: string;
    gameSessions: { id: string; game: { name: string }; round: number; status: GameStatus }[];
  };
};

export const GAME_TABS = ["waiting", "entries", "payments"] as const;
export type GameTab = (typeof GAME_TABS)[number];

const lower = (value: string) => value.toLocaleLowerCase("ko-KR");
/** 전각/반각도 같게 본다. 자모만 쓴 글자는 NFKC가 합쳐 버려 원문 비교를 함께 한다. */
const fold = (value: string) => lower(value.normalize("NFKC"));

/**
 * 닉네임 일부로 찾는다(AC-128). 빈 검색어는 전부.
 * keepId는 결제 창을 펼친 줄이다. 걸러지면 고친 금액과 저장 실패 안내가 함께 사라지므로 남긴다.
 */
export function searchByNickname<T extends { nickname: string; id?: string }>(
  items: T[],
  query: string,
  keepId?: string,
): T[] {
  const needle = query.trim();
  if (!needle) return items;
  return items.filter(
    ({ nickname, id }) =>
      (keepId !== undefined && id === keepId) ||
      fold(nickname).includes(fold(needle)) ||
      lower(nickname).includes(lower(needle)),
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

/** 닉네임 가운데 하나라도 대기나 참가에 있는지 */
export function hasAny(session: GameSessionData, nicknames: string[]): boolean {
  // 서버처럼 대소문자와 전각/반각 차이는 같은 닉네임이다.
  const present = new Set([...session.reservations, ...session.entries].map((item) => fold(item.nickname)));
  return nicknames.some((nickname) => present.has(fold(nickname)));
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

/** 결제 요청 키는 대상마다 하나다. 수단이나 금액을 바꿔 눌러도 같아야 두 번 저장되지 않는다. */
export const targetKey = ({ kind, id }: PayTarget) => `${kind}|${id}`;

/** 누른 결제. 결과를 받지 못하면 나중에 읽은 값과 맞춰 본다. before는 누를 때 있던 결제 기록 id다. */
export type PayAttempt = PayTarget & {
  nickname: string;
  before: string[];
  method: PaymentMethod;
  amount: number;
};

/**
 * 누른 뒤에 같은 구분·수단·금액의 기록이 생겼는지. 결과를 모를 때만 쓴다.
 * 다른 기기가 넣은 똑같은 결제와는 구분되지 않아, "저장했다"가 아니라 "기록돼 있다"고 알린다.
 */
export function isRecorded(attempt: PayAttempt, session: GameSessionData): boolean {
  const checkin = attempt.kind === "checkin";
  if (checkin && session.reservations.some((item) => item.id === attempt.id)) return false;
  const entry = session.entries.find((item) =>
    checkin ? item.nickname === attempt.nickname : item.id === attempt.id,
  );
  const type = checkin ? "INITIAL" : "RE_BUY";
  return (
    entry?.buyIns.some(
      (buyIn) =>
        buyIn.type === type &&
        buyIn.paymentMethod === attempt.method &&
        buyIn.amount === attempt.amount &&
        !attempt.before.includes(buyIn.id),
    ) ?? false
  );
}

/** 그사이 대상이 바뀌었다는 서버 오류 */
const STALE = new Set([
  "RESERVATION_NOT_WAITING",
  "ALREADY_JOINED",
  "ENTRY_OUT",
  "GAME_SESSION_CLOSED",
  "NOT_FOUND",
]);

/**
 * 결제 실패의 갈래. conflict는 같은 요청 키로 앞서 보낸 결제가 저장돼 있다는 뜻이고,
 * unknown(연결·시간 초과·서버 내부 오류)만 저장됐을 수 있다.
 */
export function failureKind(code: string) {
  if (code === "REBUY_LIMIT_EXCEEDED") return "limit";
  if (code === "REQUEST_ID_CONFLICT") return "conflict";
  if (STALE.has(code)) return "stale";
  if (code === "INVALID_INPUT" || code === "FORBIDDEN" || code === "OFFLINE") return "rejected";
  return "unknown";
}

const GONE = new Set(["NOT_FOUND", "GAME_SESSION_CLOSED", "RESERVATION_NOT_WAITING", "INVALID_STATUS_CHANGE"]);

/** 수정 화면을 열 때의 값. 그사이 다른 기기가 바꾸면 옛값으로 덮지 않고 닫는다. */
export type Draft =
  | { kind: "record"; id: string; paymentMethod: PaymentMethod; amount: number }
  | { kind: "entry"; id: string; nickname: string }
  | { kind: "reservation"; id: string; nickname: string; arrivalTime: string | null };

export function isStale(draft: Draft, session: GameSessionData): boolean {
  if (draft.kind === "record") {
    const now = findBuyIn(session, draft.id);
    return now?.paymentMethod !== draft.paymentMethod || now.amount !== draft.amount;
  }
  if (draft.kind === "entry") {
    return session.entries.find((item) => item.id === draft.id)?.nickname !== draft.nickname;
  }
  const now = session.reservations.find((item) => item.id === draft.id);
  return now?.nickname !== draft.nickname || (now.arrivalTime ?? null) !== draft.arrivalTime;
}

/** 대기에서 빠진 것만으로는 취소가 아니다. 그사이 참가 등록됐거나 게임이 종료됐을 수 있다. */
export function isCancelled(session: GameSessionData, reservationId: string, nickname: string): boolean {
  return (
    session.status !== "CLOSED" &&
    !session.reservations.some((item) => item.id === reservationId) &&
    !session.entries.some((item) => fold(item.nickname) === fold(nickname))
  );
}

/** 서버처럼 글자(코드 포인트)로 센다. 이모지 하나는 1자다. */
export function nicknameProblem(nickname: string): string {
  if (!nickname) return "닉네임을 적어 주세요.";
  return [...nickname].length > 20 ? "20자를 넘어요." : "";
}

/**
 * 정정 저장이 실패했을 때의 갈래. applied는 다시 읽은 값에 바꾼 내용이 있는지(못 읽었으면 null).
 * gone은 그사이 대상이 사라졌거나 게임이 끝난 것이다.
 * 같은 요청을 앞서 보내 결과를 몰랐다면(afterUnknown), "없다"는 거절은 앞 요청이 저장한 것일 수 있고
 * 다른 거절도 "저장하지 못했어요"라고 단정할 수 없다.
 */
export function correctionOutcome(
  code: string,
  unsure: boolean,
  applied: boolean | null,
  afterUnknown = false,
) {
  // 닉네임, 게임 이름, 아이디. 앞서 보낸 새 항목이 저장돼 있으면 겹친다고 온다.
  if (code.startsWith("DUPLICATE_")) return afterUnknown && applied ? "saved" : "duplicate";
  if (GONE.has(code)) return afterUnknown && applied ? "saved" : "gone";
  if (!unsure) {
    if (!afterUnknown) return "failed";
    return applied ? "saved" : "unknown";
  }
  if (applied === null) return "unknown";
  return applied ? "saved" : "failed";
}

/** 기록 순서대로 "바인", "리바이 1", "리바이 2" */
export function buyInLabels(buyIns: BuyIn[]): string[] {
  let rebuy = 0;
  return buyIns.map((buyIn) => (buyIn.type === "INITIAL" ? "바인" : `리바이 ${(rebuy += 1)}`));
}

export const findBuyIn = (session: GameSessionData, id: string) =>
  session.entries.flatMap((entry) => entry.buyIns).find((buyIn) => buyIn.id === id);
