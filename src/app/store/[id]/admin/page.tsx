"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery } from "@apollo/client/react";
import Header from "@/components/layout/Header";
import {
  CREATE_GAME,
  CREATE_GAME_SESSION,
  GET_GAME_ENTRIES_BY_GAME_SESSION,
  GET_GAME_SESSIONS_BY_STORE,
  GET_GAMES_BY_STORE,
  GET_STORE,
  UPDATE_GAME_SESSION_STATUS,
} from "@/lib/graphql/operations";
import { useAppStore } from "@/lib/store/useAppStore";
import {
  BuyInType,
  GameEntryStatus,
  GameSessionStatus,
  PaymentMethod,
  ScheduleType,
  type CreateGameMutation,
  type CreateGameVariables,
  type CreateGameSessionMutation,
  type CreateGameSessionVariables,
  type GameEntriesByGameSessionQuery,
  type GamesByStoreQuery,
  type GameSessionsByStoreQuery,
  type GameSessionsByStoreVariables,
  type StoreQuery,
  type StoreIdVariables,
  type UpdateGameSessionStatusMutation,
  type UpdateGameSessionStatusVariables,
} from "@/lib/graphql/types";

const WEEKDAY_NAMES = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

export default function AdminPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = String(params.id);
  const isManagerMode = useAppStore((state) => state.isManagerMode);

  const [newGameTypeName, setNewGameTypeName] = useState("");
  const [scheduleType, setScheduleType] = useState<ScheduleType>(ScheduleType.DAILY);
  const [dayOfWeek, setDayOfWeek] = useState(0);
  const [description, setDescription] = useState("");
  const [newSessionGameTypeId, setNewSessionGameTypeId] = useState("");
  const [newSessionNumber, setNewSessionNumber] = useState(1);
  const [selectedGameId, setSelectedGameId] = useState("");

  const storeQuery = useQuery<StoreQuery, { id: string }>(GET_STORE, {
    variables: { id: storeId },
  });
  const gamesQuery = useQuery<GamesByStoreQuery, StoreIdVariables>(
    GET_GAMES_BY_STORE,
    { variables: { storeId } }
  );
  const sessionsQuery = useQuery<GameSessionsByStoreQuery, GameSessionsByStoreVariables>(
    GET_GAME_SESSIONS_BY_STORE,
    { variables: { storeId, status: null } }
  );
  const entriesQuery = useQuery<GameEntriesByGameSessionQuery, { gameSessionId: string }>(
    GET_GAME_ENTRIES_BY_GAME_SESSION,
    {
      variables: { gameSessionId: selectedGameId },
      skip: !selectedGameId,
    }
  );

  const [createGame, createGameState] = useMutation<
    CreateGameMutation,
    CreateGameVariables
  >(CREATE_GAME);
  const [createGameSession, createGameSessionState] = useMutation<
    CreateGameSessionMutation,
    CreateGameSessionVariables
  >(CREATE_GAME_SESSION);
  const [updateGameStatus] = useMutation<
    UpdateGameSessionStatusMutation,
    UpdateGameSessionStatusVariables
  >(UPDATE_GAME_SESSION_STATUS);

  const store = storeQuery.data?.store;
  const games = gamesQuery.data?.gamesByStore ?? [];
  const sessions = sessionsQuery.data?.gameSessionsByStore ?? [];
  const entries = entriesQuery.data?.gameEntriesByGameSession ?? [];

  const stats = useMemo(() => {
    const payment = {
      [PaymentMethod.CASH]: 0,
      [PaymentMethod.CARD]: 0,
      [PaymentMethod.POINTS]: 0,
    };
    let initial = 0;
    let reBuy = 0;
    let alive = 0;

    entries.forEach((entry) => {
      if (entry.status === GameEntryStatus.ALIVE) alive += 1;
      entry.buyInRecords.forEach((record) => {
        payment[record.paymentMethod] += 1;
        if (record.type === BuyInType.INITIAL) initial += 1;
        if (record.type === BuyInType.RE_BUY) reBuy += 1;
      });
    });

    return {
      entries: entries.length,
      alive,
      initial,
      reBuy,
      payment,
      totalPayments: payment.CASH + payment.CARD + payment.POINTS,
    };
  }, [entries]);

  const refetchAdminData = async () => {
    await Promise.all([
      gamesQuery.refetch(),
      sessionsQuery.refetch(),
      selectedGameId ? entriesQuery.refetch() : Promise.resolve(),
    ]);
  };

  const handleCreateGame = async () => {
    if (!newGameTypeName.trim()) return;
    try {
      await createGame({
        variables: {
          input: {
            storeId,
            name: newGameTypeName.trim(),
            scheduleType,
            dayOfWeek: scheduleType === ScheduleType.WEEKLY ? dayOfWeek : null,
            description: description.trim() || null,
          },
        },
      });
      setNewGameTypeName("");
      setDescription("");
      setScheduleType(ScheduleType.DAILY);
      setDayOfWeek(0);
      await refetchAdminData();
    } catch (error) {
      console.error("Failed to create game:", error);
      alert("게임 종류 생성 중 오류가 발생했습니다.");
    }
  };

  const handleCreateGameSession = async () => {
    const gameId = newSessionGameTypeId || games[0]?.id;
    if (!gameId) return;
    try {
      const result = await createGameSession({
        variables: {
          input: {
            storeId,
            gameId,
            session: newSessionNumber,
          },
        },
      });
      await refetchAdminData();
      const createdId = result.data?.createGameSession.gameSession.id;
      if (createdId) setSelectedGameId(createdId);
    } catch (error) {
      console.error("Failed to create game session:", error);
      alert("게임 세션 생성 중 오류가 발생했습니다.");
    }
  };

  const handleStatusChange = async (gameSessionId: string, status: GameSessionStatus) => {
    try {
      await updateGameStatus({
        variables: {
          input: {
            gameSessionId,
            status,
          },
        },
      });
      await refetchAdminData();
    } catch (error) {
      console.error("Failed to update session status:", error);
      alert("게임 상태 변경 중 오류가 발생했습니다.");
    }
  };

  if (!isManagerMode) {
    router.push(`/store/${storeId}`);
    return null;
  }

  return (
    <>
      <Header />
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <button
            onClick={() => router.push(`/store/${storeId}`)}
            className="px-4 py-2 bg-white/5 text-white/80 border border-white/10 font-bold text-sm uppercase tracking-widest rounded-sm hover:bg-white/10 transition-all mb-6"
          >
            Back to Store
          </button>
          <h1 className="text-3xl font-black uppercase italic mb-2">
            {store?.name ?? "매장"} 관리자 페이지
          </h1>
          <p className="text-text-secondary text-sm">{store?.location}</p>
        </div>

        {storeQuery.error && (
          <div className="card p-4 mb-6 border-red-500/30 text-red-300">
            {storeQuery.error.message}
          </div>
        )}

        <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="card p-6">
            <h2 className="text-xl font-black uppercase italic mb-5">게임 종류</h2>
            <div className="space-y-2 mb-6">
              {games.length === 0 ? (
                <p className="text-sm text-white/40">등록된 게임 종류가 없습니다.</p>
              ) : (
                games.map((game) => (
                  <div key={game.id} className="bg-white/5 border border-white/10 rounded px-4 py-3">
                    <p className="font-bold">{game.name}</p>
                    <p className="text-xs text-white/40 mt-1">
                      {formatSchedule(game.scheduleType, game.dayOfWeek)}
                      {game.description ? ` · ${game.description}` : ""}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-white/10 pt-5 space-y-3">
              <input
                value={newGameTypeName}
                onChange={(event) => setNewGameTypeName(event.target.value)}
                placeholder="게임 종류 이름"
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-3 text-sm focus:outline-none focus:border-white/30"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <select
                  value={scheduleType}
                  onChange={(event) => setScheduleType(event.target.value as ScheduleType)}
                  className="bg-white/5 border border-white/10 rounded px-3 py-3 text-sm"
                >
                  {Object.values(ScheduleType).map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {scheduleType === ScheduleType.WEEKLY && (
                  <select
                    value={dayOfWeek}
                    onChange={(event) => setDayOfWeek(Number(event.target.value))}
                    className="bg-white/5 border border-white/10 rounded px-3 py-3 text-sm"
                  >
                    {WEEKDAY_NAMES.map((day, index) => (
                      <option key={day} value={index}>
                        {day}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <input
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="설명"
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-3 text-sm focus:outline-none focus:border-white/30"
              />
              <button
                onClick={handleCreateGame}
                disabled={!newGameTypeName.trim() || createGameState.loading}
                className="w-full btn-primary disabled:opacity-50"
              >
                게임 종류 생성
              </button>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-xl font-black uppercase italic mb-5">게임 세션</h2>
            <div className="space-y-2 mb-6 max-h-[420px] overflow-y-auto custom-scrollbar pr-1">
              {sessions.length === 0 ? (
                <p className="text-sm text-white/40">생성된 게임 세션이 없습니다.</p>
              ) : (
                sessions.map((session) => (
                  <div
                    key={session.id}
                    className={`border rounded px-4 py-3 ${
                      selectedGameId === session.id ? "bg-white text-black border-white" : "bg-white/5 border-white/10"
                    }`}
                  >
                    <button
                      onClick={() => setSelectedGameId(session.id)}
                      className="w-full text-left"
                    >
                      <p className="font-bold">
                        {session.game.name} {session.session}부
                      </p>
                      <p className="text-xs opacity-60 mt-1">{session.status}</p>
                    </button>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {Object.values(GameSessionStatus).map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(session.id, status)}
                          disabled={session.status === status}
                          className="px-3 py-1 bg-black/10 text-xs font-bold rounded disabled:bg-black disabled:text-white"
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-white/10 pt-5 space-y-3">
              <select
                value={newSessionGameTypeId || games[0]?.id || ""}
                onChange={(event) => setNewSessionGameTypeId(event.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-3 text-sm"
              >
                {games.map((game) => (
                  <option key={game.id} value={game.id}>
                    {game.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={newSessionNumber}
                onChange={(event) => setNewSessionNumber(Math.max(1, Number(event.target.value)))}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-3 text-sm"
              />
              <button
                onClick={handleCreateGameSession}
                disabled={games.length === 0 || createGameSessionState.loading}
                className="w-full btn-primary disabled:opacity-50"
              >
                게임 세션 생성
              </button>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-4 gap-4 mt-6">
          <StatCard label="ENTRIES" value={stats.entries} />
          <StatCard label="ALIVE" value={stats.alive} />
          <StatCard label="INITIAL" value={stats.initial} />
          <StatCard label="RE-BUY" value={stats.reBuy} />
        </section>

        <section className="card p-6 mt-6">
          <h2 className="text-xl font-black uppercase italic mb-5">결제 통계</h2>
          {!selectedGameId ? (
            <p className="text-sm text-white/40">통계를 볼 게임 세션을 선택해주세요.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatCard label="현금" value={stats.payment.CASH} />
              <StatCard label="카드" value={stats.payment.CARD} />
              <StatCard label="포인트" value={stats.payment.POINTS} />
            </div>
          )}
        </section>
      </main>
    </>
  );
}

function formatSchedule(scheduleType: ScheduleType, dayOfWeek?: number | null) {
  if (scheduleType === ScheduleType.DAILY) return "매일";
  if (scheduleType === ScheduleType.WEEKLY) return `매주 ${WEEKDAY_NAMES[dayOfWeek ?? 0]}`;
  if (scheduleType === ScheduleType.MONTHLY) return "매월";
  return "커스텀";
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded p-5">
      <p className="text-[10px] text-white/40 font-black tracking-widest">{label}</p>
      <p className="text-3xl font-black mt-1">{value}</p>
    </div>
  );
}
