'use client';

import { useState } from 'react';
import { gql } from '@apollo/client';
import { useQuery, useMutation } from '@apollo/client/react';
import { ReservationList } from './ReservationList';
import { ReservationListFragments } from './ReservationList.graphql';
import {
  PaymentMethod,
  type CancelReservationMutation,
  type CancelReservationVariables,
  type CreateReservationMutation,
  type CreateReservationVariables,
  type GameSession,
  type RegisterReservationMutation,
  type RegisterReservationVariables,
  type Reservation,
} from '@/lib/graphql/types';

/**
 * GameSession 상세 페이지 - Fragment Colocation 패턴 (Client Component)
 *
 * Fragment 조합 계층:
 * GameSessionDetailClient (페이지)
 *   └─ ReservationList
 *       └─ ReservationItem
 *
 * 각 컴포넌트가 자신의 데이터 요구사항을 Fragment로 정의하고,
 * 최상위 페이지에서 이를 모두 조합하여 1번의 네트워크 요청으로 해결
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

const CREATE_RESERVATION = gql`
  mutation CreateReservation($input: CreateReservationInput!) {
    createReservation(input: $input) {
      reservation {
        ...ReservationListFragment
      }
    }
  }
  ${ReservationListFragments.reservations}
`;

const REGISTER_RESERVATION = gql`
  mutation RegisterReservation($input: RegisterReservationInput!) {
    registerReservation(input: $input) {
      reservation {
        ...ReservationListFragment
      }
    }
  }
  ${ReservationListFragments.reservations}
`;

const CANCEL_RESERVATION = gql`
  mutation CancelReservation($input: CancelReservationInput!) {
    cancelReservation(input: $input) {
      reservation {
        id
        status
      }
    }
  }
`;

export interface GameSessionDetailClientProps {
  gameSessionId: string;
}

export function GameSessionDetailClient({ gameSessionId }: GameSessionDetailClientProps) {
  const [showAddModal, setShowAddModal] = useState(false);

  // 페이지 레벨에서 모든 Fragment를 조합한 Query 1번 실행
  // Network Waterfall 방지
  const { data, loading, error, refetch } = useQuery<{
    gameSession: GameSession;
    reservationsByGameSession: Reservation[];
  }>(GET_GAME_SESSION_WITH_RESERVATIONS, {
    variables: { gameSessionId },
  });

  const [createReservation, { loading: creating }] = useMutation<
    CreateReservationMutation,
    CreateReservationVariables
  >(CREATE_RESERVATION, {
    refetchQueries: ['GetGameSessionWithReservations'],
  });

  const [registerReservation, { loading: registering }] = useMutation<
    RegisterReservationMutation,
    RegisterReservationVariables
  >(REGISTER_RESERVATION, {
    refetchQueries: ['GetGameSessionWithReservations'],
  });

  const [cancelReservation, { loading: canceling }] = useMutation<
    CancelReservationMutation,
    CancelReservationVariables
  >(CANCEL_RESERVATION, {
    refetchQueries: ['GetGameSessionWithReservations'],
  });

  const handleRegister = async (reservationId: string) => {
    try {
      await registerReservation({
        variables: {
          input: {
            reservationId,
            paymentMethod: PaymentMethod.CASH,
          },
        },
      });
    } catch (err) {
      console.error('Failed to register reservation:', err);
    }
  };

  const handleCancel = async (reservationId: string) => {
    try {
      await cancelReservation({ variables: { input: { reservationId } } });
    } catch (err) {
      console.error('Failed to cancel reservation:', err);
    }
  };

  const handleAddReservation = () => {
    setShowAddModal(true);
  };

  if (loading) {
    return <div className="p-8 text-center">Loading game session...</div>;
  }

  if (error) {
    return (
      <div className="p-8 text-center text-red-500">
        <p>Error: {error.message}</p>
        <button onClick={() => refetch()} className="mt-4 btn-primary">
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-center">No data</div>;
  }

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
      <ReservationList
        reservations={reservationsByGameSession}
        onRegister={handleRegister}
        onCancel={handleCancel}
        onAddReservation={handleAddReservation}
        isBusy={creating || registering || canceling}
      />
    </div>
  );
}
