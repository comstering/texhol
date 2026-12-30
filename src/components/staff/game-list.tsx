import Link from "next/link";
import { StatusPill } from "@/components/ui/status-pill";
import type { TodaySession } from "@/lib/staff/today";

export function GameList({ sessions }: { sessions: TodaySession[] }) {
  return (
    <ul className="grid gap-2">
      {sessions.map((session) => (
        <li key={session.id}>
          <Link
            href={`/staff/games/${session.id}`}
            // 종료 게임은 면 대신 테두리
            className={`grid gap-2 rounded-surface px-4 py-3 hover:bg-surface-2 tab:flex tab:items-center tab:gap-4 ${session.status === "CLOSED" ? "border border-line text-ink-2" : "bg-surface"}`}
          >
            <div className="flex min-w-0 items-center gap-3 tab:flex-1">
              <span className="flex-none text-lg font-extrabold tabular-nums">{session.startTime}</span>
              <h3 className="flex min-w-0 flex-1 gap-1 font-bold">
                <span className="min-w-0 truncate">{session.game.name}</span>
                <span className="flex-none">{session.round}부</span>
              </h3>
              <StatusPill status={session.status} />
            </div>
            <dl className="flex gap-4 text-sm">
              {[
                ["대기", session.waitingCount],
                ["인원", session.entryCount],
                ["참가 중", session.activeCount],
              ].map(([label, value]) => (
                <div key={label} className="flex items-baseline gap-1">
                  <dt className="text-ink-2">{label}</dt>
                  <dd className="text-base font-bold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </Link>
        </li>
      ))}
    </ul>
  );
}
