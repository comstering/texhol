import { gql } from '@apollo/client';
import { serverQuery } from '@/lib/graphql/server-client';
import { StoreCard } from './StoreCard';
import { StoreCardFragments } from './StoreCard.graphql';
import type { Store } from '@/lib/graphql/types';

/**
 * Server Component 버전 - Fragment Colocation 패턴
 *
 * 1. 자식 컴포넌트(StoreCard)가 Fragment로 요구사항 정의
 * 2. 부모 컴포넌트(여기)에서 Fragment를 조합하여 Query 생성
 * 3. serverQuery로 한 번에 데이터 fetch (Next.js가 자동 deduplication)
 * 4. 자식에게 Props로 전달
 */

const GET_STORES = gql`
  query GetStores {
    stores {
      ...StoreCardFragment
    }
  }
  ${StoreCardFragments.store}
`;

export async function StoreListServer() {
  // Server Component에서 직접 데이터 fetch
  // Next.js App Router가 동일 요청을 자동으로 캐싱/deduplication
  const data = await serverQuery<{ stores: Store[] }>(GET_STORES, undefined, {
    revalidate: 60, // 60초마다 재검증
    tags: ['stores'], // 태그로 revalidation 제어 가능
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {data.stores.map((store) => (
        <StoreCard key={store.id} store={store} />
      ))}
    </div>
  );
}
