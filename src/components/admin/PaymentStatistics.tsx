"use client";

import { useMemo } from "react";
import { Store, PaymentMethod } from "@/types";

interface PaymentStatisticsProps {
  store: Store;
  startDate: string;
  endDate: string;
}

interface PaymentStats {
  cash: number;
  card: number;
  points: number;
  total: number;
}

export const PaymentStatistics: React.FC<PaymentStatisticsProps> = ({
  store,
  startDate,
  endDate,
}) => {
  const stats = useMemo(() => {
    const result: PaymentStats = {
      cash: 0,
      card: 0,
      points: 0,
      total: 0,
    };

    // Parse date range
    const startTimestamp = new Date(startDate).getTime();
    const endTimestamp = new Date(endDate).getTime() + 24 * 60 * 60 * 1000 - 1; // End of day

    // Filter games within date range and aggregate payment data
    const filteredGames = store.activeGames.filter(
      (game) => game.createdAt >= startTimestamp && game.createdAt <= endTimestamp
    );

    filteredGames.forEach((game) => {
      game.activePlayers.forEach((player) => {
        // Count initial registration payment
        if (player.registrationMethod === "CASH") result.cash++;
        else if (player.registrationMethod === "CARD") result.card++;
        else if (player.registrationMethod === "POINTS") result.points++;

        // Count re-buy payments
        player.reBuyHistory?.forEach((reBuy) => {
          if (reBuy.method === "CASH") result.cash++;
          else if (reBuy.method === "CARD") result.card++;
          else if (reBuy.method === "POINTS") result.points++;
        });
      });
    });

    result.total = result.cash + result.card + result.points;
    return result;
  }, [store.activeGames, startDate, endDate]);

  const getPercentage = (value: number) => {
    if (stats.total === 0) return 0;
    return Math.round((value / stats.total) * 100);
  };

  return (
    <div className="card p-6">
      <h2 className="text-xl font-bold mb-4">결제 현황</h2>

      {/* Total */}
      <div className="bg-white/5 rounded-lg p-4 border border-white/10 mb-6">
        <p className="text-xs text-text-secondary mb-1">총 결제 건수</p>
        <p className="text-3xl font-bold">{stats.total}</p>
      </div>

      {/* Payment Method Breakdown */}
      <div className="space-y-4">
        {/* Cash */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-success rounded-full"></div>
              <span className="font-semibold">현금</span>
            </div>
            <div className="text-right">
              <span className="font-bold text-success text-lg">
                {stats.cash}
              </span>
              <span className="text-xs text-text-secondary ml-2">
                ({getPercentage(stats.cash)}%)
              </span>
            </div>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-success transition-all duration-300"
              style={{ width: `${getPercentage(stats.cash)}%` }}
            />
          </div>
        </div>

        {/* Card */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-info rounded-full"></div>
              <span className="font-semibold">카드</span>
            </div>
            <div className="text-right">
              <span className="font-bold text-info text-lg">{stats.card}</span>
              <span className="text-xs text-text-secondary ml-2">
                ({getPercentage(stats.card)}%)
              </span>
            </div>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-info transition-all duration-300"
              style={{ width: `${getPercentage(stats.card)}%` }}
            />
          </div>
        </div>

        {/* Points */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-warning rounded-full"></div>
              <span className="font-semibold">포인트</span>
            </div>
            <div className="text-right">
              <span className="font-bold text-warning text-lg">
                {stats.points}
              </span>
              <span className="text-xs text-text-secondary ml-2">
                ({getPercentage(stats.points)}%)
              </span>
            </div>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-warning transition-all duration-300"
              style={{ width: `${getPercentage(stats.points)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Pie Chart Representation (optional visual) */}
      <div className="mt-6 pt-6 border-t border-white/10">
        <div className="flex justify-around text-center">
          <div>
            <div className="text-2xl font-bold text-success">{stats.cash}</div>
            <div className="text-xs text-text-secondary mt-1">현금</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-info">{stats.card}</div>
            <div className="text-xs text-text-secondary mt-1">카드</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-warning">
              {stats.points}
            </div>
            <div className="text-xs text-text-secondary mt-1">포인트</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentStatistics;
