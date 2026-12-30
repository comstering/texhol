"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery } from "@apollo/client/react";
import Header from "@/components/layout/Header";
import PaymentMethodModal from "@/components/modals/PaymentMethodModal";
import {
  ADD_RE_BUY,
  CANCEL_RESERVATION,
  CHANGE_GAME_ENTRY_PLAYER,
  CHANGE_RESERVATION_PLAYER,
  CREATE_GAME_ENTRY,
  CREATE_GAME_SESSION,
  CREATE_RESERVATION,
  FIND_OR_CREATE_PLAYER,
  GET_GAME_ENTRIES_BY_GAME_SESSION,
  GET_GAME_SESSIONS_BY_STORE,
  GET_GAMES_BY_STORE,
  GET_RESERVATIONS_BY_GAME_SESSION,
  GET_STORE,
  REGISTER_RESERVATION,
  TOGGLE_SIT_OUT,
  UPDATE_GAME_SESSION_STATUS,
} from "@/lib/graphql/operations";
import { useAppStore } from "@/lib/store/useAppStore";
import {
  GameEntryStatus,
  GameSessionStatus,
  PaymentMethod,
  ReservationStatus,
  type AddReBuyMutation,
  type AddReBuyVariables,
  type CancelReservationMutation,
  type CancelReservationVariables,
  type ChangeGameEntryPlayerMutation,
  type ChangeGameEntryPlayerVariables,
  type ChangeReservationPlayerMutation,
  type ChangeReservationPlayerVariables,
  type CreateGameEntryMutation,
  type CreateGameEntryVariables,
  type CreateGameSessionMutation,
  type CreateGameSessionVariables,
  type CreateReservationMutation,
  type CreateReservationVariables,
  type FindOrCreatePlayerMutation,
  type FindOrCreatePlayerVariables,
  type GameEntriesByGameSessionQuery,
  type GamesByStoreQuery,
  type GameSession,
  type GameSessionsByStoreQuery,
  type GameSessionsByStoreVariables,
  type RegisterReservationMutation,
  type RegisterReservationVariables,
  type ReservationByGameSessionQuery,
  type StoreQuery,
  type StoreIdVariables,
  type ToggleSitOutMutation,
  type ToggleSitOutVariables,
  type UpdateGameSessionStatusMutation,
  type UpdateGameSessionStatusVariables,
} from "@/lib/graphql/types";

type PaymentAction =
  | { type: "register"; reservationId: string }
  | { type: "direct"; nickname: string }
  | { type: "rebuy"; gameEntryId: string };

const statusLabels: Record<GameSessionStatus, string> = {
  [GameSessionStatus.RECRUITING]: "모집중",
  [GameSessionStatus.EARLY_CLOSE]: "조기마감",
  [GameSessionStatus.CLOSED]: "마감",
};

const entryStatusLabels: Record<GameEntryStatus, string> = {
  [GameEntryStatus.ALIVE]: "ALIVE",
  [GameEntryStatus.SIT_OUT]: "SIT OUT",
};

const paymentLabels: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: "현금",
  [PaymentMethod.CARD]: "카드",
  [PaymentMethod.POINTS]: "포인트",
};

export default function StoreDetailPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = String(params.id);
  const isManagerMode = useAppStore((state) => state.isManagerMode);

  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [reservationNames, setReservationNames] = useState("");
  const [reservationTime, setReservationTime] = useState("현장");
  const [directNickname, setDirectNickname] = useState("");
  const [paymentAction, setPaymentAction] = useState<PaymentAction | null>(null);
  const [isCreateGameOpen, setIsCreateGameOpen] = useState(false);

  const storeQuery = useQuery<StoreQuery, { id: string }>(GET_STORE, {
    variables: { id: storeId },
    skip: !storeId,
  });
  const gamesQuery = useQuery<GamesByStoreQuery, StoreIdVariables>(
    GET_GAMES_BY_STORE,
    { variables: { storeId }, skip: !storeId }
  );
  const sessionsQuery = useQuery<GameSessionsByStoreQuery, GameSessionsByStoreVariables>(
    GET_GAME_SESSIONS_BY_STORE,
    {
      variables: { storeId, status: null },
      skip: !storeId,
      pollInterval: 15000,
    }
  );
  const sessions = useMemo(
    () => sessionsQuery.data?.gameSessionsByStore ?? [],
    [sessionsQuery.data?.gameSessionsByStore]
  );
  const effectiveGameId =
    selectedGameId && sessions.some((game) => game.id === selectedGameId)
      ? selectedGameId
      : sessions[0]?.id ?? null;
  const reservationsQuery = useQuery<ReservationByGameSessionQuery, { gameSessionId: string }>(
    GET_RESERVATIONS_BY_GAME_SESSION,
    {
      variables: { gameSessionId: effectiveGameId ?? "" },
      skip: !effectiveGameId,
      pollInterval: 10000,
    }
  );
  const entriesQuery = useQuery<GameEntriesByGameSessionQuery, { gameSessionId: string }>(
    GET_GAME_ENTRIES_BY_GAME_SESSION,
    {
      variables: { gameSessionId: effectiveGameId ?? "" },
      skip: !effectiveGameId,
      pollInterval: 10000,
    }
  );

  const [findOrCreatePlayer] = useMutation<FindOrCreatePlayerMutation, FindOrCreatePlayerVariables>(
    FIND_OR_CREATE_PLAYER
  );
  const [createReservation, createReservationState] = useMutation<
    CreateReservationMutation,
    CreateReservationVariables
  >(CREATE_RESERVATION);
  const [registerReservation] = useMutation<RegisterReservationMutation, RegisterReservationVariables>(
    REGISTER_RESERVATION
  );
  const [cancelReservation] = useMutation<CancelReservationMutation, CancelReservationVariables>(
    CANCEL_RESERVATION
  );
  const [changeReservationPlayer] = useMutation<
    ChangeReservationPlayerMutation,
    ChangeReservationPlayerVariables
  >(CHANGE_RESERVATION_PLAYER);
  const [createGameEntry] = useMutation<CreateGameEntryMutation, CreateGameEntryVariables>(
    CREATE_GAME_ENTRY
  );
  const [addReBuy] = useMutation<AddReBuyMutation, AddReBuyVariables>(ADD_RE_BUY);
  const [toggleSitOut] = useMutation<ToggleSitOutMutation, ToggleSitOutVariables>(TOGGLE_SIT_OUT);
  const [changeGameEntryPlayer] = useMutation<
    ChangeGameEntryPlayerMutation,
    ChangeGameEntryPlayerVariables
  >(CHANGE_GAME_ENTRY_PLAYER);
  const [updateGameStatus] = useMutation<
    UpdateGameSessionStatusMutation,
    UpdateGameSessionStatusVariables
  >(UPDATE_GAME_SESSION_STATUS);
  const [createGameSession] = useMutation<CreateGameSessionMutation, CreateGameSessionVariables>(
    CREATE_GAME_SESSION
  );

  const store = storeQuery.data?.store;
  const games = gamesQuery.data?.gamesByStore ?? [];
  const selectedGame = sessions.find((game) => game.id === effectiveGameId) ?? null;
  const reservations = useMemo(
    () => reservationsQuery.data?.reservationsByGameSession ?? [],
    [reservationsQuery.data?.reservationsByGameSession]
  );
  const entries = useMemo(
    () => entriesQuery.data?.gameEntriesByGameSession ?? [],
    [entriesQuery.data?.gameEntriesByGameSession]
  );

  const stats = useMemo(() => {
    const waiting = reservations.filter((reservation) => reservation.status === ReservationStatus.WAITING).length;
    const alive = entries.filter((entry) => entry.status === GameEntryStatus.ALIVE).length;
    return {
      entries: entries.length,
      alive,
      waiting,
    };
  }, [entries, reservations]);

  const refetchLiveData = async () => {
    await Promise.all([
      storeQuery.refetch(),
      gamesQuery.refetch(),
      sessionsQuery.refetch(),
      effectiveGameId ? reservationsQuery.refetch() : Promise.resolve(),
      effectiveGameId ? entriesQuery.refetch() : Promise.resolve(),
    ]);
  };

  const getOrCreatePlayerId = async (nickname: string) => {
    const result = await findOrCreatePlayer({
      variables: { input: { nickname: nickname.trim() } },
    });
    const playerId = result.data?.findOrCreatePlayer.player.id;
    if (!playerId) {
      throw new Error("플레이어를 생성하지 못했습니다.");
    }
    return playerId;
  };

  const handleAddReservations = async () => {
    if (!effectiveGameId || !reservationNames.trim()) return;

    const names = reservationNames
      .split(/[\n,]/)
      .map((name) => name.trim())
      .filter(Boolean);

    try {
      for (const nickname of names) {
        const playerId = await getOrCreatePlayerId(nickname);
        await createReservation({
          variables: {
            input: {
              gameSessionId: effectiveGameId,
              playerId,
              reservationTime: reservationTime.trim() || "현장",
            },
          },
        });
      }
      setReservationNames("");
      await refetchLiveData();
    } catch (error) {
      console.error("Failed to add reservation:", error);
      alert("예약 추가 중 오류가 발생했습니다.");
    }
  };

  const handlePaymentSelect = async (method: PaymentMethod) => {
    if (!paymentAction || !effectiveGameId) return;

    try {
      if (paymentAction.type === "register") {
        await registerReservation({
          variables: {
            input: {
              reservationId: paymentAction.reservationId,
              paymentMethod: method,
            },
          },
        });
      }

      if (paymentAction.type === "direct") {
        const playerId = await getOrCreatePlayerId(paymentAction.nickname);
        await createGameEntry({
          variables: {
            input: {
              gameSessionId: effectiveGameId,
              playerId,
              paymentMethod: method,
            },
          },
        });
        setDirectNickname("");
      }

      if (paymentAction.type === "rebuy") {
        await addReBuy({
          variables: {
            input: {
              gameEntryId: paymentAction.gameEntryId,
              paymentMethod: method,
            },
          },
        });
      }

      setPaymentAction(null);
      await refetchLiveData();
    } catch (error) {
      console.error("Payment action failed:", error);
      alert("처리 중 오류가 발생했습니다.");
    }
  };

  const handleCancelReservation = async (reservationId: string) => {
    if (!confirm("예약을 취소하시겠습니까?")) return;
    try {
      await cancelReservation({ variables: { input: { reservationId } } });
      await refetchLiveData();
    } catch (error) {
      console.error("Failed to cancel reservation:", error);
      alert("예약 취소 중 오류가 발생했습니다.");
    }
  };

  const handleChangeReservationPlayer = async (reservationId: string) => {
    const nickname = prompt("변경할 플레이어 닉네임을 입력해주세요.");
    if (!nickname?.trim()) return;
    try {
      const playerId = await getOrCreatePlayerId(nickname);
      await changeReservationPlayer({ variables: { input: { reservationId, playerId } } });
      await refetchLiveData();
    } catch (error) {
      console.error("Failed to change reservation player:", error);
      alert("예약자 변경 중 오류가 발생했습니다.");
    }
  };

  const handleDirectEntry = () => {
    if (!directNickname.trim()) return;
    setPaymentAction({ type: "direct", nickname: directNickname.trim() });
  };

  const handleToggleSitOut = async (gameEntryId: string) => {
    try {
      await toggleSitOut({ variables: { input: { gameEntryId } } });
      await refetchLiveData();
    } catch (error) {
      console.error("Failed to toggle sit out:", error);
      alert("상태 변경 중 오류가 발생했습니다.");
    }
  };

  const handleChangeGameEntryPlayer = async (gameEntryId: string) => {
    const nickname = prompt("변경할 플레이어 닉네임을 입력해주세요.");
    if (!nickname?.trim()) return;
    try {
      const playerId = await getOrCreatePlayerId(nickname);
      await changeGameEntryPlayer({ variables: { input: { gameEntryId, playerId } } });
      await refetchLiveData();
    } catch (error) {
      console.error("Failed to change game entry player:", error);
      alert("참가자 변경 중 오류가 발생했습니다.");
    }
  };

  const handleStatusChange = async (status: GameSessionStatus) => {
    if (!selectedGameId) return;
    try {
      await updateGameStatus({
        variables: {
          input: {
            gameSessionId: selectedGameId,
            status,
          },
        },
      });
      await refetchLiveData();
    } catch (error) {
      console.error("Failed to update game status:", error);
      alert("게임 상태 변경 중 오류가 발생했습니다.");
    }
  };

  const handleCreateGameSession = async (gameId: string, session: number) => {
    try {
      const result = await createGameSession({
        variables: {
          input: {
            storeId,
            gameId,
            session,
          },
        },
      });
      setIsCreateGameOpen(false);
      await refetchLiveData();
      const newGameId = result.data?.createGameSession.gameSession.id;
      if (newGameId) setSelectedGameId(newGameId);
    } catch (error) {
      console.error("Failed to create game session:", error);
      alert("게임 생성 중 오류가 발생했습니다.");
    }
  };

  if (storeQuery.loading) {
    return (
      <>
        <Header />
        <main className="container mx-auto px-6 py-12">
          <div className="card p-12 text-center animate-pulse">매장 정보를 불러오는 중...</div>
        </main>
      </>
    );
  }

  if (storeQuery.error || !store) {
    return (
      <>
        <Header />
        <main className="min-h-screen flex items-center justify-center px-6">
          <div className="card p-10 text-center max-w-lg">
            <h2 className="text-2xl font-bold mb-4">매장을 찾을 수 없습니다</h2>
            {storeQuery.error && <p className="text-sm text-red-400 mb-6">{storeQuery.error.message}</p>}
            <button onClick={() => router.push("/")} className="btn-secondary">
              메인으로 돌아가기
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <button
            onClick={() => router.push("/")}
            className="px-4 py-2 bg-white/5 text-white/80 border border-white/10 font-bold text-sm uppercase tracking-widest rounded-sm hover:bg-white/10 hover:border-white/20 hover:text-white transition-all flex items-center gap-2 mb-6 cursor-pointer"
          >
            Back to Stores
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black uppercase italic">{store.name}</h1>
              <p className="text-text-secondary text-sm mt-1">{store.location}</p>
              {store.address && <p className="text-white/40 text-xs mt-1">{store.address}</p>}
            </div>

            {isManagerMode && (
              <div className="flex flex-wrap gap-3">
                <button onClick={() => setIsCreateGameOpen(true)} className="btn-primary" disabled={games.length === 0}>
                  게임 추가
                </button>
                <button onClick={() => router.push(`/store/${storeId}/admin`)} className="btn-secondary">
                  관리자 페이지
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col xl:flex-row gap-6">
          <section className="flex-1 space-y-6">
            {selectedGame ? (
              <>
                <GameSummary
                  game={selectedGame}
                  entries={stats.entries}
                  alive={stats.alive}
                  waiting={stats.waiting}
                  isManagerMode={isManagerMode}
                  onStatusChange={handleStatusChange}
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <section className="card p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-black uppercase italic">예약 목록</h2>
                      <span className="text-xs text-white/40">{reservations.length}건</span>
                    </div>

                    {isManagerMode && (
                      <div className="space-y-3 mb-5">
                        <textarea
                          value={reservationNames}
                          onChange={(event) => setReservationNames(event.target.value)}
                          placeholder="닉네임을 입력하세요. 여러 명은 줄바꿈 또는 쉼표로 구분"
                          className="w-full min-h-24 bg-white/5 border border-white/10 rounded px-3 py-3 text-sm focus:outline-none focus:border-white/30"
                        />
                        <div className="flex gap-2">
                          <input
                            value={reservationTime}
                            onChange={(event) => setReservationTime(event.target.value)}
                            placeholder="도착 시간"
                            className="w-32 bg-white/5 border border-white/10 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/30"
                          />
                          <button
                            onClick={handleAddReservations}
                            disabled={!reservationNames.trim() || createReservationState.loading}
                            className="flex-1 btn-primary py-2 disabled:opacity-50"
                          >
                            예약 추가
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="space-y-2 max-h-[560px] overflow-y-auto custom-scrollbar pr-1">
                      {reservations.length === 0 ? (
                        <p className="text-sm text-white/40 text-center py-8">예약이 없습니다</p>
                      ) : (
                        reservations.map((reservation) => (
                          <div key={reservation.id} className="bg-white/5 border border-white/10 rounded px-4 py-3">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="font-bold">{reservation.player.nickname}</p>
                                <p className="text-xs text-white/40 mt-1">
                                  {reservation.time} · {reservation.status}
                                </p>
                              </div>
                              {isManagerMode && (
                                <div className="flex flex-wrap justify-end gap-2">
                                  {reservation.status === ReservationStatus.WAITING && (
                                    <button
                                      onClick={() => setPaymentAction({ type: "register", reservationId: reservation.id })}
                                      className="px-3 py-1 bg-green-600 text-white text-xs font-bold rounded hover:bg-green-500"
                                    >
                                      REGISTER
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleChangeReservationPlayer(reservation.id)}
                                    className="px-3 py-1 bg-white/10 text-white/70 text-xs font-bold rounded hover:bg-white/20"
                                  >
                                    변경
                                  </button>
                                  {reservation.status === ReservationStatus.WAITING && (
                                    <button
                                      onClick={() => handleCancelReservation(reservation.id)}
                                      className="px-3 py-1 bg-red-600/80 text-white text-xs font-bold rounded hover:bg-red-500"
                                    >
                                      취소
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </section>

                  <section className="card p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-black uppercase italic">참가자</h2>
                      <span className="text-xs text-white/40">{entries.length}명</span>
                    </div>

                    {isManagerMode && (
                      <div className="flex gap-2 mb-5">
                        <input
                          value={directNickname}
                          onChange={(event) => setDirectNickname(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" && !event.nativeEvent.isComposing) handleDirectEntry();
                          }}
                          placeholder="현장 참가자 닉네임"
                          className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/30"
                        />
                        <button onClick={handleDirectEntry} disabled={!directNickname.trim()} className="btn-primary py-2">
                          직접 등록
                        </button>
                      </div>
                    )}

                    <div className="space-y-3 max-h-[560px] overflow-y-auto custom-scrollbar pr-1">
                      {entries.length === 0 ? (
                        <p className="text-sm text-white/40 text-center py-8">참가자가 없습니다</p>
                      ) : (
                        entries.map((entry) => (
                          <div key={entry.id} className="bg-white/5 border border-white/10 rounded px-4 py-3">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-bold">{entry.player.nickname}</p>
                                  <span
                                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                                      entry.status === GameEntryStatus.ALIVE
                                        ? "bg-green-500/15 text-green-400"
                                        : "bg-red-500/15 text-red-400"
                                    }`}
                                  >
                                    {entryStatusLabels[entry.status]}
                                  </span>
                                </div>
                                <p className="text-xs text-white/40 mt-1">RE-BUY {entry.reBuyCount}</p>
                                {entry.buyInRecords.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {entry.buyInRecords.map((record, index) => (
                                      <span key={`${entry.id}-${record.createdAt}-${index}`} className="text-[10px] bg-white/10 px-2 py-1 rounded">
                                        {record.type} · {paymentLabels[record.paymentMethod]}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {isManagerMode && (
                                <div className="flex flex-wrap justify-end gap-2">
                                  <button
                                    onClick={() => setPaymentAction({ type: "rebuy", gameEntryId: entry.id })}
                                    className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-500"
                                  >
                                    RE-BUY
                                  </button>
                                  <button
                                    onClick={() => handleToggleSitOut(entry.id)}
                                    className="px-3 py-1 bg-white/10 text-white/70 text-xs font-bold rounded hover:bg-white/20"
                                  >
                                    SIT OUT
                                  </button>
                                  <button
                                    onClick={() => handleChangeGameEntryPlayer(entry.id)}
                                    className="px-3 py-1 bg-white/10 text-white/70 text-xs font-bold rounded hover:bg-white/20"
                                  >
                                    변경
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                </div>
              </>
            ) : (
              <div className="card p-12 text-center">
                <p className="text-text-secondary">진행 중인 게임이 없습니다</p>
              </div>
            )}
          </section>

          <aside className="xl:w-80 card p-4 h-fit">
            <h2 className="text-lg font-black uppercase italic mb-4">게임 세션</h2>
            {sessionsQuery.loading ? (
              <p className="text-sm text-white/40 py-6">게임을 불러오는 중...</p>
            ) : sessions.length === 0 ? (
              <p className="text-sm text-white/40 py-6">생성된 게임이 없습니다</p>
            ) : (
              <div className="space-y-2">
                {sessions.map((game) => (
                  <button
                    key={game.id}
                    onClick={() => setSelectedGameId(game.id)}
                    className={`w-full text-left rounded border px-4 py-3 transition-colors ${
                      effectiveGameId === game.id
                        ? "bg-white text-black border-white"
                        : "bg-white/5 border-white/10 hover:bg-white/10"
                    }`}
                  >
                    <p className="font-black">
                      {game.game.name} {game.session}부
                    </p>
                    <p className="text-xs opacity-60 mt-1">{statusLabels[game.status]}</p>
                  </button>
                ))}
              </div>
            )}
          </aside>
        </div>
      </main>

      {paymentAction && (
        <PaymentMethodModal
          title="결제 수단 선택"
          onClose={() => setPaymentAction(null)}
          onSelect={(method) => handlePaymentSelect(method as PaymentMethod)}
        />
      )}

      {isCreateGameOpen && (
        <CreateGameSessionDialog
          games={games}
          onClose={() => setIsCreateGameOpen(false)}
          onCreate={handleCreateGameSession}
        />
      )}
    </>
  );
}

function GameSummary({
  game,
  entries,
  alive,
  waiting,
  isManagerMode,
  onStatusChange,
}: {
  game: GameSession;
  entries: number;
  alive: number;
  waiting: number;
  isManagerMode: boolean;
  onStatusChange: (status: GameSessionStatus) => void;
}) {
  return (
    <section className="card p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h2 className="text-2xl font-black uppercase italic">
            {game.game.name} {game.session}부
          </h2>
          <p className="text-sm text-text-secondary mt-1">
            {statusLabels[game.status]} · {new Date(game.createdAt).toLocaleString("ko-KR")}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 min-w-[280px]">
          <StatBox label="ENTRIES" value={entries} />
          <StatBox label="ALIVE" value={alive} />
          <StatBox label="WAITING" value={waiting} />
        </div>
      </div>

      {isManagerMode && (
        <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-white/10">
          {Object.values(GameSessionStatus).map((status) => (
            <button
              key={status}
              onClick={() => onStatusChange(status)}
              disabled={game.status === status}
              className="px-4 py-2 bg-white/10 text-white/70 text-xs font-black uppercase rounded hover:bg-white/20 disabled:bg-white disabled:text-black disabled:cursor-default"
            >
              {statusLabels[status]}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded p-4 text-center">
      <p className="text-[10px] text-white/40 font-black tracking-widest">{label}</p>
      <p className="text-3xl font-black mt-1">{value}</p>
    </div>
  );
}

function CreateGameSessionDialog({
  games,
  onClose,
  onCreate,
}: {
  games: GamesByStoreQuery["gamesByStore"];
  onClose: () => void;
  onCreate: (gameId: string, session: number) => void;
}) {
  const [gameId, setGameId] = useState(games[0]?.id ?? "");
  const [session, setSession] = useState(1);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4">
      <div className="glass-card w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-black uppercase italic">게임 추가</h3>
          <button onClick={onClose} className="text-white/50 hover:text-white">
            닫기
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-white/50 block mb-2">게임 종류</label>
            <select
              value={gameId}
              onChange={(event) => setGameId(event.target.value)}
              className="w-full bg-bg-tertiary border border-white/10 rounded px-3 py-3 text-sm"
            >
              {games.map((game) => (
                <option key={game.id} value={game.id}>
                  {game.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-white/50 block mb-2">세션</label>
            <input
              type="number"
              min={1}
              value={session}
              onChange={(event) => setSession(Math.max(1, Number(event.target.value)))}
              className="w-full bg-bg-tertiary border border-white/10 rounded px-3 py-3 text-sm"
            />
          </div>

          <button
            onClick={() => onCreate(gameId, session)}
            disabled={!gameId}
            className="w-full btn-primary disabled:opacity-50"
          >
            생성
          </button>
        </div>
      </div>
    </div>
  );
}
