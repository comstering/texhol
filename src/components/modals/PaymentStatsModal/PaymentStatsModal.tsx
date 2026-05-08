"use client";

import React from "react";
import { Game } from "@/types";
import { calculatePaymentStats } from "@/lib/utils/game-stats";
import { PokerChipIcon } from "@/components/ui/IconComponents";

interface PaymentStatsModalProps {
  game: Game;
  onClose: () => void;
}

export const PaymentStatsModal: React.FC<PaymentStatsModalProps> = ({ game, onClose }) => {
  const stats = calculatePaymentStats(game);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="glass-card w-full max-w-sm p-8 border-white/20 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="p-3 bg-white/5 rounded-full mb-4">
            <PokerChipIcon className="h-8 w-8 text-brand-silver" />
          </div>
          <h3 className="text-lg font-black uppercase tracking-widest italic">결제 현황</h3>
          <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-2">
            {game.type} {game.session}부
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            <div className="flex justify-between items-center p-4 bg-emerald-600/10 border border-emerald-500/20 rounded-sm">
              <span className="text-[11px] font-black uppercase tracking-widest text-emerald-500">
                현금 결제
              </span>
              <span className="text-xl font-black text-white">{stats.cash}회</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-blue-600/10 border border-blue-500/20 rounded-sm">
              <span className="text-[11px] font-black uppercase tracking-widest text-blue-500">
                카드 결제
              </span>
              <span className="text-xl font-black text-white">{stats.card}회</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-purple-600/10 border border-purple-500/20 rounded-sm">
              <span className="text-[11px] font-black uppercase tracking-widest text-purple-500">
                포인트 결제
              </span>
              <span className="text-xl font-black text-white">{stats.points}회</span>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-between items-center">
            <span className="text-[11px] font-black uppercase tracking-widest text-white/40">
              총 결제 횟수
            </span>
            <span className="text-2xl font-black text-white italic">{stats.total}회</span>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 mt-6 bg-white text-brand-black font-black text-[10px] uppercase tracking-widest rounded-sm hover:bg-brand-silver transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentStatsModal;
