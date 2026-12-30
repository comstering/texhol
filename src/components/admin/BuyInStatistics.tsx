"use client";

import { useMemo } from "react";
import { Store } from "@/types";

interface BuyInStatisticsProps {
  store: Store;
  startDate: string;
  endDate: string;
}

interface PlayerBuyInStats {
  playerId: string;
  nickname: string;
  initialBuyIn: number;
  reBuys: number;
  total: number;
}

export const BuyInStatistics: React.FC<BuyInStatisticsProps> = ({
  store,
  startDate,
  endDate,
}) => {
  const stats = useMemo(() => {
    const playerStatsMap = new Map<string, PlayerBuyInStats>();
    let totalInitial = 0;
    let totalReBuys = 0;

    // Parse date range
    const startTimestamp = new Date(startDate).getTime();
    const endTimestamp = new Date(endDate).getTime() + 24 * 60 * 60 * 1000 - 1; // End of day

    // Filter games within date range and aggregate buy-in data
    const filteredGames = store.activeGames.filter(
      (game) => game.createdAt >= startTimestamp && game.createdAt <= endTimestamp
    );

    filteredGames.forEach((game) => {
      game.activePlayers.forEach((activePlayer) => {
        const player = store.players.find((p) => p.id === activePlayer.playerId);
        if (!player) return;

        const existing = playerStatsMap.get(player.id) || {
          playerId: player.id,
          nickname: player.nickname,
          initialBuyIn: 0,
          reBuys: 0,
          total: 0,
        };

        existing.initialBuyIn += 1;
        existing.reBuys += activePlayer.reBuyCount;
        existing.total = existing.initialBuyIn + existing.reBuys;

        playerStatsMap.set(player.id, existing);

        totalInitial += 1;
        totalReBuys += activePlayer.reBuyCount;
      });
    });

    const playerStats = Array.from(playerStatsMap.values()).sort(
      (a, b) => b.total - a.total
    );

    return {
      totalInitial,
      totalReBuys,
      totalBuyIns: totalInitial + totalReBuys,
      playerStats,
    };
  }, [store.activeGames, store.players, startDate, endDate]);

  return (
    <div className="card p-6">
      <h2 className="text-xl font-bold mb-4">Buy-In 통계</h2>

      {/* Overall Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <p className="text-xs text-text-secondary mb-1">총 Buy-In</p>
          <p className="text-2xl font-bold text-success">
            {stats.totalBuyIns}
          </p>
        </div>
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <p className="text-xs text-text-secondary mb-1">초기 Buy-In</p>
          <p className="text-2xl font-bold text-info">{stats.totalInitial}</p>
        </div>
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <p className="text-xs text-text-secondary mb-1">Re-Buy</p>
          <p className="text-2xl font-bold text-warning">
            {stats.totalReBuys}
          </p>
        </div>
      </div>

      {/* Player Rankings */}
      <div>
        <h3 className="text-sm font-semibold text-text-secondary mb-3">
          플레이어별 Buy-In 순위
        </h3>
        {stats.playerStats.length === 0 ? (
          <p className="text-text-secondary text-sm">데이터가 없습니다.</p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar">
            {stats.playerStats.map((player, index) => (
              <div
                key={player.playerId}
                className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3 border border-white/10"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-text-secondary w-6">
                    #{index + 1}
                  </span>
                  <span className="font-semibold">{player.nickname}</span>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="text-right">
                    <p className="text-xs text-text-secondary">초기</p>
                    <p className="font-semibold text-info">
                      {player.initialBuyIn}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-text-secondary">리바이</p>
                    <p className="font-semibold text-warning">
                      {player.reBuys}
                    </p>
                  </div>
                  <div className="text-right min-w-[60px]">
                    <p className="text-xs text-text-secondary">합계</p>
                    <p className="font-bold text-success text-lg">
                      {player.total}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BuyInStatistics;
