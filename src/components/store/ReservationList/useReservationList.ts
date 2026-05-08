import { useState } from "react";
import { Game, Reservation, PaymentMethod, ReservationStatus } from "@/types";
import { useAppStore } from "@/lib/store/useAppStore";

export const useReservationList = (game: Game, storeId: number) => {
  const {
    isManagerMode,
    addReservation,
    cancelReservation,
    updateReservationTime,
    registerPlayer,
    getStoreById,
    addOrGetPlayer,
    updatePlayerNickname,
  } = useAppStore();

  const [newUserName, setNewUserName] = useState("");
  const [arrivalTime, setArrivalTime] = useState("");
  const [resSearch, setResSearch] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

  const store = getStoreById(storeId);

  const handleAddReservation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim()) return;

    // Handle multiple names separated by comma, space, or newline
    const names = newUserName.split(/[,\s\n]+/).filter((n) => n.trim());

    names.forEach((name) => {
      // Get or create player
      const player = addOrGetPlayer(storeId, name.trim());

      addReservation(storeId, game.id, {
        playerId: player.id,
        arrivalTime: arrivalTime || "현장",
      });
    });

    setNewUserName("");
    setArrivalTime("");
  };

  const handleRegisterClick = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setShowPaymentModal(true);
  };

  const handlePaymentSelect = (method: PaymentMethod) => {
    if (selectedReservation) {
      registerPlayer(storeId, game.id, selectedReservation.id, method);
    }
    setShowPaymentModal(false);
    setSelectedReservation(null);
  };

  const handleCancelReservation = (reservationId: string) => {
    cancelReservation(storeId, game.id, reservationId);
  };

  const handleUpdateReservationTime = (reservationId: string, newTime: string) => {
    updateReservationTime(storeId, game.id, reservationId, newTime);
  };

  const handleUpdatePlayerNickname = (playerId: string, newNickname: string) => {
    updatePlayerNickname(storeId, playerId, newNickname);
  };

  // Filter by player nickname
  const filteredReservations = game.reservations.filter((r) => {
    const player = store?.players.find((p) => p.id === r.playerId);
    return player?.nickname.toLowerCase().includes(resSearch.toLowerCase());
  });

  const waitingCount = game.reservations.filter((r) => r.status === ReservationStatus.WAITING).length;

  return {
    // State
    newUserName,
    setNewUserName,
    arrivalTime,
    setArrivalTime,
    resSearch,
    setResSearch,
    showPaymentModal,
    setShowPaymentModal,
    selectedReservation,
    isManagerMode,
    store,
    filteredReservations,
    waitingCount,
    // Handlers
    handleAddReservation,
    handleRegisterClick,
    handlePaymentSelect,
    handleCancelReservation,
    handleUpdateReservationTime,
    handleUpdatePlayerNickname,
  };
};
