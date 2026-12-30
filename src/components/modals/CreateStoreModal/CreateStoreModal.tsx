"use client";

import { ScheduleType } from "@/types";
import Image from "next/image";
import { useCreateStoreModal } from "./useCreateStoreModal";

interface CreateStoreModalProps {
  onClose: () => void;
}

const WEEKDAY_NAMES = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

export const CreateStoreModal: React.FC<CreateStoreModalProps> = ({ onClose }) => {
  const {
    name,
    setName,
    location,
    setLocation,
    address,
    setAddress,
    imagePreview,
    gameTypes,
    newGameTypeName,
    setNewGameTypeName,
    scheduleType,
    setScheduleType,
    dayOfWeek,
    setDayOfWeek,
    description,
    setDescription,
    handleAddGameType,
    handleRemoveGameType,
    handleImageUpload,
    handleRemoveImage,
    handleSubmit,
    isSubmitting,
    fileInputRef,
  } = useCreateStoreModal(onClose);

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
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a1a1a] border border-white/20 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto custom-scrollbar shadow-2xl">
        <div className="sticky top-0 bg-[#1a1a1a] border-b border-white/20 p-6 z-10">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black uppercase italic">새 지점 추가</h2>
            <button
              onClick={onClose}
              className="text-white/60 hover:text-white transition-colors cursor-pointer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Store Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold border-b border-white/10 pb-2">지점 정보</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-white/90 mb-2">
                  지점명 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="예: 강남점"
                  className="w-full bg-bg-tertiary border border-white/10 rounded px-4 py-3 text-sm focus:outline-none focus:border-white/30 hover:border-white/20 transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/90 mb-2">
                  지역 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="예: 서울 강남구"
                  className="w-full bg-bg-tertiary border border-white/10 rounded px-4 py-3 text-sm focus:outline-none focus:border-white/30 hover:border-white/20 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-white/90 mb-2">주소</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="예: 서울 강남구 테헤란로 123"
                className="w-full bg-bg-tertiary border border-white/10 rounded px-4 py-3 text-sm focus:outline-none focus:border-white/30 hover:border-white/20 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-white/90 mb-2">지점 이미지</label>

              {imagePreview ? (
                <div className="space-y-3">
                  <div className="relative w-full h-48 rounded-lg overflow-hidden border border-white/20">
                    <Image
                      src={imagePreview}
                      alt="Preview"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="w-full px-4 py-2 bg-red-600/20 text-red-400 border border-red-500/30 rounded text-sm font-bold hover:bg-red-600/30 transition-colors cursor-pointer"
                  >
                    이미지 제거
                  </button>
                </div>
              ) : (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="block w-full bg-bg-tertiary border-2 border-dashed border-white/20 rounded-lg p-8 text-center hover:border-white/40 hover:bg-bg-tertiary/80 transition-all cursor-pointer group"
                  >
                    <svg
                      className="w-12 h-12 mx-auto mb-3 text-white/40 group-hover:text-white/60 transition-colors"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <p className="text-sm font-semibold text-white/80 mb-1">
                      클릭하여 이미지 업로드
                    </p>
                    <p className="text-xs text-white/50">
                      JPG, PNG, GIF (최대 5MB)
                    </p>
                  </label>
                </div>
              )}
              <p className="text-xs text-white/50 mt-2">이미지를 선택하지 않으면 기본 이미지가 사용됩니다</p>
            </div>
          </div>

          {/* Game Types */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold border-b border-white/10 pb-2">게임 종류 설정</h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Current Game Types */}
              <div>
                <h4 className="text-sm font-semibold text-white/80 mb-3">추가된 게임 종류</h4>
                {gameTypes.length === 0 ? (
                  <p className="text-text-secondary text-sm bg-white/5 rounded-lg p-4 border border-dashed border-white/10">
                    아직 추가된 게임 종류가 없습니다.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                    {gameTypes.map((gameType) => (
                      <div
                        key={gameType.name}
                        className="bg-white/5 rounded-lg px-4 py-3 border border-white/10 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-bold">{gameType.name}</span>
                          <span className="text-sm text-text-secondary">
                            {getScheduleLabel(gameType.scheduleType, gameType.dayOfWeek)}
                          </span>
                          {gameType.description && (
                            <span className="text-xs text-text-secondary opacity-70">
                              {gameType.description}
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => handleRemoveGameType(gameType.name)}
                          className="text-red-500 hover:text-red-400 transition-colors p-1 cursor-pointer"
                          title="삭제"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Game Type Form */}
              <div>
                <h4 className="text-sm font-semibold text-white/80 mb-3">게임 종류 추가</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-text-secondary mb-1">게임 이름</label>
                    <input
                      type="text"
                      value={newGameTypeName}
                      onChange={(e) => setNewGameTypeName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                          handleAddGameType();
                        }
                      }}
                      placeholder="예: 데일리, 주간토너먼트"
                      className="w-full bg-bg-tertiary border border-white/10 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/30"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-text-secondary mb-1">갱신 주기</label>
                    <select
                      value={scheduleType}
                      onChange={(e) => setScheduleType(e.target.value as ScheduleType)}
                      className="w-full bg-bg-tertiary border border-white/10 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/30"
                    >
                      <option value="DAILY">매일</option>
                      <option value="WEEKLY">매주</option>
                      <option value="MONTHLY">매월</option>
                      <option value="CUSTOM">커스텀</option>
                    </select>
                  </div>

                  {scheduleType === "WEEKLY" && (
                    <div>
                      <label className="block text-xs text-text-secondary mb-1">요일 선택</label>
                      <select
                        value={dayOfWeek}
                        onChange={(e) => setDayOfWeek(Number(e.target.value))}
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
                    <label className="block text-xs text-text-secondary mb-1">설명 (선택)</label>
                    <input
                      type="text"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="예: 매일 저녁 8시 시작"
                      className="w-full bg-bg-tertiary border border-white/10 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/30"
                    />
                  </div>

                  <button
                    onClick={handleAddGameType}
                    disabled={!newGameTypeName.trim()}
                    className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded text-sm font-bold uppercase tracking-widest hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    게임 종류 추가
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-[#1a1a1a] border-t border-white/20 p-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-white/5 text-white/60 border border-white/10 font-black text-sm uppercase tracking-widest rounded-sm hover:bg-white/10 hover:text-white transition-all cursor-pointer"
          >
            취소
          </button>
          <button
            onClick={handleSubmit}
            disabled={!name.trim() || !location.trim() || isSubmitting}
            className="px-6 py-3 bg-white text-brand-black font-black text-sm uppercase tracking-widest rounded-sm hover:bg-brand-silver transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? "저장 중..." : "지점 추가"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateStoreModal;
