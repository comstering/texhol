"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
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
  disabled = false,
}: {
  games: SwitcherGame[];
  currentId: string;
  hrefFor: (id: string) => string;
  /** 저장 중에는 전환을 막는다. */
  disabled?: boolean;
}) {
  const navRef = useRef<HTMLElement>(null);

  // 현재 게임이 가로로 가려져 있으면 보이게 한다. 세로 위치는 건드리지 않는다.
  useEffect(() => {
    const nav = navRef.current;
    const current = nav?.querySelector<HTMLElement>("[aria-current]");
    if (!nav || !current) return;
    nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
    // 지난 영업일은 목록이 늦게 채워진다.
  }, [currentId, games.length]);

  return (
    <nav ref={navRef} aria-label="게임 전환" className="relative flex gap-1 overflow-x-auto bg-surface px-3 pt-2 [scrollbar-width:none]">
      {games.map((game) => {
        const current = game.id === currentId;
        const props = {
          "aria-current": current ? ("page" as const) : undefined,
          className: `grid min-h-13 flex-none content-center border-b-[3px] px-3.5 py-1 font-bold leading-tight focus-visible:-outline-offset-3 ${current ? "border-accent" : "border-transparent"} ${disabled ? "opacity-45" : "hover:bg-surface-2"}`,
          children: (
            <>
              {game.name} {game.session}부
              <small className="text-xs font-medium text-ink-2">
                {GAME_STATUS_LABEL[game.status]}
              </small>
            </>
          ),
        };
        // href 없는 a는 눌러도 이동하지 않는다.
        return disabled ? (
          <a key={game.id} aria-disabled="true" {...props} />
        ) : (
          <Link key={game.id} href={hrefFor(game.id)} {...props} />
        );
      })}
    </nav>
  );
}
