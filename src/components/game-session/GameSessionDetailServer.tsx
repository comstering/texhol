import { gql } from '@apollo/client';
import { serverQuery } from '@/lib/graphql/server-client';
import { ReservationList } from './ReservationList';
import { ReservationListFragments } from './ReservationList.graphql';
import type { GameSession, Reservation } from '@/lib/graphql/types';

/**
 * GameSession 상세 페이지 - Fragment Colocation 패턴 (Server Component)
 *
 * Server Component의 장점:
 * - 서버 환경에서 실행되므로 백엔드와의 통신이 매우 빠름
 * - Next.js가 자동으로 동일 요청을 deduplication
 * - 필요시 각 컴포넌트에서 개별 fetch도 가능 (waterfall 부담 적음)
 *
 * 여기서는 Fragment Colocation 패턴으로 페이지 레벨에서 한 번에 fetch
 */

const GET_GAME_SESSION_WITH_RESERVATIONS = gql`
  query GetGameSessionWithReservations($gameSessionId: ID!) {
    gameSession(id: $gameSessionId) {
      id
      session
      status
      createdAt
      gameType {
        id
        name
        description
      }
    }
    reservationsByGameSession(gameSessionId: $gameSessionId) {
      ...ReservationListFragment
    }
  }
  ${ReservationListFragments.reservations}
`;

export interface GameSessionDetailServerProps {
  gameSessionId: string;
}

export async function GameSessionDetailServer({ gameSessionId }: GameSessionDetailServerProps) {
  // Server Component에서 직접 데이터 fetch
  // Next.js가 자동으로 캐싱 및 deduplication 처리
  const data = await serverQuery<{
    gameSession: GameSession;
    reservationsByGameSession: Reservation[];
  }>(
    GET_GAME_SESSION_WITH_RESERVATIONS,
    { gameSessionId },
    {
      revalidate: 30, // 30초마다 재검증
      tags: ['game-session', `game-session-${gameSessionId}`],
    }
  );

  const { gameSession, reservationsByGameSession } = data;

  return (
    <div className="space-y-6">
      {/* Game Session Header */}
      <div className="card p-6">
        <h2 className="text-2xl font-bold mb-2">
          {gameSession.gameType.name} - Session {gameSession.session}
        </h2>
        <div className="flex gap-4 text-sm text-gray-400">
          <span>Status: {gameSession.status}</span>
          <span>Created: {new Date(gameSession.createdAt).toLocaleString('ko-KR')}</span>
          {gameSession.gameType.description && <span>{gameSession.gameType.description}</span>}
        </div>
      </div>

      {/* Reservations - Fragment Colocation으로 구현된 컴포넌트 */}
      {/*
        Server Component이므로 interactive한 기능(onRegister, onCancel)은 사용 불가
        interactive 기능이 필요하면 해당 부분만 Client Component로 분리
      */}
      <ReservationList reservations={reservationsByGameSession} />
    </div>
  );
}
