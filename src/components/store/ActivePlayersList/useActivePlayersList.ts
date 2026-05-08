import { useState } from "react";
import { Game, PaymentMethod, GameEntryStatus } from "@/types";
import { useAppStore } from "@/lib/store/useAppStore";

export const useActivePlayersList = (game: Game, storeId: number) => {
  const {
    isManagerMode,
    addDirectPlayer,
    addReBuy,
    updateGameEntryStatus,
    getStoreById,
    updatePlayerNickname,
  } = useAppStore();

  const [playerSearch, setPlayerSearch] = useState("");
  const [directPlayerName, setDirectPlayerName] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showReBuyModal, setShowReBuyModal] = useState(false);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  const store = getStoreById(storeId);

  const survivingPlayers = game.activePlayers.filter((p) => p.status === GameEntryStatus.ALIVE).length;

  const handleDirectAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (directPlayerName.trim()) {
      setShowPaymentModal(true);
    }
  };

  const handleDirectAddPayment = (method: PaymentMethod) => {
    addDirectPlayer(storeId, game.id, directPlayerName, method);
    setDirectPlayerName("");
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

  const handleToggleStatus = (playerId: string) => {
    updateGameEntryStatus(storeId, game.id, playerId);
  };

  const handleUpdatePlayerNickname = (playerId: string, newNickname: string) => {
    updatePlayerNickname(storeId, playerId, newNickname);
  };

  // Filter by player nickname
  const filteredPlayers = game.activePlayers.filter((p) => {
    const player = store?.players.find((pl) => pl.id === p.playerId);
    return player?.nickname.toLowerCase().includes(playerSearch.toLowerCase());
  });

  return {
    // State
    playerSearch,
    setPlayerSearch,
    directPlayerName,
    setDirectPlayerName,
    showPaymentModal,
    setShowPaymentModal,
    showReBuyModal,
    setShowReBuyModal,
    selectedPlayerId,
    isManagerMode,
    store,
    survivingPlayers,
    filteredPlayers,
    // Handlers
    handleDirectAddSubmit,
    handleDirectAddPayment,
    handleReBuyClick,
    handleReBuyPayment,
    handleToggleStatus,
    handleUpdatePlayerNickname,
  };
};
