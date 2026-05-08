"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Header from "@/components/layout/Header";
import { useAppStore } from "@/lib/store/useAppStore";
import GameTypeManagement from "@/components/admin/GameTypeManagement";
import BuyInStatistics from "@/components/admin/BuyInStatistics";
import PaymentStatistics from "@/components/admin/PaymentStatistics";

const AdminPage: React.FC = () => {
  const params = useParams();
  const router = useRouter();
  const storeId = Number(params.id);

  const store = useAppStore((state) => state.getStoreById(storeId));
  const isManagerMode = useAppStore((state) => state.isManagerMode);

  const [startDate, setStartDate] = useState<string>(
    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  const handleStartDateChange = (newStartDate: string) => {
    setStartDate(newStartDate);
    // If end date is before new start date, adjust end date to match start date
    // Only validate if both are complete dates
    if (/^\d{4}-\d{2}-\d{2}$/.test(newStartDate) && /^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      if (newStartDate > endDate) {
        setEndDate(newStartDate);
      }
    }
  };

  const handleEndDateChange = (newEndDate: string) => {
    // Only validate if both are complete dates
    if (/^\d{4}-\d{2}-\d{2}$/.test(newEndDate) && /^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      // Only allow end date to be set if it's not before start date
      if (newEndDate >= startDate) {
        setEndDate(newEndDate);
      }
    } else {
      // Allow partial input
      setEndDate(newEndDate);
    }
  };

  // Redirect if not in manager mode
  if (!isManagerMode) {
    router.push(`/store/${storeId}`);
    return null;
  }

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

  return (
    <>
      <Header />
      <main className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push(`/store/${storeId}`)}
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
            Back to Store
          </button>
          <h1 className="text-3xl font-black uppercase italic mb-2">
            {store.name} - 관리자 페이지
          </h1>
          <p className="text-text-secondary text-sm">{store.location}</p>
        </div>

        {/* Game Type Management */}
        <GameTypeManagement store={store} />

        {/* Date Range Filter */}
        <div className="card p-6 my-6">
          <div className="flex flex-col lg:flex-row lg:items-end gap-6">
            <div className="flex-shrink-0 lg:w-auto">
              <h3 className="text-lg font-bold mb-4">통계 기간 설정</h3>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="space-y-2 min-w-[200px]">
                  <label htmlFor="start-date-input" className="text-sm font-semibold text-white/90 block">
                    시작일
                  </label>
                  <div className="relative group">
                    <input
                      id="start-date-input"
                      type="text"
                      value={startDate}
                      onChange={(e) => {
                        const value = e.target.value;
                        // Allow YYYY-MM-DD format
                        if (/^\d{0,4}(-\d{0,2}(-\d{0,2})?)?$/.test(value) || value === '') {
                          handleStartDateChange(value);
                        }
                      }}
                      onBlur={(e) => {
                        // Validate on blur
                        const value = e.target.value;
                        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                          // Reset to previous valid value if invalid
                          e.target.value = startDate;
                        }
                      }}
                      placeholder="YYYY-MM-DD"
                      maxLength={10}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 pr-12 text-sm hover:bg-white/10 hover:border-white/20 focus:outline-none focus:border-white/40 focus:bg-white/10 transition-all"
                    />
                    <input
                      id="start-date-picker"
                      type="date"
                      value={startDate}
                      onChange={(e) => handleStartDateChange(e.target.value)}
                      className="hidden"
                    />
                    <div
                      onClick={() => (document.getElementById('start-date-picker') as HTMLInputElement)?.showPicker()}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer hover:bg-white/10 transition-colors"
                      title="달력으로 선택"
                    >
                      <svg
                        className="w-5 h-5 text-white/60 group-hover:text-white/80 transition-colors"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="flex items-end justify-center sm:pb-3">
                  <svg className="w-5 h-5 text-white/40 rotate-90 sm:rotate-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>

                <div className="space-y-2 min-w-[200px]">
                  <label htmlFor="end-date-input" className="text-sm font-semibold text-white/90 block">
                    종료일
                  </label>
                  <div className="relative group">
                    <input
                      id="end-date-input"
                      type="text"
                      value={endDate}
                      onChange={(e) => {
                        const value = e.target.value;
                        // Allow YYYY-MM-DD format
                        if (/^\d{0,4}(-\d{0,2}(-\d{0,2})?)?$/.test(value) || value === '') {
                          handleEndDateChange(value);
                        }
                      }}
                      onBlur={(e) => {
                        // Validate on blur
                        const value = e.target.value;
                        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                          // Reset to previous valid value if invalid
                          e.target.value = endDate;
                        }
                      }}
                      placeholder="YYYY-MM-DD"
                      maxLength={10}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 pr-12 text-sm hover:bg-white/10 hover:border-white/20 focus:outline-none focus:border-white/40 focus:bg-white/10 transition-all"
                    />
                    <input
                      id="end-date-picker"
                      type="date"
                      value={endDate}
                      min={startDate}
                      onChange={(e) => handleEndDateChange(e.target.value)}
                      className="hidden"
                    />
                    <div
                      onClick={() => (document.getElementById('end-date-picker') as HTMLInputElement)?.showPicker()}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer hover:bg-white/10 transition-colors"
                      title="달력으로 선택"
                    >
                      <svg
                        className="w-5 h-5 text-white/60 group-hover:text-white/80 transition-colors"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-white/50 mt-3">
                💡 날짜를 직접 입력하거나 달력 아이콘을 클릭하세요
              </p>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <BuyInStatistics
            store={store}
            startDate={startDate}
            endDate={endDate}
          />
          <PaymentStatistics
            store={store}
            startDate={startDate}
            endDate={endDate}
          />
        </div>
      </main>
    </>
  );
};

export default AdminPage;
