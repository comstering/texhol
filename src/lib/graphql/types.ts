// GraphQL Enums
export enum GameSessionStatus {
  RECRUITING = 'RECRUITING',
  EARLY_CLOSE = 'EARLY_CLOSE',
  CLOSED = 'CLOSED',
}

export enum ReservationStatus {
  WAITING = 'WAITING',
  REGISTERED = 'REGISTERED',
  CANCELLED = 'CANCELLED',
}

export enum GameEntryStatus {
  ALIVE = 'ALIVE',
  SIT_OUT = 'SIT_OUT',
}

export enum PaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
  POINTS = 'POINTS',
}

export enum BuyInType {
  INITIAL = 'INITIAL',
  RE_BUY = 'RE_BUY',
}

export enum ScheduleType {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  CUSTOM = 'CUSTOM',
}

export type Nullable<T> = T | null;

// GraphQL Types
export interface Store {
  id: string;
  name: string;
  location: string;
  address?: string | null;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface Player {
  id: string;
  nickname: string;
  createdAt: string;
  updatedAt: string;
}

export interface GameType {
  id: string;
  name: string;
  scheduleType: ScheduleType;
  dayOfWeek?: number | null;
  description?: string | null;
  store: Store;
  createdAt: string;
  updatedAt: string;
}

export interface GameSession {
  id: string;
  session: number;
  status: GameSessionStatus;
  store: Store;
  gameType: GameType;
  createdAt: string;
  updatedAt: string;
}

export interface Reservation {
  id: string;
  time: string;
  status: ReservationStatus;
  player: Player;
  gameSession: GameSession;
  createdAt: string;
  updatedAt: string;
}

export interface BuyInRecord {
  type: BuyInType;
  paymentMethod: PaymentMethod;
  createdAt: string;
}

export interface GameEntry {
  id: string;
  status: GameEntryStatus;
  reBuyCount: number;
  player: Player;
  gameSession: GameSession;
  buyInRecords: BuyInRecord[];
  createdAt: string;
  updatedAt: string;
}

// Input Types
export interface CreateStoreInput {
  name: string;
  location: string;
  address?: string | null;
  imageUrl: string;
}

export interface CreatePlayerInput {
  nickname: string;
}

export interface FindOrCreatePlayerInput {
  nickname: string;
}

export interface CreateGameTypeInput {
  storeId: string;
  name: string;
  scheduleType: ScheduleType;
  dayOfWeek?: number | null;
  description?: string | null;
}

export interface CreateGameSessionInput {
  storeId: string;
  gameTypeId: string;
  session: number;
}

export interface UpdateGameSessionStatusInput {
  gameSessionId: string;
  status: GameSessionStatus;
}

export interface CreateReservationInput {
  gameSessionId: string;
  playerId: string;
  reservationTime: string;
}

export interface RegisterReservationInput {
  reservationId: string;
  paymentMethod: PaymentMethod;
}

export interface CancelReservationInput {
  reservationId: string;
}

export interface ChangeReservationPlayerInput {
  reservationId: string;
  playerId: string;
}

export interface CreateGameEntryInput {
  gameSessionId: string;
  playerId: string;
  paymentMethod: PaymentMethod;
}

export interface AddReBuyInput {
  gameEntryId: string;
  paymentMethod: PaymentMethod;
}

export interface ToggleSitOutInput {
  gameEntryId: string;
}

export interface ChangeGameEntryPlayerInput {
  gameEntryId: string;
  playerId: string;
}

// Payload Types
export interface CreateStorePayload {
  store: Store;
}

export interface CreatePlayerPayload {
  player: Player;
}

export interface FindOrCreatePlayerPayload {
  player: Player;
}

export interface CreateGameTypePayload {
  gameType: GameType;
}

export interface CreateGameSessionPayload {
  gameSession: GameSession;
}

export interface UpdateGameSessionStatusPayload {
  gameSession: GameSession;
}

export interface CreateReservationPayload {
  reservation: Reservation;
}

export interface RegisterReservationPayload {
  reservation: Reservation;
}

export interface CancelReservationPayload {
  reservation: Reservation;
}

export interface ChangeReservationPlayerPayload {
  reservation: Reservation;
}

export interface CreateGameEntryPayload {
  gameEntry: GameEntry;
}

export interface AddReBuyPayload {
  gameEntry: GameEntry;
}

export interface ToggleSitOutPayload {
  gameEntry: GameEntry;
}

export interface ChangeGameEntryPlayerPayload {
  gameEntry: GameEntry;
}

// Query Response Types
export interface StoreQuery {
  store: Nullable<Store>;
}

export interface StoresQuery {
  stores: Store[];
}

export interface GameTypeQuery {
  gameType: Nullable<GameType>;
}

export interface GameTypesByStoreQuery {
  gameTypesByStore: GameType[];
}

export interface GameSessionQuery {
  gameSession: Nullable<GameSession>;
}

export interface GameSessionsByStoreQuery {
  gameSessionsByStore: GameSession[];
}

export interface ReservationByGameSessionQuery {
  reservationsByGameSession: Reservation[];
}

export interface ReservationsByPlayerQuery {
  reservationsByPlayer: Reservation[];
}

export interface GameEntryQuery {
  gameEntry: Nullable<GameEntry>;
}

export interface GameEntriesByGameSessionQuery {
  gameEntriesByGameSession: GameEntry[];
}

export interface PlayerQuery {
  player: Nullable<Player>;
}

export interface PlayerByNicknameQuery {
  playerByNickname: Nullable<Player>;
}

// Mutation Response Types
export interface CreateStoreMutation {
  createStore: CreateStorePayload;
}

export interface CreatePlayerMutation {
  createPlayer: CreatePlayerPayload;
}

export interface FindOrCreatePlayerMutation {
  findOrCreatePlayer: FindOrCreatePlayerPayload;
}

export interface CreateGameTypeMutation {
  createGameType: CreateGameTypePayload;
}

export interface CreateGameSessionMutation {
  createGameSession: CreateGameSessionPayload;
}

export interface UpdateGameSessionStatusMutation {
  updateGameSessionStatus: UpdateGameSessionStatusPayload;
}

export interface CreateReservationMutation {
  createReservation: CreateReservationPayload;
}

export interface RegisterReservationMutation {
  registerReservation: RegisterReservationPayload;
}

export interface CancelReservationMutation {
  cancelReservation: CancelReservationPayload;
}

export interface ChangeReservationPlayerMutation {
  changeReservationPlayer: ChangeReservationPlayerPayload;
}

export interface CreateGameEntryMutation {
  createGameEntry: CreateGameEntryPayload;
}

export interface AddReBuyMutation {
  addReBuy: AddReBuyPayload;
}

export interface ToggleSitOutMutation {
  toggleSitOut: ToggleSitOutPayload;
}

export interface ChangeGameEntryPlayerMutation {
  changeGameEntryPlayer: ChangeGameEntryPlayerPayload;
}

// Variables Types
export interface IdVariables {
  id: string;
}

export interface StoreIdVariables {
  storeId: string;
}

export interface GameSessionsByStoreVariables {
  storeId: string;
  status?: GameSessionStatus | null;
}

export interface GameSessionIdVariables {
  gameSessionId: string;
}

export interface PlayerIdVariables {
  playerId: string;
}

export interface NicknameVariables {
  nickname: string;
}

export interface CreateStoreVariables {
  input: CreateStoreInput;
}

export interface CreatePlayerVariables {
  input: CreatePlayerInput;
}

export interface FindOrCreatePlayerVariables {
  input: FindOrCreatePlayerInput;
}

export interface CreateGameTypeVariables {
  input: CreateGameTypeInput;
}

export interface CreateGameSessionVariables {
  input: CreateGameSessionInput;
}

export interface UpdateGameSessionStatusVariables {
  input: UpdateGameSessionStatusInput;
}

export interface CreateReservationVariables {
  input: CreateReservationInput;
}

export interface RegisterReservationVariables {
  input: RegisterReservationInput;
}

export interface CancelReservationVariables {
  input: CancelReservationInput;
}

export interface ChangeReservationPlayerVariables {
  input: ChangeReservationPlayerInput;
}

export interface CreateGameEntryVariables {
  input: CreateGameEntryInput;
}

export interface AddReBuyVariables {
  input: AddReBuyInput;
}

export interface ToggleSitOutVariables {
  input: ToggleSitOutInput;
}

export interface ChangeGameEntryPlayerVariables {
  input: ChangeGameEntryPlayerInput;
}
