"use client";

import { useState } from "react";
import { gql } from '@apollo/client';
import Header from "@/components/layout/Header";
import { StoreGrid } from "@/components/home/StoreGrid";
import { StoreGridFragments } from "@/components/home/StoreGrid.graphql";
import CreateStoreModal from "@/components/modals/CreateStoreModal";
import { useMockableQuery } from "@/lib/hooks/useMockableQuery";
import type { Store } from "@/lib/graphql/types";

const GET_STORES = gql`
  query GetStores {
    stores {
      ...StoreGridFragment
    }
  }
  ${StoreGridFragments.store}
`;

// Mock data fallback
const MOCK_STORES_DATA = {
  data: {
    stores: [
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
    ],
  },
};

const HomePage: React.FC = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isManagerMode, setIsManagerMode] = useState(false);

  const { data, loading, error } = useMockableQuery<{ stores: Store[] }>(GET_STORES, {
    mockData: MOCK_STORES_DATA as any,
  });

  if (loading) {
    return (
      <>
        <Header />
        <main className="container mx-auto px-6 py-12">
          <div className="text-center py-20">
            <div className="animate-pulse">Loading stores...</div>
          </div>
        </main>
      </>
    );
  }

  const stores = (data?.stores ?? []) as Array<Pick<Store, 'id' | 'name' | 'location' | 'imageUrl'>>;

  return (
    <>
      <Header />
      <main className="container mx-auto px-6 py-12">
        {/* Header with Add Store Button */}
        {isManagerMode && (
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-black uppercase italic mb-2">지점 관리</h1>
              <p className="text-text-secondary text-sm">전국 홀덤펍 지점을 관리합니다</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-white text-brand-black font-black text-sm uppercase tracking-widest rounded-sm hover:bg-brand-silver transition-all shadow-lg flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              새 지점 추가
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <p className="text-sm text-yellow-500">
              ⚠️ Server connection failed. Showing mock data.
            </p>
            <p className="text-xs text-gray-400 mt-1">{error.message}</p>
          </div>
        )}

        <StoreGrid stores={stores} />
      </main>

      {/* Create Store Modal */}
      {showCreateModal && (
        <CreateStoreModal onClose={() => setShowCreateModal(false)} />
      )}
    </>
  );
};

export default HomePage;
