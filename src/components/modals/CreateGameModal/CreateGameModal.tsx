"use client";

import React from "react";
import { Store } from "@/types";
import { useCreateGameModal } from "./useCreateGameModal";

interface CreateGameModalProps {
  store: Store;
  onClose: () => void;
}

export const CreateGameModal: React.FC<CreateGameModalProps> = ({ store, onClose }) => {
  const { gameType, setGameType, session, setSession, handleSubmit } = useCreateGameModal(
    store,
    onClose
  );

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="card p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">새 게임 추가</h3>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Game Type */}
          <div>
            <label className="block text-sm font-semibold mb-2">게임 종류</label>
            {store.gameTypes.length === 0 ? (
              <p className="text-sm text-text-secondary">
                먼저 관리자 페이지에서 게임 종류를 추가해주세요.
              </p>
            ) : (
              <select
                value={gameType}
                onChange={(e) => setGameType(e.target.value)}
                className="w-full bg-bg-tertiary border border-white/10 rounded px-4 py-2 text-sm focus:outline-none focus:border-white/30"
                required
              >
                {store.gameTypes.map((gt) => (
                  <option key={gt.name} value={gt.name}>
                    {gt.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Session */}
          <div>
            <label className="block text-sm font-semibold mb-2">회차</label>
            <input
              type="number"
              value={session}
              onChange={(e) => setSession(Number(e.target.value))}
              min={1}
              className="w-full bg-bg-tertiary border border-white/10 rounded px-4 py-2 text-sm focus:outline-none focus:border-white/30"
              required
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 btn-secondary cursor-pointer">
              취소
            </button>
            <button
              type="submit"
              className="flex-1 btn-primary cursor-pointer"
              disabled={store.gameTypes.length === 0}
            >
              게임 추가
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateGameModal;
