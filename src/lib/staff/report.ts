import { PAYMENT_FIELDS, type PaymentSummary } from "./game";
import type { GameStatus } from "@/lib/domain";

/** S-04가 읽는 영업일 하루 */
export type ReportDay = {
  date: string;
  payments: PaymentSummary;
  gameSessions: {
    id: string;
    round: number;
    status: GameStatus;
    game: { name: string };
    payments: PaymentSummary;
  }[];
};

const DAY_FIELDS = `
  date
  payments { ${PAYMENT_FIELDS} }
  gameSessions { id round status game { name } payments { ${PAYMENT_FIELDS} } }
`;

/** 현재 영업일. 06:00이 지나면 다음 조회부터 새 날이다. */
export const CURRENT_REPORT = `query ReportCurrent { day: businessDay { ${DAY_FIELDS} } }`;
/** 점장이 고른 영업일 */
export const DATED_REPORT = `query Report($date: String!) { day: businessReport(date: $date) { ${DAY_FIELDS} } }`;
