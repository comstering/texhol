import type { Metadata } from "next";
import { CardsThree } from "@phosphor-icons/react/ssr";
import { LogoutButton } from "@/components/auth/logout-button";
import { CloseDay } from "@/components/staff/close-day";
import { GameList } from "@/components/staff/game-list";
import { OpenGame } from "@/components/staff/open-game";
import { EmptyState } from "@/components/ui/feedback";
import { TopBar } from "@/components/ui/top-bar";
import { staffQuery } from "@/lib/api/server";
import type { Role } from "@/lib/domain";
import { formatBusinessDate } from "@/lib/format";
import { closeSummary, type OpenableGame, type TodaySession } from "@/lib/staff/today";

export const metadata: Metadata = {
  title: "오늘 운영 | TEXHOL",
  robots: { index: false, follow: false },
};

const TODAY = `
  query Today {
    me { role store { name } }
    businessDay {
      date
      gameSessions { id game { name } round startTime status waitingCount entryCount activeCount }
    }
    games { id name startTime buyInAmount nextRound }
  }
`;

/** S-02 오늘 운영 */
export default async function StaffPage() {
  const { me, businessDay, games } = await staffQuery<{
    me: { role: Role; store: { name: string } };
    businessDay: { date: string; gameSessions: TodaySession[] };
    games: OpenableGame[];
  }>("/staff", TODAY);
  const sessions = businessDay.gameSessions;
  const remaining = closeSummary(sessions);

  return (
    <>
      <TopBar title={me.store.name} action={<LogoutButton />} />
      <main className="mx-auto w-full max-w-310 px-4 py-5 pb-[max(32px,env(safe-area-inset-bottom))]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="today-heading" tabIndex={-1} className="text-xl font-bold focus:outline-none">{formatBusinessDate(businessDay.date)} 영업</h2>
            <p className="mt-1 text-sm text-ink-2">새벽 6시 전까지 같은 영업일이에요.</p>
          </div>
          {/* 목록이 바뀌어도 열린 시트가 사라지지 않게 늘 여기에 둔다. */}
          <OpenGame date={businessDay.date} role={me.role} games={games} />
        </div>
        {sessions.length > 0 ? (
          <GameList sessions={sessions} />
        ) : (
          <EmptyState icon={<CardsThree aria-hidden />} title="오늘 연 게임이 없어요" />
        )}
        <CloseDay date={businessDay.date} {...remaining} focusId="today-heading" />
      </main>
    </>
  );
}
