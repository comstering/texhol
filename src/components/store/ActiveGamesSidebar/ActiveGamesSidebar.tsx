"use client";

import React from "react";
import { Game, GameType } from "@/types";
import { useActiveGamesSidebar } from "./useActiveGamesSidebar";
import { GameCard } from "./GameCard";

interface ActiveGamesSidebarProps {
  games: Game[];
  selectedGameId: string | null;
  onGameSelect: (gameId: string) => void;
  actionButton?: React.ReactNode;
  gameTypes?: GameType[];
}

export const ActiveGamesSidebar: React.FC<ActiveGamesSidebarProps> = ({
  games,
  selectedGameId,
  onGameSelect,
  actionButton,
  gameTypes = [],
}) => {
  const { getScheduleText } = useActiveGamesSidebar();

  return (
    <div className="w-full lg:w-52 flex-shrink-0 space-y-4">
      <div className="flex justify-between items-center px-1">
        <h3 className="text-[10px] font-black tracking-[0.2em] uppercase text-white/30 font-mono">
          Active Games
        </h3>
      </div>

      {actionButton && <div>{actionButton}</div>}

      <div className="space-y-2 max-h-[calc(100vh-250px)] overflow-y-auto pr-1 custom-scrollbar">
        {games.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-white/5 rounded-sm opacity-20">
            <p className="text-[9px] uppercase tracking-widest font-mono">Empty</p>
          </div>
        ) : (
          games.map((game) => {
            const gameTypeInfo = gameTypes.find((gt) => gt.name === game.type);
            const scheduleText = getScheduleText(gameTypeInfo);

            return (
              <GameCard
                key={game.id}
                game={game}
                gameTypeInfo={gameTypeInfo}
                scheduleText={scheduleText}
                isSelected={selectedGameId === game.id}
                onSelect={() => onGameSelect(game.id)}
              />
            );
          })
        )}
      </div>
    </div>
  );
};

export default ActiveGamesSidebar;
