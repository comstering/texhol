import { useState } from "react";
import { Game, GameStatus, GameType } from "@/types";
import { useAppStore } from "@/lib/store/useAppStore";
import { calculateGameStats } from "@/lib/utils/game-stats";

const WEEKDAY_NAMES = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

export const useGameHeader = (game: Game, storeId: number) => {
  const { isManagerMode, updateGame, deleteGame, addGame, getStoreById } = useAppStore();
  const [showPaymentStatus, setShowPaymentStatus] = useState(false);

  const store = getStoreById(storeId);
  const gameTypeInfo = store?.gameTypes.find((gt) => gt.name === game.type);
  const stats = calculateGameStats(game);

  const getScheduleLabel = (gameType: GameType | undefined) => {
    if (!gameType) return null;

    switch (gameType.scheduleType) {
      case "DAILY":
        return "매일";
      case "WEEKLY":
        return `매주 ${WEEKDAY_NAMES[gameType.dayOfWeek ?? 0]}`;
      case "MONTHLY":
        return "매월";
      case "CUSTOM":
        return gameType.description || "커스텀";
      default:
        return null;
    }
  };

  const handleUpdateGameStatus = (status: GameStatus) => {
    updateGame(storeId, game.id, { ...game, status });
  };

  const handleDeleteGame = () => {
    if (
      confirm(
        `"${game.type} ${game.session}부" 게임을 삭제하시겠습니까?\n\n예약 ${game.reservations.length}건, 활성 플레이어 ${game.activePlayers.length}명의 데이터가 모두 삭제됩니다.`
      )
    ) {
      deleteGame(storeId, game.id);
    }
  };

  const handleCreateNextSession = () => {
    const store = getStoreById(storeId);
    if (!store) return;

    const nextSession = game.session + 1;

    // Check for duplicate game
    const isDuplicate = store.activeGames.some(
      (g) => g.type === game.type && g.session === nextSession
    );

    if (isDuplicate) {
      alert(`"${game.type} ${nextSession}부" 게임이 이미 존재합니다.`);
      return;
    }

    const now = new Date();
    const startTime = `${now.getHours().toString().padStart(2, "0")}:${now
      .getMinutes()
      .toString()
      .padStart(2, "0")}`;

    addGame(storeId, {
      type: game.type,
      session: nextSession,
      maxPlayers: game.maxPlayers,
      startTime,
      status: GameStatus.RECRUITING,
      currentPlayers: 0,
      reservations: [],
      activePlayers: [],
    });
  };

  return {
    isManagerMode,
    showPaymentStatus,
    setShowPaymentStatus,
    gameTypeInfo,
    stats,
    getScheduleLabel,
    handleUpdateGameStatus,
    handleDeleteGame,
    handleCreateNextSession,
  };
};
