"use client";

import { Game, GameStatus } from "@/types";

interface ActiveGamesSidebarProps {
  games: Game[];
  selectedGameId: string | null;
  onGameSelect: (gameId: string) => void;
}

export default function ActiveGamesSidebar({ games, selectedGameId, onGameSelect }: ActiveGamesSidebarProps) {
  const getStatusText = (status: GameStatus) => {
    switch (status) {
      case GameStatus.RECRUITING:
        return "RECRUITING";
      case GameStatus.EARLY_CLOSE:
        return "EARLY CLOSE";
      case GameStatus.CLOSED:
        return "CLOSED";
    }
  };

  return (
    <div className="w-80 flex-shrink-0">
      <div className="sticky top-24 space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">ACTIVE GAMES</h3>
          <button className="text-2xl hover:rotate-90 transition-transform">+</button>
        </div>

        {games.length === 0 ? (
          <div className="card p-6 text-center">
            <p className="text-text-tertiary text-sm">진행 중인 게임 없음</p>
          </div>
        ) : (
          <div className="space-y-3">
            {games.map((game) => (
              <button
                key={game.id}
                onClick={() => onGameSelect(game.id)}
                className={`w-full card text-left transition-all ${
                  selectedGameId === game.id
                    ? "border-border-hover bg-white/10"
                    : "hover:border-border-hover hover:bg-white/5"
                }`}
              >
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          game.status === GameStatus.RECRUITING
                            ? "bg-success"
                            : game.status === GameStatus.EARLY_CLOSE
                            ? "bg-warning"
                            : "bg-danger"
                        }`}
                      />
                      <h4 className="font-bold">{game.name}</h4>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-text-secondary">
                      {game.activePlayers.length} ACTIVE • {game.reservations.length} WAIT
                    </span>
                  </div>

                  <div
                    className={`text-xs font-medium uppercase tracking-wider ${
                      game.status === GameStatus.RECRUITING
                        ? "text-success"
                        : game.status === GameStatus.EARLY_CLOSE
                        ? "text-warning"
                        : "text-danger"
                    }`}
                  >
                    {getStatusText(game.status)}
                  </div>

                  <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-success transition-all"
                      style={{
                        width: `${(game.activePlayers.length / game.limit) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
