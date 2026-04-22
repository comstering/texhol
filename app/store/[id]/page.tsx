"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Header from "@/components/layout/Header";
import { useAppStore } from "@/lib/store/useAppStore";
import GameHeader from "@/components/store/GameHeader";
import ReservationList from "@/components/store/ReservationList";
import ActivePlayersList from "@/components/store/ActivePlayersList";
import ActiveGamesSidebar from "@/components/store/ActiveGamesSidebar";

export default function StoreDetailPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = Number(params.id);

  const store = useAppStore((state) => state.getStoreById(storeId));
  const [selectedGameId, setSelectedGameId] = useState<string | null>(
    store?.activeGames[0]?.id || null
  );

  if (!store) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">매장을 찾을 수 없습니다</h2>
            <button onClick={() => router.push("/")} className="btn-secondary">
              메인으로 돌아가기
            </button>
          </div>
        </div>
      </>
    );
  }

  const selectedGame = store.activeGames.find((g) => g.id === selectedGameId);

  return (
    <>
      <Header />
      <main className="container mx-auto px-6 py-8">
        {/* Back Button + Store Name */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/")}
            className="text-text-secondary hover:text-text-primary flex items-center gap-2 mb-4 transition-colors"
          >
            <svg
              className="w-5 h-5"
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
            BACK
          </button>
          <h1 className="text-3xl font-black uppercase italic">{store.name}</h1>
          <p className="text-text-secondary text-sm mt-1">{store.location}</p>
        </div>

        {/* Main Content */}
        <div className="flex gap-6">
          {/* Left: Game Detail */}
          <div className="flex-1 space-y-6">
            {selectedGame ? (
              <>
                <GameHeader game={selectedGame} storeId={storeId} />

                <div className="grid grid-cols-2 gap-6">
                  <ReservationList
                    game={selectedGame}
                    storeId={storeId}
                  />
                  <ActivePlayersList
                    game={selectedGame}
                    storeId={storeId}
                  />
                </div>
              </>
            ) : (
              <div className="card p-12 text-center">
                <p className="text-text-secondary">진행 중인 게임이 없습니다</p>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <ActiveGamesSidebar
            games={store.activeGames}
            selectedGameId={selectedGameId}
            onGameSelect={setSelectedGameId}
          />
        </div>
      </main>
    </>
  );
}
