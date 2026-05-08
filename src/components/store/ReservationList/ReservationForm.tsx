import React from "react";
import { GameStatus } from "@/types";

interface ReservationFormProps {
  gameStatus: GameStatus;
  newUserName: string;
  setNewUserName: (value: string) => void;
  arrivalTime: string;
  setArrivalTime: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ReservationForm: React.FC<ReservationFormProps> = ({
  gameStatus,
  newUserName,
  setNewUserName,
  arrivalTime,
  setArrivalTime,
  onSubmit,
}) => {
  return (
    <form onSubmit={onSubmit} className="flex flex-col sm:flex-row items-stretch gap-2">
      <div className="flex-grow">
        <textarea
          value={newUserName}
          onChange={(e) => setNewUserName(e.target.value)}
          className="w-full h-[42px] bg-white/10 border border-white/20 rounded-sm px-3 py-2.5 text-[11px] focus:outline-none focus:border-white/40 transition-colors placeholder:text-white/20 resize-none"
          placeholder="Names (comma/space/newline)"
          rows={1}
        />
      </div>
      <div className="sm:w-32">
        <input
          type="text"
          value={arrivalTime}
          onChange={(e) => setArrivalTime(e.target.value)}
          className="w-full h-[42px] bg-white/10 border border-white/20 rounded-sm px-3 py-2.5 text-[11px] focus:outline-none focus:border-white/40 transition-colors placeholder:text-white/20"
          placeholder="Time (현장)"
        />
      </div>
      <button
        type="submit"
        disabled={gameStatus === GameStatus.CLOSED}
        className={`px-6 h-[42px] font-black text-[10px] uppercase tracking-widest rounded-sm transition-all cursor-pointer ${
          gameStatus === GameStatus.CLOSED
            ? "bg-white/5 text-white/10 cursor-not-allowed"
            : "bg-white text-brand-black hover:bg-brand-silver shadow-lg shadow-white/5"
        }`}
      >
        Add
      </button>
    </form>
  );
};
