// Enums
export enum GameStatus {
  RECRUITING = "RECRUITING",
  EARLY_CLOSE = "EARLY_CLOSE",
  CLOSED = "CLOSED",
}

export enum ReservationStatus {
  WAITING = "WAITING",
  REGISTERED = "REGISTERED",
  CANCELLED = "CANCELLED",
}

export enum GameEntryStatus {
  ALIVE = "ALIVE",
  SIT_OUT = "SIT_OUT",
}

export type PaymentMethod = "CASH" | "CARD" | "POINTS";

export type UserRole = "GUEST" | "MANAGER" | "ADMIN";

export type ScheduleType = "DAILY" | "WEEKLY" | "MONTHLY" | "CUSTOM";

// Game Type with schedule metadata
export interface GameType {
  name: string;
  scheduleType: ScheduleType;
  dayOfWeek?: number; // 0-6 (Sunday to Saturday), only for WEEKLY
  description?: string;
}

// Player Entity
export interface Player {
  id: string;
  nickname: string;
  createdAt: number;
}

// Interfaces
export interface ReBuyRecord {
  timestamp: number;
  method: PaymentMethod;
}

export interface Reservation {
  id: string;
  playerId: string; // Reference to Player
  arrivalTime: string;
  timestamp: number;
  status: ReservationStatus;
}

export interface ActivePlayer {
  id: string;
  playerId: string; // Reference to Player
  arrivalTime: string;
  reBuyCount: number;
  status: GameEntryStatus; // ALIVE or SIT_OUT (instead of isOut)
  registrationMethod?: PaymentMethod;
  reBuyHistory?: ReBuyRecord[];
}

export interface Game {
  id: string;
  type: string;
  session: number;
  status: GameStatus;
  currentPlayers: number;
  maxPlayers: number;
  startTime: string;
  createdAt: number; // Unix timestamp
  reservations: Reservation[];
  activePlayers: ActivePlayer[];
}

export interface Store {
  id: number;
  name: string;
  location: string;
  imageUrl: string;
  gameTypes: GameType[];
  players: Player[]; // Player pool for this store
  activeGames: Game[];
  address?: string;
  tags?: string[];
}

// Computed Stats
export interface GameStats {
  entries: number;
  alive: number;
  waiting: number;
}

export interface PaymentStats {
  cash: number;
  card: number;
  points: number;
  total: number;
}
