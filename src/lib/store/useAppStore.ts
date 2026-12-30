import { create } from "zustand";
import { Store, Game, Reservation, ActivePlayer, PaymentMethod, ReBuyRecord, GameType, Player, ReservationStatus, GameEntryStatus, GameStatus } from "@/types";
import { MOCK_STORES } from "@/config/mock-data";

interface AppState {
  // Data
  stores: Store[];
  isManagerMode: boolean;

  // Actions
  toggleManagerMode: () => void;
  getStoreById: (id: number) => Store | undefined;
  getPlayerById: (storeId: number, playerId: string) => Player | undefined;
  addStore: (store: Omit<Store, "id">) => void;
  addOrGetPlayer: (storeId: number, nickname: string) => Player;
  updatePlayerNickname: (storeId: number, playerId: string, newNickname: string) => void;
  updateGame: (storeId: number, gameId: string, updatedGame: Game) => void;
  addReservation: (storeId: number, gameId: string, reservation: Omit<Reservation, "id" | "timestamp" | "status">) => void;
  cancelReservation: (storeId: number, gameId: string, reservationId: string) => void;
  updateReservationTime: (storeId: number, gameId: string, reservationId: string, newTime: string) => void;
  registerPlayer: (storeId: number, gameId: string, reservationId: string, payment: PaymentMethod) => void;
  addDirectPlayer: (storeId: number, gameId: string, nickname: string, payment: PaymentMethod) => void;
  addReBuy: (storeId: number, gameId: string, playerId: string, payment: PaymentMethod) => void;
  updateGameEntryStatus: (storeId: number, gameId: string, playerId: string) => void;
  addGameType: (storeId: number, gameType: GameType) => void;
  updateGameType: (storeId: number, oldName: string, gameType: GameType) => void;
  removeGameType: (storeId: number, gameTypeName: string) => void;
  addGame: (storeId: number, game: Omit<Game, "id" | "createdAt">) => void;
  deleteGame: (storeId: number, gameId: string) => void;
  dailyClose: (storeId: number) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  stores: MOCK_STORES,
  isManagerMode: false,

  toggleManagerMode: () => set((state) => ({ isManagerMode: !state.isManagerMode })),

  getStoreById: (id) => get().stores.find((s) => s.id === id),

  getPlayerById: (storeId, playerId) => {
    const store = get().stores.find((s) => s.id === storeId);
    return store?.players.find((p) => p.id === playerId);
  },

  addStore: (store) =>
    set((state) => {
      const maxId = Math.max(...state.stores.map((s) => s.id), 0);
      const newStore: Store = {
        ...store,
        id: maxId + 1,
      };

      return {
        stores: [...state.stores, newStore],
      };
    }),

  addOrGetPlayer: (storeId, nickname) => {
    const state = get();
    const store = state.stores.find((s) => s.id === storeId);

    if (!store) throw new Error("Store not found");

    // Check if player with this nickname already exists
    const existingPlayer = store.players.find((p) => p.nickname === nickname);
    if (existingPlayer) return existingPlayer;

    // Create new player
    const newPlayer: Player = {
      id: `p${Date.now()}`,
      nickname,
      createdAt: Date.now(),
    };

    set((state) => ({
      stores: state.stores.map((s) =>
        s.id === storeId
          ? { ...s, players: [...s.players, newPlayer] }
          : s
      ),
    }));

    return newPlayer;
  },

  updatePlayerNickname: (storeId, playerId, newNickname) =>
    set((state) => ({
      stores: state.stores.map((s) =>
        s.id === storeId
          ? {
              ...s,
              players: s.players.map((p) =>
                p.id === playerId ? { ...p, nickname: newNickname } : p
              ),
            }
          : s
      ),
    })),

  updateGame: (storeId, gameId, updatedGame) =>
    set((state) => ({
      stores: state.stores.map((store) =>
        store.id === storeId
          ? {
              ...store,
              activeGames: store.activeGames.map((game) =>
                game.id === gameId ? updatedGame : game
              ),
            }
          : store
      ),
    })),

  addReservation: (storeId, gameId, reservation) =>
    set((state) => {
      const store = state.stores.find((s) => s.id === storeId);
      const game = store?.activeGames.find((g) => g.id === gameId);

      // Check if player already has a reservation in this game
      const existingReservation = game?.reservations.find(
        (r) => r.playerId === reservation.playerId && r.status !== ReservationStatus.CANCELLED
      );
      if (existingReservation) {
        alert("이 플레이어는 이미 예약되어 있습니다.");
        return state;
      }

      // Check if player is already in active players
      const existingActivePlayer = game?.activePlayers.find(
        (p) => p.playerId === reservation.playerId
      );
      if (existingActivePlayer) {
        alert("이 플레이어는 이미 게임에 참가 중입니다.");
        return state;
      }

      const newReservation: Reservation = {
        ...reservation,
        id: `r${Date.now()}`,
        timestamp: Date.now(),
        status: ReservationStatus.WAITING,
      };

      return {
        stores: state.stores.map((store) =>
          store.id === storeId
            ? {
                ...store,
                activeGames: store.activeGames.map((game) =>
                  game.id === gameId
                    ? { ...game, reservations: [...game.reservations, newReservation] }
                    : game
                ),
              }
            : store
        ),
      };
    }),

  cancelReservation: (storeId, gameId, reservationId) =>
    set((state) => ({
      stores: state.stores.map((store) =>
        store.id === storeId
          ? {
              ...store,
              activeGames: store.activeGames.map((game) =>
                game.id === gameId
                  ? {
                      ...game,
                      reservations: game.reservations.map((r) =>
                        r.id === reservationId
                          ? { ...r, status: ReservationStatus.CANCELLED }
                          : r
                      ),
                    }
                  : game
              ),
            }
          : store
      ),
    })),

  updateReservationTime: (storeId, gameId, reservationId, newTime) =>
    set((state) => ({
      stores: state.stores.map((store) =>
        store.id === storeId
          ? {
              ...store,
              activeGames: store.activeGames.map((game) =>
                game.id === gameId
                  ? {
                      ...game,
                      reservations: game.reservations.map((r) =>
                        r.id === reservationId
                          ? { ...r, arrivalTime: newTime }
                          : r
                      ),
                    }
                  : game
              ),
            }
          : store
      ),
    })),

  registerPlayer: (storeId, gameId, reservationId, payment) =>
    set((state) => {
      const store = state.stores.find((s) => s.id === storeId);
      const game = store?.activeGames.find((g) => g.id === gameId);
      const reservation = game?.reservations.find((r) => r.id === reservationId);

      if (!reservation || !store) return state;

      // Check if reservation is already registered
      if (reservation.status !== ReservationStatus.WAITING) {
        alert("이 예약은 이미 처리되었습니다.");
        return state;
      }

      const player = store.players.find((p) => p.id === reservation.playerId);
      if (!player) return state;

      // Check if player is already in active players
      const existingActivePlayer = game?.activePlayers.find(
        (p) => p.playerId === player.id
      );
      if (existingActivePlayer) {
        alert("이 플레이어는 이미 게임에 참가 중입니다.");
        return state;
      }

      const newPlayer: ActivePlayer = {
        id: `e${Date.now()}`,
        playerId: player.id,
        arrivalTime: reservation.arrivalTime,
        registrationMethod: payment,
        reBuyCount: 0,
        reBuyHistory: [],
        status: GameEntryStatus.ALIVE,
      };

      return {
        stores: state.stores.map((s) =>
          s.id === storeId
            ? {
                ...s,
                activeGames: s.activeGames.map((g) =>
                  g.id === gameId
                    ? {
                        ...g,
                        currentPlayers: g.currentPlayers + 1,
                        reservations: g.reservations.map((r) =>
                          r.id === reservationId
                            ? { ...r, status: ReservationStatus.REGISTERED }
                            : r
                        ),
                        activePlayers: [...g.activePlayers, newPlayer],
                      }
                    : g
                ),
              }
            : s
        ),
      };
    }),

  addDirectPlayer: (storeId, gameId, nickname, payment) =>
    set((state) => {
      // Get or create player
      const player = get().addOrGetPlayer(storeId, nickname);

      const store = state.stores.find((s) => s.id === storeId);
      const game = store?.activeGames.find((g) => g.id === gameId);

      // Check if player already exists in active players
      const existingActivePlayer = game?.activePlayers.find(
        (p) => p.playerId === player.id
      );
      if (existingActivePlayer) {
        alert("이 플레이어는 이미 게임에 참가 중입니다.");
        return state;
      }

      // Check if player has an active reservation
      const existingReservation = game?.reservations.find(
        (r) => r.playerId === player.id && r.status === ReservationStatus.WAITING
      );
      if (existingReservation) {
        alert("이 플레이어는 이미 예약되어 있습니다. 예약 목록에서 Register를 선택해주세요.");
        return state;
      }

      const newPlayer: ActivePlayer = {
        id: `e${Date.now()}`,
        playerId: player.id,
        arrivalTime: new Date().toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        registrationMethod: payment,
        reBuyCount: 0,
        reBuyHistory: [],
        status: GameEntryStatus.ALIVE,
      };

      return {
        stores: state.stores.map((s) =>
          s.id === storeId
            ? {
                ...s,
                activeGames: s.activeGames.map((g) =>
                  g.id === gameId
                    ? {
                        ...g,
                        currentPlayers: g.currentPlayers + 1,
                        activePlayers: [...g.activePlayers, newPlayer],
                      }
                    : g
                ),
              }
            : s
        ),
      };
    }),

  addReBuy: (storeId, gameId, playerId, payment) =>
    set((state) => {
      const reBuy: ReBuyRecord = {
        method: payment,
        timestamp: Date.now(),
      };

      return {
        stores: state.stores.map((s) =>
          s.id === storeId
            ? {
                ...s,
                activeGames: s.activeGames.map((g) =>
                  g.id === gameId
                    ? {
                        ...g,
                        activePlayers: g.activePlayers.map((p) =>
                          p.id === playerId
                            ? {
                                ...p,
                                reBuyCount: p.reBuyCount + 1,
                                reBuyHistory: [...(p.reBuyHistory || []), reBuy],
                              }
                            : p
                        ),
                      }
                    : g
                ),
              }
            : s
        ),
      };
    }),

  updateGameEntryStatus: (storeId, gameId, playerId) =>
    set((state) => ({
      stores: state.stores.map((s) =>
        s.id === storeId
          ? {
              ...s,
              activeGames: s.activeGames.map((g) =>
                g.id === gameId
                  ? {
                      ...g,
                      activePlayers: g.activePlayers.map((p) =>
                        p.id === playerId
                          ? {
                              ...p,
                              status:
                                p.status === GameEntryStatus.ALIVE
                                  ? GameEntryStatus.SIT_OUT
                                  : GameEntryStatus.ALIVE,
                            }
                          : p
                      ),
                    }
                  : g
              ),
            }
          : s
      ),
    })),

  addGameType: (storeId, gameType) =>
    set((state) => ({
      stores: state.stores.map((s) =>
        s.id === storeId && !s.gameTypes.some((gt) => gt.name === gameType.name)
          ? { ...s, gameTypes: [...s.gameTypes, gameType] }
          : s
      ),
    })),

  updateGameType: (storeId, oldName, gameType) =>
    set((state) => ({
      stores: state.stores.map((s) =>
        s.id === storeId
          ? {
              ...s,
              gameTypes: s.gameTypes.map((gt) =>
                gt.name === oldName ? gameType : gt
              ),
            }
          : s
      ),
    })),

  removeGameType: (storeId, gameTypeName) =>
    set((state) => ({
      stores: state.stores.map((s) =>
        s.id === storeId
          ? { ...s, gameTypes: s.gameTypes.filter((gt) => gt.name !== gameTypeName) }
          : s
      ),
    })),

  addGame: (storeId, game) =>
    set((state) => {
      const newGame: Game = {
        ...game,
        id: `g${Date.now()}`,
        createdAt: Date.now(),
      };

      return {
        stores: state.stores.map((s) =>
          s.id === storeId
            ? { ...s, activeGames: [...s.activeGames, newGame] }
            : s
        ),
      };
    }),

  deleteGame: (storeId, gameId) =>
    set((state) => ({
      stores: state.stores.map((s) =>
        s.id === storeId
          ? { ...s, activeGames: s.activeGames.filter((g) => g.id !== gameId) }
          : s
      ),
    })),

  dailyClose: (storeId) =>
    set((state) => {
      const store = state.stores.find((s) => s.id === storeId);
      if (!store) return state;

      const now = new Date();
      const currentDayOfWeek = now.getDay(); // 0 (Sunday) to 6 (Saturday)
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      const newGames: Game[] = [];

      // Process each game type according to its schedule
      store.gameTypes.forEach((gameType) => {
        let shouldCreateGame = false;

        switch (gameType.scheduleType) {
          case "DAILY":
            // Daily games: always create
            shouldCreateGame = true;
            break;

          case "WEEKLY":
            // Weekly games: create if today is on or before the target day of week
            // Or if today is the target day
            if (gameType.dayOfWeek !== undefined) {
              // If target day is today or later this week, create the game
              shouldCreateGame = currentDayOfWeek <= gameType.dayOfWeek;
            }
            break;

          case "MONTHLY":
            // Monthly games: create at the start of the month (can be extended later)
            shouldCreateGame = now.getDate() === 1;
            break;

          case "CUSTOM":
            // Custom schedule: skip for now
            break;
        }

        if (shouldCreateGame) {
          const newGame: Game = {
            id: `g${Date.now()}_${gameType.name}`,
            type: gameType.name,
            session: 1,
            status: GameStatus.RECRUITING,
            currentPlayers: 0,
            maxPlayers: 10,
            startTime: currentTime,
            createdAt: Date.now(),
            reservations: [],
            activePlayers: [],
          };
          newGames.push(newGame);
        }
      });

      return {
        stores: state.stores.map((s) =>
          s.id === storeId
            ? { ...s, activeGames: newGames }
            : s
        ),
      };
    }),
}));
