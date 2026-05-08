import { gql } from '@apollo/client';
import type { MockedResponse } from '@apollo/client/testing';

/**
 * Apollo MockedProvider용 GraphQL mock responses
 *
 * 서버 없이 개발할 수 있도록 mock data 제공
 * NEXT_PUBLIC_GRAPHQL_MODE=mock 일 때 사용됨
 */

const now = Date.now();
const nowISO = new Date().toISOString();

// Mock Stores Data
const MOCK_STORES_DATA = [
  {
    id: '1',
    name: '파이널나인 샤로수길',
    location: '서울시 관악구',
    address: '서울시 관악구 샤로수길 123',
    imageUrl: 'https://picsum.photos/seed/final9-1/600/400',
    createdAt: new Date(now - 365 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
  {
    id: '2',
    name: 'KMGM 이태원',
    location: '서울시 용산구',
    address: '서울시 용산구 이태원로 456',
    imageUrl: 'https://picsum.photos/seed/kmgm-1/600/400',
    createdAt: new Date(now - 300 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
  {
    id: '3',
    name: '잭팟 홀덤 강남',
    location: '서울시 강남구',
    address: '서울시 강남구 강남대로 789',
    imageUrl: 'https://picsum.photos/seed/jackpot-1/600/400',
    createdAt: new Date(now - 200 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
  {
    id: '4',
    name: '홀덤펍 홍대',
    location: '서울시 마포구',
    address: '서울시 마포구 홍익로 321',
    imageUrl: 'https://picsum.photos/seed/hongdae-1/600/400',
    createdAt: new Date(now - 150 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
  {
    id: '5',
    name: '포커클럽 판교',
    location: '경기도 성남시',
    address: '경기도 성남시 분당구 판교역로 654',
    imageUrl: 'https://picsum.photos/seed/pangyo-1/600/400',
    createdAt: new Date(now - 100 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
  {
    id: '6',
    name: '올인 홀덤 신림',
    location: '서울시 관악구',
    address: '서울시 관악구 신림로 987',
    imageUrl: 'https://picsum.photos/seed/sillim-1/600/400',
    createdAt: new Date(now - 50 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
];

// Mock Players
const MOCK_PLAYERS = [
  {
    id: 'p1',
    nickname: '김철수',
    createdAt: new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
  {
    id: 'p2',
    nickname: '이영희',
    createdAt: new Date(now - 9 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
  {
    id: 'p3',
    nickname: '박지민',
    createdAt: new Date(now - 8 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
];

// Mock Game Types
const MOCK_GAME_TYPES = [
  {
    id: 'gt1',
    name: '데일리',
    scheduleType: 'DAILY',
    description: '매일 진행',
    buyIn: 100000,
    reBuyLimit: 3,
    store: MOCK_STORES_DATA[0],
    createdAt: new Date(now - 365 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
  {
    id: 'gt2',
    name: '몬스터',
    scheduleType: 'DAILY',
    description: '매일 진행',
    buyIn: 200000,
    reBuyLimit: 5,
    store: MOCK_STORES_DATA[0],
    createdAt: new Date(now - 365 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
  {
    id: 'gt3',
    name: '메인',
    scheduleType: 'WEEKLY',
    dayOfWeek: 6,
    description: '매주 토요일',
    buyIn: 300000,
    reBuyLimit: 10,
    store: MOCK_STORES_DATA[0],
    createdAt: new Date(now - 365 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
];

// Mock Game Sessions
const MOCK_GAME_SESSIONS = [
  {
    id: 'gs1',
    session: 1,
    status: 'RECRUITING',
    store: MOCK_STORES_DATA[0],
    gameType: MOCK_GAME_TYPES[0],
    createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
  {
    id: 'gs2',
    session: 1,
    status: 'RECRUITING',
    store: MOCK_STORES_DATA[0],
    gameType: MOCK_GAME_TYPES[1],
    createdAt: new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
];

// Mock Reservations
const MOCK_RESERVATIONS = [
  {
    id: 'r1',
    time: '20:30',
    status: 'WAITING',
    player: MOCK_PLAYERS[0],
    gameSession: MOCK_GAME_SESSIONS[0],
    createdAt: new Date(now - 1 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
  {
    id: 'r2',
    time: '21:00',
    status: 'WAITING',
    player: MOCK_PLAYERS[1],
    gameSession: MOCK_GAME_SESSIONS[0],
    createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
  {
    id: 'r3',
    time: '현장',
    status: 'WAITING',
    player: MOCK_PLAYERS[2],
    gameSession: MOCK_GAME_SESSIONS[1],
    createdAt: new Date(now - 30 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
];

// Mock Game Entries
const MOCK_GAME_ENTRIES = [
  {
    id: 'ge1',
    status: 'ALIVE',
    reBuyCount: 0,
    player: MOCK_PLAYERS[0],
    gameSession: MOCK_GAME_SESSIONS[0],
    createdAt: new Date(now - 30 * 60 * 1000).toISOString(),
    updatedAt: nowISO,
  },
];

/**
 * GraphQL Mock Responses
 */
export const GRAPHQL_MOCKS: MockedResponse[] = [
  // GET_STORES
  {
    request: {
      query: gql`
        query GetStores {
          stores {
            id
            name
            location
            imageUrl
          }
        }
      `,
    },
    result: {
      data: {
        stores: MOCK_STORES_DATA,
      },
    },
  },

  // GET_STORE (by ID)
  ...MOCK_STORES_DATA.map((store) => ({
    request: {
      query: gql`
        query GetStore($id: ID!) {
          store(id: $id) {
            id
            name
            location
            address
            imageUrl
            createdAt
            updatedAt
          }
        }
      `,
      variables: { id: store.id },
    },
    result: {
      data: {
        store,
      },
    },
  })),

  // GET_GAME_TYPES_BY_STORE
  {
    request: {
      query: gql`
        query GetGameTypesByStore($storeId: ID!) {
          gameTypesByStore(storeId: $storeId) {
            id
            name
            scheduleType
            dayOfWeek
            description
            buyIn
            reBuyLimit
            createdAt
            updatedAt
          }
        }
      `,
      variables: { storeId: '1' },
    },
    result: {
      data: {
        gameTypesByStore: MOCK_GAME_TYPES,
      },
    },
  },

  // GET_GAME_SESSIONS_BY_STORE
  {
    request: {
      query: gql`
        query GetGameSessionsByStore($storeId: ID!, $status: GameSessionStatus) {
          gameSessionsByStore(storeId: $storeId, status: $status) {
            id
            session
            status
            createdAt
            gameType {
              id
              name
              buyIn
              reBuyLimit
              description
            }
          }
        }
      `,
      variables: { storeId: '1', status: 'RECRUITING' },
    },
    result: {
      data: {
        gameSessionsByStore: MOCK_GAME_SESSIONS,
      },
    },
  },

  // GET_RESERVATIONS_BY_GAME_SESSION
  ...MOCK_GAME_SESSIONS.map((session) => ({
    request: {
      query: gql`
        query GetReservationsByGameSession($gameSessionId: ID!) {
          reservationsByGameSession(gameSessionId: $gameSessionId) {
            id
            time
            status
            player {
              id
              nickname
            }
          }
        }
      `,
      variables: { gameSessionId: session.id },
    },
    result: {
      data: {
        reservationsByGameSession: MOCK_RESERVATIONS.filter(
          (r) => r.gameSession.id === session.id
        ),
      },
    },
  })),

  // GET_GAME_ENTRIES_BY_GAME_SESSION
  ...MOCK_GAME_SESSIONS.map((session) => ({
    request: {
      query: gql`
        query GetGameEntriesByGameSession($gameSessionId: ID!) {
          gameEntriesByGameSession(gameSessionId: $gameSessionId) {
            id
            status
            reBuyCount
            player {
              id
              nickname
            }
          }
        }
      `,
      variables: { gameSessionId: session.id },
    },
    result: {
      data: {
        gameEntriesByGameSession: MOCK_GAME_ENTRIES.filter(
          (e) => e.gameSession.id === session.id
        ),
      },
    },
  })),

  // CREATE_STORE
  {
    request: {
      query: gql`
        mutation CreateStore($input: CreateStoreInput!) {
          createStore(input: $input) {
            store {
              id
              name
              location
              address
              imageUrl
            }
          }
        }
      `,
    },
    result: {
      data: {
        createStore: {
          store: {
            id: '999',
            name: 'New Store',
            location: 'Seoul',
            address: 'Seoul Address',
            imageUrl: 'https://picsum.photos/seed/new/600/400',
          },
        },
      },
    },
  },

  // CREATE_RESERVATION
  {
    request: {
      query: gql`
        mutation CreateReservation($input: CreateReservationInput!) {
          createReservation(input: $input) {
            reservation {
              id
              time
              status
              player {
                id
                nickname
              }
            }
          }
        }
      `,
    },
    result: {
      data: {
        createReservation: {
          reservation: {
            id: 'r999',
            time: '22:00',
            status: 'WAITING',
            player: MOCK_PLAYERS[0],
          },
        },
      },
    },
  },
];
