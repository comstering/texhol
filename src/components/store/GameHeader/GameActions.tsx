import React from "react";
import { Game, GameStatus } from "@/types";

interface GameActionsProps {
  game: Game;
  onShowPaymentStats: () => void;
  onUpdateStatus: (status: GameStatus) => void;
  onCreateNextSession: () => void;
  onDeleteGame: () => void;
}

export const GameActions: React.FC<GameActionsProps> = ({
  game,
  onShowPaymentStats,
  onUpdateStatus,
  onCreateNextSession,
  onDeleteGame,
}) => {
  return (
    <div className="flex flex-wrap gap-2 w-full md:w-auto">
      <button
        onClick={onShowPaymentStats}
        className="flex-grow md:flex-none px-6 py-3 bg-white/5 text-white/60 border border-white/10 font-black text-[10px] uppercase tracking-widest rounded-sm hover:bg-white/10 hover:text-white transition-all shadow-lg cursor-pointer"
      >
        결제현황
      </button>
      {game.status === GameStatus.RECRUITING ? (
        <button
          onClick={() => onUpdateStatus(GameStatus.CLOSED)}
          className="flex-grow md:flex-none px-6 py-3 bg-red-600 text-white font-black text-[10px] uppercase tracking-widest rounded-sm hover:bg-red-500 transition-all shadow-lg shadow-red-900/20 cursor-pointer"
        >
          예약 끝
        </button>
      ) : (
        <>
          <button
            onClick={() => onUpdateStatus(GameStatus.RECRUITING)}
            className="flex-grow md:flex-none px-6 py-3 bg-white text-brand-black hover:bg-brand-silver font-black text-[10px] uppercase tracking-widest rounded-sm transition-all cursor-pointer"
          >
            예약 시작
          </button>
          <button
            onClick={onCreateNextSession}
            className="flex-grow md:flex-none px-6 py-3 bg-green-600 text-white font-black text-[10px] uppercase tracking-widest rounded-sm hover:bg-green-500 transition-all shadow-lg shadow-green-900/20 cursor-pointer"
          >
            다음게임예약({game.session + 1}부)
          </button>
        </>
      )}
      <button
        onClick={onDeleteGame}
        className="flex-grow md:flex-none px-4 py-3 bg-white/5 text-red-500 border border-red-500/30 font-black text-[10px] uppercase tracking-widest rounded-sm hover:bg-red-500/10 hover:border-red-500/50 transition-all cursor-pointer"
      >
        삭제
      </button>
    </div>
  );
};
