"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import Header from "@/components/layout/Header";
import { StoreGrid } from "@/components/home/StoreGrid";
import CreateStoreModal from "@/components/modals/CreateStoreModal";
import { GET_STORES } from "@/lib/graphql/operations";
import { useAppStore } from "@/lib/store/useAppStore";
import type { StoresQuery } from "@/lib/graphql/types";

const HomePage: React.FC = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const isManagerMode = useAppStore((state) => state.isManagerMode);

  const { data, loading, error } = useQuery<StoresQuery>(GET_STORES);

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

  const stores = (data?.stores ?? []) as Array<
    Pick<StoresQuery["stores"][number], "id" | "name" | "location" | "imageUrl">
  >;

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
            <p className="text-sm text-yellow-500">GraphQL 서버 연결을 확인해주세요.</p>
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
