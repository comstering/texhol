"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import Header from "@/components/layout/Header";
import type { Store, GameSession } from "@/lib/graphql/types";

const GET_STORE_WITH_GAME_SESSIONS = gql`
  query GetStoreWithGameSessions($storeId: ID!) {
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
    gameSessionsByStore(storeId: $storeId, status: RECRUITING) {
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

const StoreDetailPage: React.FC = () => {
  const params = useParams();
  const router = useRouter();
  const storeId = params.id as string;

  const { data, loading, error } = useQuery<{
    store: Store;
    gameTypesByStore: any[];
    gameSessionsByStore: GameSession[];
  }>(GET_STORE_WITH_GAME_SESSIONS, {
    variables: { storeId },
    skip: !storeId,
  });

  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [showCreateGameModal, setShowCreateGameModal] = useState(false);

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-pulse">Loading store...</div>
        </div>
      </>
    );
  }

  if (error || !data?.store) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">
              {error ? 'Error loading store' : '매장을 찾을 수 없습니다'}
            </h2>
            {error && <p className="text-sm text-red-500 mb-4">{error.message}</p>}
            <button onClick={() => router.push("/")} className="btn-secondary cursor-pointer">
              메인으로 돌아가기
            </button>
          </div>
        </div>
      </>
    );
  }

  const { store, gameSessionsByStore } = data;
  const selectedGame = gameSessionsByStore.find((g) => g.id === selectedGameId);

  // Auto-select first game if none selected
  if (!selectedGameId && gameSessionsByStore.length > 0) {
    setSelectedGameId(gameSessionsByStore[0].id);
  }

  return (
    <>
      <Header />
      <main className="container mx-auto px-6 py-8">
        {/* Back Button + Store Name */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/")}
            className="px-4 py-2 bg-white/5 text-white/80 border border-white/10 font-bold text-sm uppercase tracking-widest rounded-sm hover:bg-white/10 hover:border-white/20 hover:text-white transition-all flex items-center gap-2 mb-6 cursor-pointer group"
          >
            <svg
              className="w-4 h-4 transition-transform group-hover:-translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Stores
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black uppercase italic">{store.name}</h1>
              <p className="text-text-secondary text-sm mt-1">{store.location}</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex gap-6">
          {/* Left: Game Detail */}
          <div className="flex-1 space-y-6">
            {selectedGame ? (
              <>
                <div className="card p-6">
                  <h2 className="text-2xl font-bold mb-2">
                    {selectedGame.gameType.name} - Session {selectedGame.session}
                  </h2>
                  <div className="flex gap-4 text-sm text-gray-400">
                    <span>Status: {selectedGame.status}</span>
                    <span>Created: {new Date(selectedGame.createdAt).toLocaleString('ko-KR')}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {/* TODO: ReservationList and ActivePlayersList GraphQL components */}
                  <div className="card p-4">
                    <h3 className="font-bold mb-2">예약 목록</h3>
                    <p className="text-sm text-gray-400">Coming soon with GraphQL</p>
                  </div>
                  <div className="card p-4">
                    <h3 className="font-bold mb-2">활성 플레이어</h3>
                    <p className="text-sm text-gray-400">Coming soon with GraphQL</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="card p-12 text-center">
                <p className="text-text-secondary">진행 중인 게임이 없습니다</p>
              </div>
            )}
          </div>

          {/* Right Sidebar: Active Games */}
          <div className="w-80 space-y-4">
            <div className="card p-4">
              <h3 className="font-bold mb-4">진행중인 게임</h3>
              <div className="space-y-2">
                {gameSessionsByStore.map((game) => (
                  <button
                    key={game.id}
                    onClick={() => setSelectedGameId(game.id)}
                    className={`w-full p-3 rounded-lg text-left transition-colors ${
                      selectedGameId === game.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-800 hover:bg-gray-700'
                    }`}
                  >
                    <div className="font-medium">
                      {game.gameType.name} #{game.session}
                    </div>
                    <div className="text-xs opacity-80 mt-1">{game.status}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default StoreDetailPage;
