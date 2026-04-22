// Enums
export enum GameStatus {
  RECRUITING = "RECRUITING",
  EARLY_CLOSE = "EARLY_CLOSE",
  CLOSED = "CLOSED",
}

export enum PaymentMethod {
  CASH = "CASH",
  CARD = "CARD",
  POINTS = "POINTS",
}

// Interfaces
export interface PaymentRecord {
  id: string;
  method: PaymentMethod;
  amount: number;
  timestamp: number;
}

export interface Reservation {
  id: string;
  userName: string;
  arrivalTime: string;
  timestamp: number;
}

export interface ActivePlayer {
  id: string;
  userName: string;
  arrivalTime: string;
  registrationPayment: PaymentRecord;
  reBuys: PaymentRecord[];
  isOut: boolean;
}

export interface Game {
  id: string;
  name: string;
  type: string;
  session: number;
  status: GameStatus;
  startTime: string;
  limit: number;
  reservations: Reservation[];
  activePlayers: ActivePlayer[];
}

export interface Store {
  id: number;
  name: string;
  location: string;
  address: string;
  imageUrl: string;
  tags: string[];
  activeGames: Game[];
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
