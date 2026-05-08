import React from "react";
import { GameStats as GameStatsType } from "@/types";

interface GameStatsProps {
  stats: GameStatsType;
}

export const GameStats: React.FC<GameStatsProps> = ({ stats }) => {
  return (
    <div className="flex space-x-8">
      <div className="text-center">
        <p className="text-[9px] font-mono text-white/30 uppercase mb-1">Entries</p>
        <p className="text-xl font-black text-white">{stats.entries}</p>
      </div>
      <div className="text-center">
        <p className="text-[9px] font-mono text-white/30 uppercase mb-1">Alive</p>
        <p className="text-xl font-black text-green-500">{stats.alive}</p>
      </div>
      <div className="text-center">
        <p className="text-[9px] font-mono text-white/30 uppercase mb-1">Waiting</p>
        <p className="text-xl font-black text-brand-silver">{stats.waiting}</p>
      </div>
    </div>
  );
};
