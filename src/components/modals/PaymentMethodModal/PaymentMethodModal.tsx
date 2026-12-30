"use client";

import React from "react";
import { PaymentMethod } from "@/types";
import { PokerChipIcon } from "@/components/ui/IconComponents";

interface PaymentMethodModalProps {
  title: string;
  onSelect: (method: PaymentMethod) => void;
  onClose: () => void;
}

const PAYMENT_METHODS: { label: string; value: PaymentMethod; color: string }[] = [
  { label: "현금", value: "CASH", color: "bg-emerald-600 hover:bg-emerald-500" },
  { label: "카드", value: "CARD", color: "bg-blue-600 hover:bg-blue-500" },
  { label: "매장포인트", value: "POINTS", color: "bg-purple-600 hover:bg-purple-500" },
];

export const PaymentMethodModal: React.FC<PaymentMethodModalProps> = ({
  title,
  onSelect,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="glass-card w-full max-w-sm p-8 border-white/20 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="p-3 bg-white/5 rounded-full mb-4">
            <PokerChipIcon className="h-8 w-8 text-brand-silver" />
          </div>
          <h3 className="text-lg font-black uppercase tracking-widest italic">{title}</h3>
          <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-2">
            결제 수단을 선택해주세요
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {PAYMENT_METHODS.map((m) => (
            <button
              key={m.value}
              onClick={() => onSelect(m.value)}
              className={`w-full py-4 rounded-sm font-black text-[11px] uppercase tracking-[0.2em] text-white transition-all shadow-lg cursor-pointer ${m.color}`}
            >
              {m.label}
            </button>
          ))}
          <button
            onClick={onClose}
            className="w-full py-3 mt-4 border border-white/10 text-white/40 font-black text-[10px] uppercase tracking-widest rounded-sm hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodModal;
