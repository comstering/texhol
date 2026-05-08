"use client";

import { useState } from "react";
import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/layout/Header";
import CreateStoreModal from "@/components/modals/CreateStoreModal";
import type { Store } from "@/lib/graphql/types";

const GET_STORES = gql`
  query GetStores {
    stores {
      id
      name
      location
      imageUrl
    }
  }
`;

const HomePage: React.FC = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { data, loading, error } = useQuery<{ stores: Store[] }>(GET_STORES);

  // Mock mode에서는 manager mode를 localStorage로 관리
  const [isManagerMode, setIsManagerMode] = useState(false);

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

  if (error) {
    return (
      <>
        <Header />
        <main className="container mx-auto px-6 py-12">
          <div className="text-center text-red-500 py-20">
            <p className="text-xl mb-4">Failed to load stores</p>
            <p className="text-sm">{error.message}</p>
          </div>
        </main>
      </>
    );
  }

  const stores = data?.stores ?? [];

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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => (
            <div
              key={store.id}
              className="card card-hover overflow-hidden group"
            >
              {/* Store Image */}
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={store.imageUrl}
                  alt={store.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  unoptimized
                />
              </div>

              {/* Store Info */}
              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-xl font-bold mb-1">{store.name}</h3>
                  <p className="text-sm text-text-secondary">{store.location}</p>
                </div>

                {/* Enter Button */}
                <Link
                  href={`/store/${store.id}`}
                  className="block w-full py-3 bg-white text-brand-black text-center font-medium rounded-lg hover:bg-white/90 transition-colors"
                >
                  지점 들어가기
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Create Store Modal */}
      {showCreateModal && (
        <CreateStoreModal onClose={() => setShowCreateModal(false)} />
      )}
    </>
  );
};

export default HomePage;
