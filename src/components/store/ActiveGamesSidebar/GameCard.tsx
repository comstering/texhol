import React from "react";
import { Game, GameStatus, GameType } from "@/types";

interface GameCardProps {
  game: Game;
  gameTypeInfo: GameType | undefined;
  scheduleText: string | null;
  isSelected: boolean;
  onSelect: () => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  scheduleText,
  isSelected,
  onSelect,
}) => {
  return (
    <div
      onClick={onSelect}
      className={`p-4 rounded-sm border cursor-pointer transition-all duration-300 relative overflow-hidden group ${
        isSelected
          ? "bg-white text-brand-black border-white shadow-xl shadow-white/5"
          : "bg-white/5 border-white/5 text-white/60 hover:bg-white/10 hover:border-white/20"
      }`}
    >
      <div className="flex justify-between items-start relative z-10">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <p className="text-[11px] font-black uppercase tracking-widest">
              {game.type} {game.session}부
            </p>
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                game.status === GameStatus.RECRUITING ? "bg-green-500" : "bg-red-500"
              }`}
            ></span>
          </div>
          <p className="text-[9px] font-mono opacity-60 uppercase tracking-tighter">
            {game.activePlayers.length} Active • {game.reservations.length} Wait
          </p>
          <p
            className={`text-[7px] font-black uppercase tracking-widest mt-1 ${
              game.status === GameStatus.RECRUITING ? "text-green-500/60" : "text-red-500/60"
            }`}
          >
            {game.status === GameStatus.RECRUITING ? "Recruiting" : "Closed"}
          </p>
        </div>
      </div>
      <div
        className={`mt-3 h-1 w-full rounded-full overflow-hidden ${
          isSelected ? "bg-brand-black/10" : "bg-white/5"
        }`}
      >
        <div
          className={`h-full transition-all duration-500 ${
            isSelected ? "bg-brand-black" : "bg-white/30"
          }`}
          style={{
            width: `${Math.min(100, (game.activePlayers.length / game.maxPlayers) * 100)}%`,
          }}
        ></div>
      </div>
    </div>
  );
};
