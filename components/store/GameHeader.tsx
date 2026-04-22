"use client";

import { Game, GameStatus } from "@/types";
import { useAppStore } from "@/lib/store/useAppStore";
import { calculateGameStats } from "@/lib/utils/game-stats";
import { useState } from "react";
import PaymentStatsModal from "@/components/modals/PaymentStatsModal";

interface GameHeaderProps {
  game: Game;
  storeId: number;
}

export default function GameHeader({ game, storeId }: GameHeaderProps) {
  const { isManagerMode, updateGame } = useAppStore();
  const [showPaymentStats, setShowPaymentStats] = useState(false);
  const stats = calculateGameStats(game);

  const handleCloseGame = () => {
    updateGame(storeId, game.id, { ...game, status: GameStatus.CLOSED });
  };

  const handleEarlyClose = () => {
    updateGame(storeId, game.id, { ...game, status: GameStatus.EARLY_CLOSE });
  };

  return (
    <>
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-3">
              {game.name}
              {game.status === GameStatus.RECRUITING && (
                <span className="badge-recruiting">모집 중</span>
              )}
              {game.status === GameStatus.EARLY_CLOSE && (
                <span className="badge-early-close">조기 마감</span>
              )}
              {game.status === GameStatus.CLOSED && (
                <span className="badge-closed">마감</span>
              )}
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              ⏰ START: {game.startTime} • 👥 LIMIT: {game.limit}
            </p>
          </div>

          {isManagerMode && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowPaymentStats(true)}
                className="btn-ghost text-sm"
              >
                결제현황
              </button>
              {game.status === GameStatus.RECRUITING && (
                <>
                  <button onClick={handleEarlyClose} className="btn-secondary text-sm">
                    매장 시작
                  </button>
                  <button onClick={handleCloseGame} className="btn-danger text-sm">
                    다음 게임 시작 ({game.session + 1}부)
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-white/5 rounded-lg">
            <p className="text-xs text-text-tertiary uppercase tracking-wider mb-1">
              ENTRIES
            </p>
            <p className="text-3xl font-bold">{stats.entries}</p>
          </div>
          <div className="text-center p-4 bg-white/5 rounded-lg">
            <p className="text-xs text-text-tertiary uppercase tracking-wider mb-1">
              ALIVE
            </p>
            <p className="text-3xl font-bold text-success">{stats.alive}</p>
          </div>
          <div className="text-center p-4 bg-white/5 rounded-lg">
            <p className="text-xs text-text-tertiary uppercase tracking-wider mb-1">
              WAITING
            </p>
            <p className="text-3xl font-bold">{stats.waiting}</p>
          </div>
        </div>
      </div>

      {showPaymentStats && (
        <PaymentStatsModal game={game} onClose={() => setShowPaymentStats(false)} />
      )}
    </>
  );
}
