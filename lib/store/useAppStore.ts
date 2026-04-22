import { create } from "zustand";
import { Store, Game, Reservation, ActivePlayer, PaymentMethod, PaymentRecord } from "@/types";
import { MOCK_STORES } from "@/config/mock-data";

interface AppState {
  // Data
  stores: Store[];
  isManagerMode: boolean;

  // Actions
  toggleManagerMode: () => void;
  getStoreById: (id: number) => Store | undefined;
  updateGame: (storeId: number, gameId: string, updatedGame: Game) => void;
  addReservation: (storeId: number, gameId: string, reservation: Omit<Reservation, "id" | "timestamp">) => void;
  registerPlayer: (storeId: number, gameId: string, reservationId: string, payment: PaymentMethod) => void;
  addDirectPlayer: (storeId: number, gameId: string, userName: string, payment: PaymentMethod) => void;
  addReBuy: (storeId: number, gameId: string, playerId: string, payment: PaymentMethod) => void;
  togglePlayerOut: (storeId: number, gameId: string, playerId: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  stores: MOCK_STORES,
  isManagerMode: false,

  toggleManagerMode: () => set((state) => ({ isManagerMode: !state.isManagerMode })),

  getStoreById: (id) => get().stores.find((s) => s.id === id),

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
      const newReservation: Reservation = {
        ...reservation,
        id: `r${Date.now()}`,
        timestamp: Date.now(),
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

  registerPlayer: (storeId, gameId, reservationId, payment) =>
    set((state) => {
      const store = state.stores.find((s) => s.id === storeId);
      const game = store?.activeGames.find((g) => g.id === gameId);
      const reservation = game?.reservations.find((r) => r.id === reservationId);

      if (!reservation) return state;

      const newPlayer: ActivePlayer = {
        id: `p${Date.now()}`,
        userName: reservation.userName,
        arrivalTime: reservation.arrivalTime,
        registrationPayment: {
          id: `pay${Date.now()}`,
          method: payment,
          amount: 50000,
          timestamp: Date.now(),
        },
        reBuys: [],
        isOut: false,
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
                        reservations: g.reservations.filter((r) => r.id !== reservationId),
                        activePlayers: [...g.activePlayers, newPlayer],
                      }
                    : g
                ),
              }
            : s
        ),
      };
    }),

  addDirectPlayer: (storeId, gameId, userName, payment) =>
    set((state) => {
      const newPlayer: ActivePlayer = {
        id: `p${Date.now()}`,
        userName,
        arrivalTime: new Date().toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        registrationPayment: {
          id: `pay${Date.now()}`,
          method: payment,
          amount: 50000,
          timestamp: Date.now(),
        },
        reBuys: [],
        isOut: false,
      };

      return {
        stores: state.stores.map((s) =>
          s.id === storeId
            ? {
                ...s,
                activeGames: s.activeGames.map((g) =>
                  g.id === gameId
                    ? { ...g, activePlayers: [...g.activePlayers, newPlayer] }
                    : g
                ),
              }
            : s
        ),
      };
    }),

  addReBuy: (storeId, gameId, playerId, payment) =>
    set((state) => {
      const reBuy: PaymentRecord = {
        id: `rebuy${Date.now()}`,
        method: payment,
        amount: 50000,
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
                            ? { ...p, reBuys: [...p.reBuys, reBuy] }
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

  togglePlayerOut: (storeId, gameId, playerId) =>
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
                        p.id === playerId ? { ...p, isOut: !p.isOut } : p
                      ),
                    }
                  : g
              ),
            }
          : s
      ),
    })),
}));
