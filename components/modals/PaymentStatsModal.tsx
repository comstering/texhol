"use client";

import { Game } from "@/types";
import { calculatePaymentStats, getPaymentIcon } from "@/lib/utils/game-stats";

interface PaymentStatsModalProps {
  game: Game;
  onClose: () => void;
}

export default function PaymentStatsModal({ game, onClose }: PaymentStatsModalProps) {
  const stats = calculatePaymentStats(game);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="card p-8 max-w-md w-full mx-4 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="text-center">
          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-bold uppercase tracking-wider">결제 현황</h3>
          <p className="text-sm text-text-secondary mt-2">{game.name}</p>
        </div>

        {/* Stats */}
        <div className="space-y-4">
          <div className="p-4 bg-payment-cash/20 border border-payment-cash/30 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{getPaymentIcon("CASH" as any)}</span>
                <span className="font-medium">현금 결제</span>
              </div>
              <span className="text-2xl font-bold">{stats.cash}회</span>
            </div>
          </div>

          <div className="p-4 bg-payment-card/20 border border-payment-card/30 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{getPaymentIcon("CARD" as any)}</span>
                <span className="font-medium">카드 결제</span>
              </div>
              <span className="text-2xl font-bold">{stats.card}회</span>
            </div>
          </div>

          <div className="p-4 bg-payment-points/20 border border-payment-points/30 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{getPaymentIcon("POINTS" as any)}</span>
                <span className="font-medium">포인트 결제</span>
              </div>
              <span className="text-2xl font-bold">{stats.points}회</span>
            </div>
          </div>

          {/* Total */}
          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="text-text-secondary uppercase text-sm tracking-wider">
                총 결제 횟수
              </span>
              <span className="text-3xl font-bold">{stats.total}회</span>
            </div>
          </div>
        </div>

        {/* Close */}
        <button onClick={onClose} className="w-full btn-secondary">
          CLOSE
        </button>
      </div>
    </div>
  );
}
