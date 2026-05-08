'use client';

import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { StoreCard } from './StoreCard';
import { StoreCardFragments } from './StoreCard.graphql';
import type { Store } from '@/lib/graphql/types';

/**
 * Client Component 버전 - Fragment Colocation 패턴
 *
 * 1. 자식 컴포넌트(StoreCard)가 Fragment로 요구사항 정의
 * 2. 부모 컴포넌트(여기)에서 Fragment를 조합하여 Query 생성
 * 3. useQuery로 한 번에 데이터 fetch (네트워크 waterfall 방지)
 * 4. 자식에게 Props로 전달
 *
 * 장점:
 * - 컴포넌트 독립성: StoreCard의 데이터 요구사항이 변경되면 StoreCard.graphql.ts만 수정
 * - 네트워크 효율: 페이지당 1번의 요청으로 모든 데이터 획득 (waterfall 방지)
 */

const GET_STORES = gql`
  query GetStores {
    stores {
      ...StoreCardFragment
    }
  }
  ${StoreCardFragments.store}
`;

export function StoreListClient() {
  const { data, loading, error, refetch } = useQuery<{ stores: Store[] }>(GET_STORES);

  if (loading) {
    return (
      <div className="p-4 text-center">
        <div className="animate-pulse">Loading stores...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center text-red-500">
        <p>Error: {error.message}</p>
        <button
          onClick={() => refetch()}
          className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
        >
          새로고침
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {(data?.stores ?? []).map((store) => (
          <StoreCard key={store.id} store={store} />
        ))}
      </div>
    </div>
  );
}
