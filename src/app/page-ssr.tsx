import { gql } from '@apollo/client';
import { serverQuery } from '@/lib/graphql/server-client';
import { StoreGrid } from '@/components/home/StoreGrid';
import { StoreGridFragments } from '@/components/home/StoreGrid.graphql';
import Header from '@/components/layout/Header';
import type { Store } from '@/lib/graphql/types';

const GET_STORES = gql`
  query GetStores {
    stores {
      ...StoreGridFragment
    }
  }
  ${StoreGridFragments.store}
`;

/**
 * 메인 페이지 - SSR 버전
 *
 * 장점:
 * - SEO 최적화 (HTML에 데이터 포함)
 * - 초기 로딩 빠름 (서버에서 데이터 fetch)
 * - No loading spinner
 *
 * Vercel 배포 시 자동으로 최적화됨
 */
export default async function HomePage() {
  let stores: Array<Pick<Store, 'id' | 'name' | 'location' | 'imageUrl'>> = [];
  let error: Error | null = null;

  try {
    // 서버에서 GraphQL 데이터 fetch
    const data = await serverQuery<{ stores: Store[] }>(
      GET_STORES,
      undefined,
      {
        revalidate: 60, // ISR: 60초마다 재검증
        tags: ['stores'], // On-demand revalidation용 태그
      }
    );
    stores = data.stores;
  } catch (e) {
    // 서버 연결 실패 시 mock data fallback
    console.error('GraphQL fetch failed, using mock data:', e);
    error = e as Error;

    stores = [
      {
        id: '1',
        name: '파이널나인 샤로수길',
        location: '서울시 관악구',
        imageUrl: 'https://picsum.photos/seed/final9-1/600/400',
      },
      {
        id: '2',
        name: 'KMGM 이태원',
        location: '서울시 용산구',
        imageUrl: 'https://picsum.photos/seed/kmgm-1/600/400',
      },
      {
        id: '3',
        name: '잭팟 홀덤 강남',
        location: '서울시 강남구',
        imageUrl: 'https://picsum.photos/seed/jackpot-1/600/400',
      },
      {
        id: '4',
        name: '홀덤펍 홍대',
        location: '서울시 마포구',
        imageUrl: 'https://picsum.photos/seed/hongdae-1/600/400',
      },
      {
        id: '5',
        name: '포커클럽 판교',
        location: '경기도 성남시',
        imageUrl: 'https://picsum.photos/seed/pangyo-1/600/400',
      },
      {
        id: '6',
        name: '올인 홀덤 신림',
        location: '서울시 관악구',
        imageUrl: 'https://picsum.photos/seed/sillim-1/600/400',
      },
    ];
  }

  return (
    <>
      <Header />
      <main className="container mx-auto px-6 py-12">
        {error && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <p className="text-sm text-yellow-500">
              ⚠️ Server connection failed. Showing mock data.
            </p>
            <p className="text-xs text-gray-400 mt-1">{error.message}</p>
          </div>
        )}

        {/* 서버에서 fetch한 데이터가 HTML에 포함됨 (SEO 좋음) */}
        <StoreGrid stores={stores} />
      </main>
    </>
  );
}
