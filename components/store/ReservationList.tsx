"use client";

import { Game, PaymentMethod } from "@/types";
import { useAppStore } from "@/lib/store/useAppStore";
import { useState } from "react";
import PaymentMethodModal from "@/components/modals/PaymentMethodModal";

interface ReservationListProps {
  game: Game;
  storeId: number;
}

export default function ReservationList({ game, storeId }: ReservationListProps) {
  const { isManagerMode, addReservation, registerPlayer } = useAppStore();
  const [newName, setNewName] = useState("");
  const [newTime, setNewTime] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedReservationId, setSelectedReservationId] = useState<string | null>(null);

  const handleAddReservation = () => {
    if (!newName.trim()) return;
    addReservation(storeId, game.id, {
      userName: newName.trim(),
      arrivalTime: newTime || "TBD",
    });
    setNewName("");
    setNewTime("");
  };

  const handleRegisterClick = (reservationId: string) => {
    setSelectedReservationId(reservationId);
    setShowPaymentModal(true);
  };

  const handlePaymentSelect = (method: PaymentMethod) => {
    if (selectedReservationId) {
      registerPlayer(storeId, game.id, selectedReservationId, method);
    }
    setShowPaymentModal(false);
    setSelectedReservationId(null);
  };

  return (
    <>
      <div className="card p-6 h-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            RESERVATION LIST
          </h3>
          <span className="text-sm text-text-secondary">WAITING: {game.reservations.length}</span>
        </div>

        {/* Add Form */}
        <div className="space-y-3 mb-6">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Names (comma/space/newline)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddReservation()}
              className="flex-1"
            />
            <input
              type="text"
              placeholder="Time (HH:MM)"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="w-32"
            />
            <button onClick={handleAddReservation} className="btn-primary">
              ADD
            </button>
          </div>
          <input type="text" placeholder="Search reservations..." className="w-full" />
        </div>

        {/* List */}
        <div className="space-y-3">
          {game.reservations.length === 0 ? (
            <p className="text-center text-text-tertiary py-8">예약 없음</p>
          ) : (
            game.reservations.map((reservation, index) => (
              <div
                key={reservation.id}
                className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-text-secondary text-sm font-mono">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="font-medium">{reservation.userName}</p>
                    <p className="text-sm text-text-secondary">{reservation.arrivalTime}</p>
                  </div>
                </div>
                {isManagerMode && (
                  <button
                    onClick={() => handleRegisterClick(reservation.id)}
                    className="btn-secondary text-sm px-4 py-1.5"
                  >
                    REGISTER
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {showPaymentModal && (
        <PaymentMethodModal
          onSelect={handlePaymentSelect}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedReservationId(null);
          }}
        />
      )}
    </>
  );
}
