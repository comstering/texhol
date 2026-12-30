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

/** 응답을 받지 못해 결과를 모르는 "게임 열기" 시도. round는 그때 버튼에 보인 부다. */
export type OpenAttempt = { date: string; gameId: string; name: string; round: number };

/** gameId가 null이면 영업일이 바뀐 것이라 어느 게임 버튼이든 해당한다. */
export type SettledAttempt = { gameId: string | null; message: string };

/**
 * 나중에 읽은 목록으로 결과가 확인된 시도. 같은 부를 다시 열려던 사람이
 * 다음 부를 새로 열지 않게 알려 준다.
 */
export function settledOpenAttempts(
  attempts: OpenAttempt[],
  today: TodayData | null,
): SettledAttempt[] {
  if (!today) return [];
  return attempts.flatMap((attempt) => {
    if (today.businessDay.date !== attempt.date) {
      return { gameId: null, message: "영업일이 바뀌었어요. 목록을 확인해 주세요." };
    }
    const nextRound = today.games.find((game) => game.id === attempt.gameId)?.nextRound ?? 0;
    return nextRound > attempt.round
      ? { gameId: attempt.gameId, message: `${attempt.name} ${attempt.round}부가 열려 있어요` }
      : [];
  });
}

/** 마감할 영업일과 그날에 남은 수 */
export type CloseTarget = { date: string; games: number; reservations: number };

/**
 * 화면을 연 채 06:00이 지나면 목록은 새 영업일이 된다. 보던 날에 남은 게임이 있었다면
 * 그날을 마감할 수 있게 남긴다(AC-172). seen은 마지막으로 본 값, left는 이미 남겨 둔 값이다.
 * 바로 전날만 남긴다. 더 지난 날의 마감은 서버가 스태프에게 거절한다.
 */
export function leftBehind(
  seen: CloseTarget,
  date: string,
  left: CloseTarget | null,
): CloseTarget | null {
  const candidate = seen.date !== date && seen.games > 0 ? seen : left;
  return candidate && candidate.date === previousDay(date) ? candidate : null;
}

/** "YYYY-MM-DD"의 하루 전 */
function previousDay(date: string): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
}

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
