import { gql } from '@apollo/client';

export const STORE_FIELDS = gql`
  fragment StoreFields on Store {
    id
    name
    location
    address
    imageUrl
    createdAt
    updatedAt
  }
`;

export const PLAYER_FIELDS = gql`
  fragment PlayerFields on Player {
    id
    nickname
    createdAt
    updatedAt
  }
`;

export const GAME_TYPE_FIELDS = gql`
  fragment GameTypeFields on GameType {
    id
    name
    scheduleType
    dayOfWeek
    description
    createdAt
    updatedAt
    store {
      id
      name
      location
      address
      imageUrl
      createdAt
      updatedAt
    }
  }
`;

export const GAME_SESSION_FIELDS = gql`
  fragment GameSessionFields on GameSession {
    id
    session
    status
    createdAt
    updatedAt
    store {
      ...StoreFields
    }
    gameType {
      ...GameTypeFields
    }
  }
  ${STORE_FIELDS}
  ${GAME_TYPE_FIELDS}
`;

export const RESERVATION_FIELDS = gql`
  fragment ReservationFields on Reservation {
    id
    time
    status
    createdAt
    updatedAt
    player {
      ...PlayerFields
    }
    gameSession {
      ...GameSessionFields
    }
  }
  ${PLAYER_FIELDS}
  ${GAME_SESSION_FIELDS}
`;

export const BUY_IN_RECORD_FIELDS = gql`
  fragment BuyInRecordFields on BuyInRecord {
    type
    paymentMethod
    createdAt
  }
`;

export const GAME_ENTRY_FIELDS = gql`
  fragment GameEntryFields on GameEntry {
    id
    status
    reBuyCount
    createdAt
    updatedAt
    buyInRecords {
      ...BuyInRecordFields
    }
    player {
      ...PlayerFields
    }
    gameSession {
      ...GameSessionFields
    }
  }
  ${BUY_IN_RECORD_FIELDS}
  ${PLAYER_FIELDS}
  ${GAME_SESSION_FIELDS}
`;

export const GET_STORE = gql`
  query GetStore($id: ID!) {
    store(id: $id) {
      ...StoreFields
    }
  }
  ${STORE_FIELDS}
`;

export const GET_STORES = gql`
  query GetStores {
    stores {
      ...StoreFields
    }
  }
  ${STORE_FIELDS}
`;

export const GET_PLAYER = gql`
  query GetPlayer($id: ID!) {
    player(id: $id) {
      ...PlayerFields
    }
  }
  ${PLAYER_FIELDS}
`;

export const GET_PLAYER_BY_NICKNAME = gql`
  query GetPlayerByNickname($nickname: String!) {
    playerByNickname(nickname: $nickname) {
      ...PlayerFields
    }
  }
  ${PLAYER_FIELDS}
`;

export const GET_GAME_TYPE = gql`
  query GetGameType($id: ID!) {
    gameType(id: $id) {
      ...GameTypeFields
    }
  }
  ${GAME_TYPE_FIELDS}
`;

export const GET_GAME_TYPES_BY_STORE = gql`
  query GetGameTypesByStore($storeId: ID!) {
    gameTypesByStore(storeId: $storeId) {
      ...GameTypeFields
    }
  }
  ${GAME_TYPE_FIELDS}
`;

export const GET_GAME_SESSION = gql`
  query GetGameSession($id: ID!) {
    gameSession(id: $id) {
      ...GameSessionFields
    }
  }
  ${GAME_SESSION_FIELDS}
`;

export const GET_GAME_SESSIONS_BY_STORE = gql`
  query GetGameSessionsByStore($storeId: ID!, $status: GameSessionStatus) {
    gameSessionsByStore(storeId: $storeId, status: $status) {
      ...GameSessionFields
    }
  }
  ${GAME_SESSION_FIELDS}
`;

export const GET_RESERVATIONS_BY_GAME_SESSION = gql`
  query GetReservationsByGameSession($gameSessionId: ID!) {
    reservationsByGameSession(gameSessionId: $gameSessionId) {
      ...ReservationFields
    }
  }
  ${RESERVATION_FIELDS}
`;

export const GET_RESERVATIONS_BY_PLAYER = gql`
  query GetReservationsByPlayer($playerId: ID!) {
    reservationsByPlayer(playerId: $playerId) {
      ...ReservationFields
    }
  }
  ${RESERVATION_FIELDS}
`;

export const GET_GAME_ENTRY = gql`
  query GetGameEntry($id: ID!) {
    gameEntry(id: $id) {
      ...GameEntryFields
    }
  }
  ${GAME_ENTRY_FIELDS}
`;

export const GET_GAME_ENTRIES_BY_GAME_SESSION = gql`
  query GetGameEntriesByGameSession($gameSessionId: ID!) {
    gameEntriesByGameSession(gameSessionId: $gameSessionId) {
      ...GameEntryFields
    }
  }
  ${GAME_ENTRY_FIELDS}
`;

export const CREATE_STORE = gql`
  mutation CreateStore($input: CreateStoreInput!) {
    createStore(input: $input) {
      store {
        ...StoreFields
      }
    }
  }
  ${STORE_FIELDS}
`;

export const CREATE_PLAYER = gql`
  mutation CreatePlayer($input: CreatePlayerInput!) {
    createPlayer(input: $input) {
      player {
        ...PlayerFields
      }
    }
  }
  ${PLAYER_FIELDS}
`;

export const FIND_OR_CREATE_PLAYER = gql`
  mutation FindOrCreatePlayer($input: FindOrCreatePlayerInput!) {
    findOrCreatePlayer(input: $input) {
      player {
        ...PlayerFields
      }
    }
  }
  ${PLAYER_FIELDS}
`;

export const CREATE_GAME_TYPE = gql`
  mutation CreateGameType($input: CreateGameTypeInput!) {
    createGameType(input: $input) {
      gameType {
        ...GameTypeFields
      }
    }
  }
  ${GAME_TYPE_FIELDS}
`;

export const CREATE_GAME_SESSION = gql`
  mutation CreateGameSession($input: CreateGameSessionInput!) {
    createGameSession(input: $input) {
      gameSession {
        ...GameSessionFields
      }
    }
  }
  ${GAME_SESSION_FIELDS}
`;

export const UPDATE_GAME_SESSION_STATUS = gql`
  mutation UpdateGameSessionStatus($input: UpdateGameSessionStatusInput!) {
    updateGameSessionStatus(input: $input) {
      gameSession {
        ...GameSessionFields
      }
    }
  }
  ${GAME_SESSION_FIELDS}
`;

export const CREATE_RESERVATION = gql`
  mutation CreateReservation($input: CreateReservationInput!) {
    createReservation(input: $input) {
      reservation {
        ...ReservationFields
      }
    }
  }
  ${RESERVATION_FIELDS}
`;

export const REGISTER_RESERVATION = gql`
  mutation RegisterReservation($input: RegisterReservationInput!) {
    registerReservation(input: $input) {
      reservation {
        ...ReservationFields
      }
    }
  }
  ${RESERVATION_FIELDS}
`;

export const CANCEL_RESERVATION = gql`
  mutation CancelReservation($input: CancelReservationInput!) {
    cancelReservation(input: $input) {
      reservation {
        ...ReservationFields
      }
    }
  }
  ${RESERVATION_FIELDS}
`;

export const CHANGE_RESERVATION_PLAYER = gql`
  mutation ChangeReservationPlayer($input: ChangeReservationPlayerInput!) {
    changeReservationPlayer(input: $input) {
      reservation {
        ...ReservationFields
      }
    }
  }
  ${RESERVATION_FIELDS}
`;

export const CREATE_GAME_ENTRY = gql`
  mutation CreateGameEntry($input: CreateGameEntryInput!) {
    createGameEntry(input: $input) {
      gameEntry {
        ...GameEntryFields
      }
    }
  }
  ${GAME_ENTRY_FIELDS}
`;

export const ADD_RE_BUY = gql`
  mutation AddReBuy($input: AddReBuyInput!) {
    addReBuy(input: $input) {
      gameEntry {
        ...GameEntryFields
      }
    }
  }
  ${GAME_ENTRY_FIELDS}
`;

export const TOGGLE_SIT_OUT = gql`
  mutation ToggleSitOut($input: ToggleSitOutInput!) {
    toggleSitOut(input: $input) {
      gameEntry {
        ...GameEntryFields
      }
    }
  }
  ${GAME_ENTRY_FIELDS}
`;

export const CHANGE_GAME_ENTRY_PLAYER = gql`
  mutation ChangeGameEntryPlayer($input: ChangeGameEntryPlayerInput!) {
    changeGameEntryPlayer(input: $input) {
      gameEntry {
        ...GameEntryFields
      }
    }
  }
  ${GAME_ENTRY_FIELDS}
`;
