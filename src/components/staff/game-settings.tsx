"use client";

import { useState } from "react";
import { ArrowClockwise, CaretRight, Plus, SlidersHorizontal } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { formatWon } from "@/lib/format";
import { scheduleLabel, type GameType } from "@/lib/staff/settings";
import { useStaffData } from "@/lib/staff/use-staff-data";
import { GameSheet } from "./game-sheet";
import { OfflineNotice } from "./offline-notice";

const GAME_TYPES = `
  query GameTypes {
    games(includeInactive: true) {
      id name scheduleType dayOfWeek startTime buyInAmount rebuyAmount rebuyLimit minPlayers description active
    }
  }
`;

/** S-05 본문 */
export function GameSettings() {
  const { data, failure, loadedAt, reload, retry } = useStaffData<{ games: GameType[] }>({
    query: GAME_TYPES,
  });
  // 열 때마다 key를 바꿔 새 입력으로 시작한다. 닫을 때는 두어야 초점이 연 버튼으로 돌아간다.
  const [sheet, setSheet] = useState<{ key: number; game: GameType | null; open: boolean } | null>(null);
  const openSheet = (game: GameType | null) =>
    setSheet((current) => ({ key: (current?.key ?? 0) + 1, game, open: true }));

  return (
    <main className="mx-auto w-full max-w-310 px-4 py-5 pb-[calc(104px+env(safe-area-inset-bottom))] tab:pb-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">게임 종류</h2>
        <Button variant="primary" disabled={!data} onClick={() => openSheet(null)}>
          <Plus weight="bold" aria-hidden />
          게임 종류 추가
        </Button>
      </div>
      <OfflineNotice since={data && failure ? loadedAt : null} className="not-empty:mb-3" />
      {!data ? (
        failure ? (
          <ErrorState
            action={
              <Button onClick={retry}>
                <ArrowClockwise weight="bold" aria-hidden />
                다시 시도
              </Button>
            }
          />
        ) : (
          <Skeleton />
        )
      ) : data.games.length === 0 ? (
        <EmptyState
          icon={<SlidersHorizontal aria-hidden />}
          title="게임 종류가 없어요"
          description="‘게임 종류 추가’로 첫 게임을 만드세요."
        />
      ) : (
        <ul className="grid gap-2">
          {data.games.map((game) => (
            <li key={game.id}>
              <GameRow game={game} onOpen={() => openSheet(game)} />
            </li>
          ))}
        </ul>
      )}
      {sheet && data ? (
        <GameSheet
          key={sheet.key}
          open={sheet.open}
          game={sheet.game}
          games={data.games}
          reload={reload}
          onClose={() => setSheet((current) => current && { ...current, open: false })}
        />
      ) : null}
    </main>
  );
}

function GameRow({ game, onOpen }: { game: GameType; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex min-h-16 w-full items-center gap-3 rounded-surface bg-surface px-4 py-3 text-left hover:bg-surface-2 ${game.active ? "" : "text-ink-2"}`}
    >
      <span className="min-w-0 flex-1">
        <span className="block font-bold wrap-anywhere">{game.name}</span>
        <span className="block text-sm text-ink-2">
          {scheduleLabel(game)}
          {game.active ? "" : ", 사용 중지"}
        </span>
      </span>
      <span className="flex-none text-right font-bold tabular-nums">
        <span className="block">바인 {formatWon(game.buyInAmount)}</span>
        {/* 휴대폰은 금액과 한도를 두 줄로, 700px부터 한 줄 */}
        <span className="block text-sm font-medium text-ink-2">
          <span className="block tab:inline">리바이 {formatWon(game.rebuyAmount)}</span>
          <span className="hidden tab:inline">, </span>
          <span className="block tab:inline">
            {game.rebuyLimit === null ? "무제한" : `${game.rebuyLimit}회까지`}
          </span>
        </span>
      </span>
      <CaretRight weight="bold" aria-hidden className="size-4 flex-none text-ink-2" />
    </button>
  );
}
