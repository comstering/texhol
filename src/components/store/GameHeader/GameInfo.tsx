import React from "react";
import { Game, GameStatus, GameType } from "@/types";
import { ClockIcon, UsersIcon } from "@/components/ui/IconComponents";

interface GameInfoProps {
  game: Game;
  gameTypeInfo: GameType | undefined;
  getScheduleLabel: (gameType: GameType | undefined) => string | null;
}

export const GameInfo: React.FC<GameInfoProps> = ({
  game,
  gameTypeInfo,
  getScheduleLabel,
}) => {
  return (
    <div>
      <div className="flex items-center space-x-3 mb-1">
        <h2 className="text-2xl font-black tracking-tighter uppercase italic">
          {game.type} {game.session}부
        </h2>
        <span
          className={`px-2 py-0.5 rounded-sm text-[9px] font-black uppercase tracking-widest ${
            game.status === GameStatus.RECRUITING
              ? "bg-green-500/20 text-green-500"
              : game.status === GameStatus.CLOSED
              ? "bg-red-500/20 text-red-500"
              : "bg-white/10 text-white/40"
          }`}
        >
          {game.status === GameStatus.RECRUITING ? "예약 중" : "예약 마감"}
        </span>
        {gameTypeInfo && getScheduleLabel(gameTypeInfo) && (
          <span
            className="px-2 py-0.5 rounded-sm text-[9px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20"
            title={gameTypeInfo.description}
          >
            {getScheduleLabel(gameTypeInfo)}
          </span>
        )}
      </div>
      <div className="flex items-center space-x-4 text-[10px] font-mono text-white/40 uppercase tracking-widest">
        <span className="flex items-center">
          <ClockIcon className="h-3 w-3 mr-1.5" /> Start: {game.startTime}
        </span>
        <span className="flex items-center">
          <UsersIcon className="h-3 w-3 mr-1.5" /> Limit: {game.maxPlayers}
        </span>
      </div>
    </div>
  );
};
