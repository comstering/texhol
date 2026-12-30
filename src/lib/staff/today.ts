import type { GameStatus } from "@/lib/domain";

export type TodaySession = {
  id: string;
  game: { name: string };
  round: number;
  startTime: string;
  status: GameStatus;
  waitingCount: number;
  entryCount: number;
  activeCount: number;
};

export type OpenableGame = {
  id: string;
  name: string;
  startTime: string;
  buyInAmount: number;
  nextRound: number;
};

/** S-02가 읽는 것 */
export type TodayData = {
  businessDay: { date: string; gameSessions: TodaySession[] };
  games: OpenableGame[];
};

/** 영업 마감 확인에 보일 수: 종료가 아닌 게임과 그 대기 예약 */
export function closeSummary(
  sessions: Pick<TodaySession, "status" | "waitingCount">[],
): { games: number; reservations: number } {
  const open = sessions.filter((session) => session.status !== "CLOSED");
  return {
    games: open.length,
    reservations: open.reduce((sum, session) => sum + session.waitingCount, 0),
  };
}
