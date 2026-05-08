import { useState } from "react";
import { Store, GameStatus } from "@/types";
import { useAppStore } from "@/lib/store/useAppStore";

export const useCreateGameModal = (store: Store, onClose: () => void) => {
  const [gameType, setGameType] = useState(store.gameTypes[0]?.name || "");
  const [session, setSession] = useState(1);

  const addGame = useAppStore((state) => state.addGame);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!gameType.trim()) {
      alert("게임 종류를 선택해주세요.");
      return;
    }

    // Check for duplicate game (same type and session)
    const isDuplicate = store.activeGames.some(
      (game) => game.type === gameType && game.session === session
    );

    if (isDuplicate) {
      alert(`"${gameType} ${session}부" 게임이 이미 존재합니다.`);
      return;
    }

    // Get current time in HH:MM format
    const now = new Date();
    const startTime = `${now.getHours().toString().padStart(2, "0")}:${now
      .getMinutes()
      .toString()
      .padStart(2, "0")}`;

    addGame(store.id, {
      type: gameType,
      session,
      maxPlayers: 10, // Default max players
      startTime,
      status: GameStatus.RECRUITING,
      currentPlayers: 0,
      reservations: [],
      activePlayers: [],
    });

    onClose();
  };

  return {
    gameType,
    setGameType,
    session,
    setSession,
    handleSubmit,
  };
};
