"use client";

import React from "react";
import { Game } from "@/types";
import { UsersIcon, PokerChipIcon } from "@/components/ui/IconComponents";
import PaymentMethodModal from "@/components/modals/PaymentMethodModal";
import { useReservationList } from "./useReservationList";
import { ReservationForm } from "./ReservationForm";
import { ReservationItem } from "./ReservationItem";

interface ReservationListProps {
  game: Game;
  storeId: number;
}

export const ReservationList: React.FC<ReservationListProps> = ({ game, storeId }) => {
  const {
    newUserName,
    setNewUserName,
    arrivalTime,
    setArrivalTime,
    resSearch,
    setResSearch,
    showPaymentModal,
    setShowPaymentModal,
    isManagerMode,
    store,
    filteredReservations,
    waitingCount,
    handleAddReservation,
    handleRegisterClick,
    handlePaymentSelect,
    handleCancelReservation,
    handleUpdateReservationTime,
    handleUpdatePlayerNickname,
  } = useReservationList(game, storeId);

  return (
    <>
      <div className="glass-card flex flex-col">
        <div className="p-6 border-b border-white/10 flex flex-col gap-5 bg-white/[0.02]">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-brand-silver/10 rounded-sm">
                <UsersIcon className="h-4 w-4 text-brand-silver" />
              </div>
              <h3 className="text-sm font-black tracking-[0.2em] uppercase italic">Reservation List</h3>
            </div>
            <span className="px-2 py-1 bg-white/5 rounded-sm text-[10px] font-mono text-white/40 uppercase">
              Waiting: {waitingCount}
            </span>
          </div>

          {/* Add Reservation Form */}
          <ReservationForm
            gameStatus={game.status}
            newUserName={newUserName}
            setNewUserName={setNewUserName}
            arrivalTime={arrivalTime}
            setArrivalTime={setArrivalTime}
            onSubmit={handleAddReservation}
          />

          <div className="relative">
            <input
              type="text"
              value={resSearch}
              onChange={(e) => setResSearch(e.target.value)}
              placeholder="Search reservations..."
              className="w-full bg-white/5 border border-white/10 rounded-sm px-3 py-2.5 text-[10px] focus:outline-none focus:border-white/20 transition-colors placeholder:text-white/10"
            />
          </div>
        </div>

        <div className="max-h-[600px] overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {filteredReservations.length === 0 ? (
            <div className="flex flex-col items-center justify-center opacity-10 py-20">
              <PokerChipIcon className="h-16 w-16 mb-4" />
              <p className="uppercase tracking-[0.4em] text-xs font-mono">No Results</p>
            </div>
          ) : (
            filteredReservations.map((res, index) => {
              const player = store?.players.find((p) => p.id === res.playerId);

              if (!player) return null;

              return (
                <ReservationItem
                  key={res.id}
                  reservation={res}
                  player={player}
                  index={index}
                  isManagerMode={isManagerMode}
                  onRegisterClick={() => handleRegisterClick(res)}
                  onCancelClick={() => handleCancelReservation(res.id)}
                  onUpdateNickname={(newNickname) => handleUpdatePlayerNickname(player.id, newNickname)}
                  onUpdateTime={(newTime) => handleUpdateReservationTime(res.id, newTime)}
                />
              );
            })
          )}
        </div>
      </div>

      {showPaymentModal && (
        <PaymentMethodModal
          title="Select Payment Method"
          onSelect={handlePaymentSelect}
          onClose={() => {
            setShowPaymentModal(false);
          }}
        />
      )}
    </>
  );
};
