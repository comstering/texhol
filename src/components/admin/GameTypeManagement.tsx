"use client";

import { useState } from "react";
import { Store, ScheduleType, GameType } from "@/types";
import { useAppStore } from "@/lib/store/useAppStore";

interface GameTypeManagementProps {
  store: Store;
}

const WEEKDAY_NAMES = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

export const GameTypeManagement: React.FC<GameTypeManagementProps> = ({ store }) => {
  const [newGameType, setNewGameType] = useState("");
  const [scheduleType, setScheduleType] = useState<ScheduleType>("DAILY");
  const [dayOfWeek, setDayOfWeek] = useState<number>(0);
  const [description, setDescription] = useState("");
  const [editingGameType, setEditingGameType] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editScheduleType, setEditScheduleType] = useState<ScheduleType>("DAILY");
  const [editDayOfWeek, setEditDayOfWeek] = useState<number>(0);
  const [editDescription, setEditDescription] = useState("");

  const addGameType = useAppStore((state) => state.addGameType);
  const updateGameType = useAppStore((state) => state.updateGameType);
  const removeGameType = useAppStore((state) => state.removeGameType);

  const handleAddGameType = () => {
    if (!newGameType.trim()) return;

    if (store.gameTypes.some((gt) => gt.name === newGameType.trim())) {
      alert("이미 존재하는 게임 종류입니다.");
      return;
    }

    addGameType(store.id, {
      name: newGameType.trim(),
      scheduleType,
      dayOfWeek: scheduleType === "WEEKLY" ? dayOfWeek : undefined,
      description: description.trim() || undefined,
    });

    setNewGameType("");
    setScheduleType("DAILY");
    setDayOfWeek(0);
    setDescription("");
  };

  const handleRemoveGameType = (gameTypeName: string) => {
    if (confirm(`"${gameTypeName}" 게임 종류를 삭제하시겠습니까?`)) {
      removeGameType(store.id, gameTypeName);
    }
  };

  const handleStartEdit = (gameType: GameType) => {
    setEditingGameType(gameType.name);
    setEditName(gameType.name);
    setEditScheduleType(gameType.scheduleType);
    setEditDayOfWeek(gameType.dayOfWeek ?? 0);
    setEditDescription(gameType.description ?? "");
  };

  const handleCancelEdit = () => {
    setEditingGameType(null);
    setEditName("");
    setEditScheduleType("DAILY");
    setEditDayOfWeek(0);
    setEditDescription("");
  };

  const handleSaveEdit = (oldName: string) => {
    if (!editName.trim()) {
      alert("게임 이름을 입력해주세요.");
      return;
    }

    // Check for duplicate name (except the current one)
    if (editName !== oldName && store.gameTypes.some((gt) => gt.name === editName.trim())) {
      alert("이미 존재하는 게임 종류 이름입니다.");
      return;
    }

    updateGameType(store.id, oldName, {
      name: editName.trim(),
      scheduleType: editScheduleType,
      dayOfWeek: editScheduleType === "WEEKLY" ? editDayOfWeek : undefined,
      description: editDescription.trim() || undefined,
    });

    handleCancelEdit();
  };

  const getScheduleLabel = (scheduleType: ScheduleType, dayOfWeek?: number) => {
    switch (scheduleType) {
      case "DAILY":
        return "매일";
      case "WEEKLY":
        return `매주 ${WEEKDAY_NAMES[dayOfWeek ?? 0]}`;
      case "MONTHLY":
        return "매월";
      case "CUSTOM":
        return "커스텀";
      default:
        return scheduleType;
    }
  };

  return (
    <div className="card p-6">
      <h2 className="text-xl font-bold mb-6">게임 종류 관리</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Game Types */}
        <div>
          <h3 className="text-sm font-semibold text-text-secondary mb-3">
            현재 게임 종류
          </h3>
          {store.gameTypes.length === 0 ? (
            <p className="text-text-secondary text-sm">
              등록된 게임 종류가 없습니다.
            </p>
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
            {store.gameTypes.map((gameType) => (
              <div
                key={gameType.name}
                className="bg-white/5 rounded-lg px-4 py-3 border border-white/10"
              >
                {editingGameType === gameType.name ? (
                  // Edit Mode
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-text-secondary mb-1">게임 이름</label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full bg-bg-tertiary border border-white/10 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/30"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-text-secondary mb-1">갱신 주기</label>
                        <select
                          value={editScheduleType}
                          onChange={(e) => setEditScheduleType(e.target.value as ScheduleType)}
                          className="w-full bg-bg-tertiary border border-white/10 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/30"
                        >
                          <option value="DAILY">매일</option>
                          <option value="WEEKLY">매주</option>
                          <option value="MONTHLY">매월</option>
                          <option value="CUSTOM">커스텀</option>
                        </select>
                      </div>
                    </div>
                    {editScheduleType === "WEEKLY" && (
                      <div>
                        <label className="block text-xs text-text-secondary mb-1">요일 선택</label>
                        <select
                          value={editDayOfWeek}
                          onChange={(e) => setEditDayOfWeek(Number(e.target.value))}
                          className="w-full bg-bg-tertiary border border-white/10 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/30"
                        >
                          {WEEKDAY_NAMES.map((day, index) => (
                            <option key={index} value={index}>
                              {day}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div>
                      <label className="block text-xs text-text-secondary mb-1">설명</label>
                      <input
                        type="text"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full bg-bg-tertiary border border-white/10 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/30"
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={handleCancelEdit}
                        className="px-4 py-2 bg-white/5 text-white/60 border border-white/10 rounded text-xs hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        취소
                      </button>
                      <button
                        onClick={() => handleSaveEdit(gameType.name)}
                        className="px-4 py-2 bg-green-600 text-white rounded text-xs hover:bg-green-500 transition-colors cursor-pointer"
                      >
                        저장
                      </button>
                    </div>
                  </div>
                ) : (
                  // Display Mode
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-lg">{gameType.name}</span>
                      <span className="text-sm text-text-secondary">
                        {getScheduleLabel(gameType.scheduleType, gameType.dayOfWeek)}
                      </span>
                      {gameType.description && (
                        <span className="text-xs text-text-secondary opacity-70">
                          {gameType.description}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleStartEdit(gameType)}
                        className="text-info hover:text-blue-400 transition-colors p-1 cursor-pointer"
                        title="수정"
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
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleRemoveGameType(gameType.name)}
                        className="text-danger hover:text-red-400 transition-colors p-1 cursor-pointer"
                        title="삭제"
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
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            </div>
          )}
        </div>

        {/* Add New Game Type */}
        <div>
          <h3 className="text-sm font-semibold text-text-secondary mb-3">
            새 게임 종류 추가
          </h3>
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-text-secondary mb-1">게임 이름</label>
              <input
                type="text"
                value={newGameType}
                onChange={(e) => setNewGameType(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                    handleAddGameType();
                  }
                }}
                placeholder="예: 데일리, 주간토너먼트"
                className="w-full bg-bg-tertiary border border-white/10 rounded px-4 py-2 text-sm focus:outline-none focus:border-white/30"
              />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">갱신 주기</label>
              <select
                value={scheduleType}
                onChange={(e) => setScheduleType(e.target.value as ScheduleType)}
                className="w-full bg-bg-tertiary border border-white/10 rounded px-4 py-2 text-sm focus:outline-none focus:border-white/30"
              >
                <option value="DAILY">매일</option>
                <option value="WEEKLY">매주</option>
                <option value="MONTHLY">매월</option>
                <option value="CUSTOM">커스텀</option>
              </select>
            </div>
          </div>
          {scheduleType === "WEEKLY" && (
            <div>
              <label className="block text-xs text-text-secondary mb-1">요일 선택</label>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(Number(e.target.value))}
                className="w-full bg-bg-tertiary border border-white/10 rounded px-4 py-2 text-sm focus:outline-none focus:border-white/30"
              >
                {WEEKDAY_NAMES.map((day, index) => (
                  <option key={index} value={index}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs text-text-secondary mb-1">설명 (선택)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="예: 매일 저녁 8시 시작"
              className="w-full bg-bg-tertiary border border-white/10 rounded px-4 py-2 text-sm focus:outline-none focus:border-white/30"
            />
          </div>
          <button
            onClick={handleAddGameType}
            className="w-full btn-primary cursor-pointer"
            disabled={!newGameType.trim()}
          >
            게임 종류 추가
          </button>
        </div>
        </div>
      </div>
    </div>
  );
};

export default GameTypeManagement;
