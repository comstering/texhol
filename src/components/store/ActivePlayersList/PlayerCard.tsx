import React from "react";
import { ActivePlayer, Player, GameEntryStatus } from "@/types";
import { PokerChipIcon } from "@/components/ui/IconComponents";
import { EditableName } from "../EditableName";

interface PlayerCardProps {
  activePlayer: ActivePlayer;
  player: Player;
  index: number;
  isManagerMode: boolean;
  onReBuyClick: () => void;
  onToggleStatus: () => void;
  onUpdateNickname: (newNickname: string) => void;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({
  activePlayer,
  player,
  index,
  isManagerMode,
  onReBuyClick,
  onToggleStatus,
  onUpdateNickname,
}) => {
  const isSitOut = activePlayer.status === GameEntryStatus.SIT_OUT;

  return (
    <div
      className={`flex flex-col p-5 border rounded-sm transition-all gap-5 ${
        isSitOut
          ? "bg-black/60 border-white/5 opacity-50"
          : "bg-white/[0.03] border-white/10 hover:border-white/30 hover:bg-white/[0.05]"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-4">
          <span className="text-[10px] font-mono text-white/20 mt-1">
            {(index + 1).toString().padStart(2, "0")}
          </span>
          <div>
            <EditableName
              name={player.nickname}
              onSave={onUpdateNickname}
              className={`text-lg font-black tracking-tight uppercase ${
                isSitOut ? "line-through text-white/40" : "text-white"
              }`}
              isAdmin={isManagerMode}
            />
            <div className="flex flex-col gap-2 mt-2">
              <div className="flex flex-wrap items-center gap-1">
                {activePlayer.registrationMethod && (
                  <span
                    className={`text-[7px] px-1.5 py-0.5 rounded-sm font-black border ${
                      activePlayer.registrationMethod === "CASH"
                        ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                        : activePlayer.registrationMethod === "CARD"
                        ? "bg-blue-500/20 border-blue-500/40 text-blue-400"
                        : "bg-purple-500/20 border-purple-500/40 text-purple-400"
                    }`}
                  >
                    {activePlayer.registrationMethod === "CASH"
                      ? "현"
                      : activePlayer.registrationMethod === "CARD"
                      ? "카"
                      : "포"}
                  </span>
                )}
                {activePlayer.reBuyHistory?.map((h, i) => (
                  <span
                    key={i}
                    className={`text-[7px] px-1.5 py-0.5 rounded-sm font-black border ${
                      h.method === "CASH"
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                        : h.method === "CARD"
                        ? "bg-blue-500/10 border-blue-500/20 text-blue-500"
                        : "bg-purple-500/10 border-purple-500/20 text-purple-500"
                    }`}
                  >
                    {h.method === "CASH" ? "현" : h.method === "CARD" ? "카" : "포"}
                  </span>
                ))}
                {isSitOut && (
                  <span className="text-[8px] px-2 py-0.5 bg-red-500/20 text-red-500 rounded-sm font-black uppercase tracking-wider border border-red-500/30 ml-1">
                    Sit Out
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end bg-white/5 p-3 rounded-sm border border-white/5 min-w-[70px]">
          <p className="text-[8px] font-mono text-white/30 uppercase mb-1 tracking-tighter">Re-buys</p>
          <p className={`text-2xl font-black ${activePlayer.reBuyCount > 0 ? "text-brand-silver" : "text-white/10"}`}>
            {activePlayer.reBuyCount}
          </p>
        </div>
      </div>

      {isManagerMode && (
        <div className="grid grid-cols-2 gap-3">
          {!isSitOut ? (
            <button
              onClick={onReBuyClick}
              className="flex items-center justify-center space-x-3 py-3.5 bg-white text-brand-black text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-brand-silver transition-all shadow-lg shadow-white/5 cursor-pointer"
            >
              <PokerChipIcon className="h-3.5 w-3.5" />
              <span>Re-buy</span>
            </button>
          ) : (
            <div className="flex items-center justify-center py-3.5 bg-white/5 border border-white/5 text-white/20 text-[10px] font-black uppercase tracking-widest rounded-sm cursor-not-allowed">
              Out of Game
            </div>
          )}
          <button
            onClick={onToggleStatus}
            className={`flex items-center justify-center py-3.5 text-[10px] font-black uppercase tracking-widest rounded-sm transition-all border cursor-pointer ${
              isSitOut
                ? "bg-green-600 border-green-500 text-white hover:bg-green-500 shadow-lg shadow-green-900/20"
                : "bg-red-600/10 text-red-500 border-red-500/20 hover:bg-red-600 hover:text-white"
            }`}
          >
            {isSitOut ? "Re-enter" : "Sit Out"}
          </button>
        </div>
      )}
    </div>
  );
};
