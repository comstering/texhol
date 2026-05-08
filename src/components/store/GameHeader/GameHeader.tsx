"use client";

import React from "react";
import { Game } from "@/types";
import PaymentStatsModal from "@/components/modals/PaymentStatsModal";
import { useGameHeader } from "./useGameHeader";
import { GameInfo } from "./GameInfo";
import { GameStats } from "./GameStats";
import { GameActions } from "./GameActions";

interface GameHeaderProps {
  game: Game;
  storeId: number;
}

export const GameHeader: React.FC<GameHeaderProps> = ({ game, storeId }) => {
  const {
    isManagerMode,
    showPaymentStatus,
    setShowPaymentStatus,
    gameTypeInfo,
    stats,
    getScheduleLabel,
    handleUpdateGameStatus,
    handleDeleteGame,
    handleCreateNextSession,
  } = useGameHeader(game, storeId);

  return (
    <>
      <div className="glass-card p-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center space-x-8">
          <GameInfo
            game={game}
            gameTypeInfo={gameTypeInfo}
            getScheduleLabel={getScheduleLabel}
          />

          <div className="h-12 w-[1px] bg-white/10 hidden md:block"></div>

          <GameStats stats={stats} />
        </div>

        {isManagerMode && (
          <GameActions
            game={game}
            onShowPaymentStats={() => setShowPaymentStatus(true)}
            onUpdateStatus={handleUpdateGameStatus}
            onCreateNextSession={handleCreateNextSession}
            onDeleteGame={handleDeleteGame}
          />
        )}
      </div>

      {showPaymentStatus && (
        <PaymentStatsModal game={game} onClose={() => setShowPaymentStatus(false)} />
      )}
    </>
  );
};

export default GameHeader;
