import React from "react";
import { Reservation, Player, ReservationStatus } from "@/types";
import { EditableName } from "../EditableName";
import { EditableText } from "../EditableText";

interface ReservationItemProps {
  reservation: Reservation;
  player: Player;
  index: number;
  isManagerMode: boolean;
  onRegisterClick: () => void;
  onCancelClick: () => void;
  onUpdateNickname: (newNickname: string) => void;
  onUpdateTime: (newTime: string) => void;
}

export const ReservationItem: React.FC<ReservationItemProps> = ({
  reservation,
  player,
  index,
  isManagerMode,
  onRegisterClick,
  onCancelClick,
  onUpdateNickname,
  onUpdateTime,
}) => {
  const isRegistered = reservation.status === ReservationStatus.REGISTERED;
  const isCancelled = reservation.status === ReservationStatus.CANCELLED;

  return (
    <div
      className={`flex items-center justify-between p-4 rounded-sm border transition-all group ${
        isCancelled
          ? "bg-red-500/5 border-red-500/20 opacity-40"
          : isRegistered
          ? "bg-green-500/5 border-green-500/20 opacity-80"
          : "bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10"
      }`}
    >
      <div className="flex items-center space-x-4">
        <span className="text-[10px] font-mono text-white/20">
          {(index + 1).toString().padStart(2, "0")}
        </span>
        <div>
          <div className="flex items-center space-x-2">
            <EditableName
              name={player.nickname}
              onSave={onUpdateNickname}
              className="text-sm font-black tracking-tight uppercase"
              isAdmin={isManagerMode}
            />
            {isRegistered && (
              <span className="text-[8px] px-1.5 py-0.5 bg-green-500 text-white font-black uppercase rounded-sm">
                Registered
              </span>
            )}
            {isCancelled && (
              <span className="text-[8px] px-1.5 py-0.5 bg-red-500 text-white font-black uppercase rounded-sm">
                Cancelled
              </span>
            )}
          </div>
          <EditableText
            text={reservation.arrivalTime}
            onSave={onUpdateTime}
            className="text-[10px] text-white/30 font-mono mt-0.5"
            isAdmin={isManagerMode}
            placeholder="예: 20:30, 현장"
          />
        </div>
      </div>
      <div className="flex items-center space-x-3">
        {reservation.status === ReservationStatus.WAITING ? (
          <>
            {isManagerMode && (
              <>
                <button
                  onClick={onRegisterClick}
                  className="px-4 py-2 bg-white text-brand-black text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-brand-silver transition-all shadow-md cursor-pointer"
                >
                  Register
                </button>
                <button
                  onClick={onCancelClick}
                  className="p-2 text-white/20 hover:text-red-500 hover:bg-red-500/10 rounded-sm transition-all cursor-pointer"
                  title="Cancel Reservation"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </>
            )}
          </>
        ) : isRegistered ? (
          <div className="flex items-center space-x-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-sm">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[9px] font-black text-green-500 uppercase tracking-widest">In Game</span>
          </div>
        ) : null}
      </div>
    </div>
  );
};
