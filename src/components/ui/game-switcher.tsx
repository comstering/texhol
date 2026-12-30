import Link from "next/link";
import { GAME_STATUS_LABEL, type GameStatus } from "@/lib/domain";

export type SwitcherGame = {
  id: string;
  name: string;
  session: number;
  status: GameStatus;
};

/** 오늘 게임 가로 탭. 넘치면 가로로 스크롤한다. */
export function GameSwitcher({
  games,
  currentId,
  hrefFor,
}: {
  games: SwitcherGame[];
  currentId: string;
  hrefFor: (id: string) => string;
}) {
  return (
    <nav aria-label="게임 전환" className="flex gap-1 overflow-x-auto bg-surface px-3 pt-2 [scrollbar-width:none]">
      {games.map((game) => {
        const current = game.id === currentId;
        return (
          <Link
            key={game.id}
            href={hrefFor(game.id)}
            aria-current={current ? "page" : undefined}
            className={`grid min-h-13 flex-none content-center border-b-[3px] px-3.5 py-1 font-bold leading-tight ${current ? "border-accent" : "border-transparent hover:bg-surface-2"}`}
          >
            {game.name} {game.session}부
            <small className="text-xs font-medium text-ink-2">
              {GAME_STATUS_LABEL[game.status]}
            </small>
          </Link>
        );
      })}
    </nav>
  );
}
