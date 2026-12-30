"use client";

import React from "react";
import { Game } from "@/types";
import { UsersIcon, PokerChipIcon } from "@/components/ui/IconComponents";
import PaymentMethodModal from "@/components/modals/PaymentMethodModal";
import { useActivePlayersList } from "./useActivePlayersList";
import { PlayerCard } from "./PlayerCard";

interface ActivePlayersListProps {
  game: Game;
  storeId: number;
}

export const ActivePlayersList: React.FC<ActivePlayersListProps> = ({ game, storeId }) => {
  const {
    playerSearch,
    setPlayerSearch,
    directPlayerName,
    setDirectPlayerName,
    showPaymentModal,
    setShowPaymentModal,
    showReBuyModal,
    setShowReBuyModal,
    isManagerMode,
    store,
    survivingPlayers,
    filteredPlayers,
    handleDirectAddSubmit,
    handleDirectAddPayment,
    handleReBuyClick,
    handleReBuyPayment,
    handleToggleStatus,
    handleUpdatePlayerNickname,
  } = useActivePlayersList(game, storeId);

  return (
    <>
      <div className="glass-card flex flex-col">
        <div className="p-6 border-b border-white/10 flex flex-col gap-5 bg-white/[0.02]">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-500/10 rounded-sm">
                <PokerChipIcon className="h-4 w-4 text-green-500" />
              </div>
              <h3 className="text-sm font-black tracking-[0.2em] uppercase italic">Active Players</h3>
            </div>
            <div className="flex space-x-4 text-[10px] font-mono uppercase">
              <span className="text-white/30">
                Alive: <span className="text-green-500 font-black">{survivingPlayers}</span>
              </span>
            </div>
          </div>

          {/* Direct Add Form */}
          {isManagerMode && (
            <form onSubmit={handleDirectAddSubmit} className="flex gap-2">
              <input
                type="text"
                value={directPlayerName}
                onChange={(e) => setDirectPlayerName(e.target.value)}
                placeholder="Direct Add Player Name"
                className="flex-grow h-[42px] bg-white/10 border border-white/20 rounded-sm px-3 py-2.5 text-[11px] focus:outline-none focus:border-white/40 transition-colors placeholder:text-white/20"
              />
              <button
                type="submit"
                className="px-6 h-[42px] bg-green-600 text-white text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-green-500 transition-all shadow-lg shadow-green-900/20 cursor-pointer"
              >
                Add
              </button>
            </form>
          )}

          <div className="relative">
            <input
              type="text"
              value={playerSearch}
              onChange={(e) => setPlayerSearch(e.target.value)}
              placeholder="Search active players..."
              className="w-full bg-white/5 border border-white/10 rounded-sm px-3 py-2.5 text-[10px] focus:outline-none focus:border-white/20 transition-colors placeholder:text-white/10"
            />
          </div>
        </div>

        <div className="max-h-[600px] overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {filteredPlayers.length === 0 ? (
            <div className="flex flex-col items-center justify-center opacity-10 py-20">
              <UsersIcon className="h-16 w-16 mb-4" />
              <p className="uppercase tracking-[0.4em] text-xs font-mono">No Results</p>
            </div>
          ) : (
            filteredPlayers.map((activePlayer, index) => {
              const player = store?.players.find((p) => p.id === activePlayer.playerId);

              if (!player) return null;

              return (
                <PlayerCard
                  key={activePlayer.id}
                  activePlayer={activePlayer}
                  player={player}
                  index={index}
                  isManagerMode={isManagerMode}
                  onReBuyClick={() => handleReBuyClick(activePlayer.id)}
                  onToggleStatus={() => handleToggleStatus(activePlayer.id)}
                  onUpdateNickname={(newNickname) => handleUpdatePlayerNickname(player.id, newNickname)}
                />
              );
            })
          )}
        </div>
      </div>

      {showPaymentModal && (
        <PaymentMethodModal
          title="Select Payment Method"
          onSelect={handleDirectAddPayment}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
      {showReBuyModal && (
        <PaymentMethodModal
          title="Re-buy Payment"
          onSelect={handleReBuyPayment}
          onClose={() => setShowReBuyModal(false)}
        />
      )}
    </>
  );
};
