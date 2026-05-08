"use client";

import { gql } from '@apollo/client';
import { useMockableQuery } from '@/lib/hooks/useMockableQuery';
import type { GameSession } from '@/lib/graphql/types';
import { ScheduleType, GameSessionStatus } from '@/lib/graphql/types';

const GET_GAME_SESSIONS = gql`
  query GetGameSessionsByStore($storeId: ID!, $status: GameSessionStatus) {
    gameSessionsByStore(storeId: $storeId, status: $status) {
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
  }
`;

/**
 * 게임 세션 목록 - Client Component (CSR)
 *
 * 이유:
 * - 실시간 업데이트 필요
 * - 클릭 인터랙션 (게임 선택)
 * - Apollo Client polling/refetch 사용
 */
export function GameSessionListClient({ storeId }: { storeId: string }) {
  const { data, loading, error, refetch } = useMockableQuery<{
    gameSessionsByStore: GameSession[];
  }>(
    GET_GAME_SESSIONS,
    {
      variables: { storeId, status: GameSessionStatus.RECRUITING },
      pollInterval: 30000, // 30초마다 자동 refetch
      mockData: {
        data: {
          gameSessionsByStore: [
            {
              id: 'gs1',
              session: 1,
              status: GameSessionStatus.RECRUITING,
              createdAt: new Date().toISOString(),
              gameType: {
                id: 'gt1',
                name: '데일리',
                description: '매일 진행',
                scheduleType: ScheduleType.DAILY,
                dayOfWeek: null,
                store: {} as any,
                createdAt: '',
                updatedAt: '',
              },
              store: {} as any,
              updatedAt: '',
            },
          ],
        },
      },
    }
  );

  if (loading) {
    return (
      <div className="card p-4">
        <div className="animate-pulse">Loading game sessions...</div>
      </div>
    );
  }

  const sessions = data?.gameSessionsByStore ?? [];

  return (
    <div className="card p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold">진행중인 게임 ({sessions.length})</h3>
        <button
          onClick={() => refetch()}
          className="text-xs px-3 py-1 bg-gray-700 rounded hover:bg-gray-600"
        >
          새로고침
        </button>
      </div>

      {error && (
        <div className="mb-3 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded text-xs">
          ⚠️ Using mock data
        </div>
      )}

      <div className="space-y-2">
        {sessions.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">
            진행 중인 게임이 없습니다
          </p>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              className="p-3 bg-gray-800 rounded hover:bg-gray-700 cursor-pointer transition-colors"
            >
              <div className="font-medium">
                {session.gameType?.name} #{session.session}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {session.status} • {session.createdAt && new Date(session.createdAt).toLocaleTimeString('ko-KR')}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
