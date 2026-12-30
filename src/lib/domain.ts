/** 화면에서 쓰는 도메인 값. 서버 enum과 같은 문자열을 쓴다. */

export const PAYMENT_METHODS = ["CASH", "CARD", "POINTS"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  CASH: "현금",
  CARD: "카드",
  POINTS: "포인트",
};

export type BuyInKind = "INITIAL" | "RE_BUY";

export type GameStatus = "RECRUITING" | "EARLY_CLOSE" | "CLOSED";

export const GAME_STATUS_LABEL: Record<GameStatus, string> = {
  RECRUITING: "예약 접수 중",
  EARLY_CLOSE: "예약 마감",
  CLOSED: "종료",
};

export type Role = "OWNER" | "STAFF";
