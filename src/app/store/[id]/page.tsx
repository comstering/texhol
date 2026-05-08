"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Header from "@/components/layout/Header";
import { useAppStore } from "@/lib/store/useAppStore";
import GameHeader from "@/components/store/GameHeader";
import { ReservationList } from "@/components/store/ReservationList";
import { ActivePlayersList } from "@/components/store/ActivePlayersList";
import ActiveGamesSidebar from "@/components/store/ActiveGamesSidebar";
import CreateGameModal from "@/components/modals/CreateGameModal";

const StoreDetailPage: React.FC = () => {
  const params = useParams();
  const router = useRouter();
  const storeId = Number(params.id);

  const store = useAppStore((state) => state.getStoreById(storeId));
  const isManagerMode = useAppStore((state) => state.isManagerMode);
  const dailyClose = useAppStore((state) => state.dailyClose);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(
    store?.activeGames[0]?.id || null
  );
  const [showCreateGameModal, setShowCreateGameModal] = useState(false);

  const handleDailyClose = () => {
    if (confirm("Daily Close를 실행하시겠습니까?\n\n모든 현재 게임이 종료되고, 게임 종류 스케줄에 맞춰 새로운 게임이 생성됩니다.")) {
      dailyClose(storeId);
      // After daily close, select the first new game if available
      const updatedStore = useAppStore.getState().getStoreById(storeId);
      setSelectedGameId(updatedStore?.activeGames[0]?.id || null);
    }
  };

  if (!store) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">매장을 찾을 수 없습니다</h2>
            <button onClick={() => router.push("/")} className="btn-secondary cursor-pointer">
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
            {isManagerMode && (
              <div className="flex gap-3">
                <button
                  onClick={handleDailyClose}
                  className="px-6 py-3 bg-red-600 text-white font-black text-sm uppercase tracking-widest rounded-sm hover:bg-red-500 transition-all shadow-lg flex items-center gap-2 cursor-pointer"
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
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                  Daily Close
                </button>
                <button
                  onClick={() => router.push(`/store/${storeId}/admin`)}
                  className="btn-primary flex items-center gap-2 cursor-pointer"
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
                      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  관리자 페이지
                </button>
              </div>
            )}
          </div>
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
            gameTypes={store.gameTypes}
            selectedGameId={selectedGameId}
            onGameSelect={setSelectedGameId}
            actionButton={
              isManagerMode ? (
                <button
                  onClick={() => setShowCreateGameModal(true)}
                  className="w-full btn-primary flex items-center justify-center gap-2 text-sm py-2 cursor-pointer"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  게임 추가
                </button>
              ) : undefined
            }
          />
        </div>
      </main>

      {/* Create Game Modal */}
      {showCreateGameModal && (
        <CreateGameModal
          store={store}
          onClose={() => setShowCreateGameModal(false)}
        />
      )}
    </>
  );
};

export default StoreDetailPage;
