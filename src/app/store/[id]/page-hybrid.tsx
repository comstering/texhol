import { gql } from '@apollo/client';
import { serverQuery } from '@/lib/graphql/server-client';
import { notFound } from 'next/navigation';
import Header from '@/components/layout/Header';
import type { Store, GameType } from '@/lib/graphql/types';
import { ScheduleType } from '@/lib/graphql/types';

const GET_STORE_INITIAL_DATA = gql`
  query GetStoreInitialData($storeId: ID!) {
    store(id: $storeId) {
      id
      name
      location
      address
    }
    gameTypesByStore(storeId: $storeId) {
      id
      name
      scheduleType
      dayOfWeek
      description
    }
  }
`;

/**
 * 지점 상세 페이지 - Hybrid 버전
 *
 * SSR (Server Component):
 * - 페이지 자체
 * - 지점 기본 정보 (name, location)
 * - 게임 타입 목록
 * → SEO 좋음, 초기 로딩 빠름
 *
 * CSR (Client Component):
 * - 실시간 게임 세션 목록
 * - 예약 목록 (실시간 업데이트)
 * - 활성 플레이어 목록
 * → 인터랙션, 실시간 업데이트
 */
export default async function StoreDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const storeId = params.id;

  let storeData: { store: Store; gameTypesByStore: GameType[] } | null = null;
  let error: Error | null = null;

  try {
    // 서버에서 초기 데이터 fetch (SSR)
    storeData = await serverQuery<{ store: Store; gameTypesByStore: GameType[] }>(
      GET_STORE_INITIAL_DATA,
      { storeId },
      {
        revalidate: 60,
        tags: ['store', `store-${storeId}`],
      }
    );
  } catch (e) {
    console.error('Failed to fetch store data:', e);
    error = e as Error;

    // Mock data fallback
    storeData = {
      store: {
        id: storeId,
        name: '파이널나인 샤로수길',
        location: '서울시 관악구',
        address: '서울시 관악구 샤로수길 123',
        imageUrl: '',
        createdAt: '',
        updatedAt: '',
      },
      gameTypesByStore: [
        {
          id: 'gt1',
          name: '데일리',
          scheduleType: ScheduleType.DAILY,
          dayOfWeek: null,
          description: '매일 진행',
          store: {} as Store,
          createdAt: '',
          updatedAt: '',
        },
      ],
    };
  }

  if (!storeData) {
    notFound();
  }

  const { store, gameTypesByStore } = storeData;

  return (
    <>
      <Header />
      <main className="container mx-auto px-6 py-8">
        {/* SSR: 지점 기본 정보 (HTML에 포함됨) */}
        <div className="mb-8">
          <h1 className="text-3xl font-black uppercase italic">{store.name}</h1>
          <p className="text-text-secondary text-sm mt-1">{store.location}</p>
          {store.address && (
            <p className="text-xs text-gray-500 mt-1">{store.address}</p>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <p className="text-sm text-yellow-500">
              ⚠️ Server connection failed. Showing mock data.
            </p>
          </div>
        )}

        {/* SSR: 게임 타입 목록 (정적 정보) */}
        <div className="mb-6 card p-4">
          <h3 className="font-bold mb-2">게임 종류</h3>
          <div className="flex flex-wrap gap-2">
            {gameTypesByStore.map((gameType) => (
              <span
                key={gameType.id}
                className="px-3 py-1 bg-white/5 rounded-full text-xs"
                title={gameType.description || undefined}
              >
                {gameType.name}
              </span>
            ))}
          </div>
        </div>

        {/* CSR: 실시간 데이터는 Client Component로 분리 */}
        <div className="text-center py-12 card">
          <p className="text-gray-400">
            실시간 게임 세션 및 예약 목록은 Client Component로 구현 필요
          </p>
          <p className="text-sm text-gray-500 mt-2">
            GameSessionListClient, ReservationPanelClient 등
          </p>
        </div>

        {/* TODO: 여기에 Client Components 추가
        <GameSessionListClient storeId={storeId} />
        <ReservationPanelClient storeId={storeId} />
        <ActivePlayersListClient storeId={storeId} />
        */}
      </main>
    </>
  );
}

// Vercel에서 Static Params 미리 생성 (ISR)
export async function generateStaticParams() {
  try {
    const GET_ALL_STORES = gql`
      query GetAllStores {
        stores {
          id
        }
      }
    `;

    const data = await serverQuery<{ stores: { id: string }[] }>(GET_ALL_STORES);

    return data.stores.map((store) => ({
      id: store.id,
    }));
  } catch (e) {
    // 빌드 시 서버 없으면 빈 배열 (런타임에 생성됨)
    return [];
  }
}
