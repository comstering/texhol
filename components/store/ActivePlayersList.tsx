"use client";

import { Game, PaymentMethod } from "@/types";
import { useAppStore } from "@/lib/store/useAppStore";
import { getPaymentIcon } from "@/lib/utils/game-stats";
import { useState } from "react";
import PaymentMethodModal from "@/components/modals/PaymentMethodModal";

interface ActivePlayersListProps {
  game: Game;
  storeId: number;
}

export default function ActivePlayersList({ game, storeId }: ActivePlayersListProps) {
  const { isManagerMode, addDirectPlayer, addReBuy, togglePlayerOut } = useAppStore();
  const [directAddName, setDirectAddName] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showReBuyModal, setShowReBuyModal] = useState(false);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  const handleDirectAddClick = () => {
    if (!directAddName.trim()) return;
    setShowPaymentModal(true);
  };

  const handleDirectAddPayment = (method: PaymentMethod) => {
    addDirectPlayer(storeId, game.id, directAddName.trim(), method);
    setDirectAddName("");
    setShowPaymentModal(false);
  };

  const handleReBuyClick = (playerId: string) => {
    setSelectedPlayerId(playerId);
    setShowReBuyModal(true);
  };

  const handleReBuyPayment = (method: PaymentMethod) => {
    if (selectedPlayerId) {
      addReBuy(storeId, game.id, selectedPlayerId, method);
    }
    setShowReBuyModal(false);
    setSelectedPlayerId(null);
  };

  const getPaymentBadgeClass = (method: PaymentMethod) => {
    switch (method) {
      case PaymentMethod.CASH:
        return "bg-payment-cash";
      case PaymentMethod.CARD:
        return "bg-payment-card";
      case PaymentMethod.POINTS:
        return "bg-payment-points";
    }
  };

  return (
    <>
      <div className="card p-6 h-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
            </svg>
            ACTIVE PLAYERS
          </h3>
          <span className="text-sm text-text-secondary">
            ALIVE: {game.activePlayers.filter((p) => !p.isOut).length}
          </span>
        </div>

        {/* Direct Add */}
        {isManagerMode && (
          <div className="flex gap-2 mb-6">
            <input
              type="text"
              placeholder="Direct Add Player Name"
              value={directAddName}
              onChange={(e) => setDirectAddName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleDirectAddClick()}
              className="flex-1"
            />
            <button onClick={handleDirectAddClick} className="btn-primary">
              ADD
            </button>
          </div>
        )}

        <input type="text" placeholder="Search active players..." className="w-full mb-6" />

        {/* List */}
        <div className="space-y-3">
          {game.activePlayers.length === 0 ? (
            <p className="text-center text-text-tertiary py-8">활성 플레이어 없음</p>
          ) : (
            game.activePlayers.map((player, index) => (
              <div
                key={player.id}
                className={`p-4 rounded-lg transition-all ${
                  player.isOut
                    ? "bg-danger/10 border border-danger/30"
                    : "bg-white/5 hover:bg-white/10"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-text-secondary text-sm font-mono">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-medium flex items-center gap-2">
                        {player.userName}
                        {player.isOut && <span className="text-xs text-danger">SIT OUT</span>}
                      </p>
                      <p className="text-sm text-text-secondary">{player.arrivalTime}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2 py-1 rounded ${getPaymentBadgeClass(
                        player.registrationPayment.method
                      )}`}
                    >
                      {getPaymentIcon(player.registrationPayment.method)}
                    </span>
                    {player.reBuys.length > 0 && (
                      <span className="text-xs bg-white/10 px-2 py-1 rounded">
                        RE-BUYS: {player.reBuys.length}
                      </span>
                    )}
                  </div>
                </div>

                {isManagerMode && (
                  <div className="flex gap-2 mt-3">
                    {!player.isOut && (
                      <button
                        onClick={() => handleReBuyClick(player.id)}
                        className="flex-1 btn-ghost text-sm py-2"
                      >
                        RE-BUY
                      </button>
                    )}
                    <button
                      onClick={() => togglePlayerOut(storeId, game.id, player.id)}
                      className={`flex-1 text-sm py-2 rounded-lg font-medium ${
                        player.isOut
                          ? "bg-success hover:bg-success-dark text-white"
                          : "bg-danger hover:bg-danger-dark text-white"
                      }`}
                    >
                      {player.isOut ? "RE-ENTER" : "SIT OUT"}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {showPaymentModal && (
        <PaymentMethodModal onSelect={handleDirectAddPayment} onClose={() => setShowPaymentModal(false)} />
      )}
      {showReBuyModal && (
        <PaymentMethodModal onSelect={handleReBuyPayment} onClose={() => setShowReBuyModal(false)} />
      )}
    </>
  );
}
