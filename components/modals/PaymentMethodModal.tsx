"use client";

import { PaymentMethod } from "@/types";
import { getPaymentIcon, getPaymentLabel } from "@/lib/utils/game-stats";

interface PaymentMethodModalProps {
  onSelect: (method: PaymentMethod) => void;
  onClose: () => void;
}

export default function PaymentMethodModal({ onSelect, onClose }: PaymentMethodModalProps) {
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
                d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-bold uppercase tracking-wider italic">
            PLAYER REGISTRATION
          </h3>
          <p className="text-sm text-text-secondary mt-2">결제 수단을 선택해주세요</p>
        </div>

        {/* Payment Buttons */}
        <div className="space-y-3">
          {Object.values(PaymentMethod).map((method) => (
            <button
              key={method}
              onClick={() => onSelect(method)}
              className={
                method === PaymentMethod.CASH
                  ? "payment-cash"
                  : method === PaymentMethod.CARD
                  ? "payment-card"
                  : "payment-points"
              }
            >
              <span className="text-2xl">{getPaymentIcon(method)}</span>
              {getPaymentLabel(method)}
            </button>
          ))}
        </div>

        {/* Cancel */}
        <button
          onClick={onClose}
          className="w-full py-3 text-text-secondary hover:text-text-primary transition-colors uppercase tracking-wider text-sm font-medium"
        >
          CANCEL
        </button>
      </div>
    </div>
  );
}
