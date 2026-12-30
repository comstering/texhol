"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CircleNotch, Plus } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { inputClass } from "@/components/ui/field";
import { clientRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/graphql";
import { loginHref } from "@/lib/auth";
import { formatWon } from "@/lib/format";
import { SAVE_FAILED } from "@/lib/messages";
import type { OpenableGame } from "@/lib/staff/today";
import { useMounted } from "@/lib/use-mounted";
import { useSafeRefresh } from "./use-safe-refresh";

const OPEN = `
  mutation OpenGameSession($input: OpenGameSessionInput!) {
    openGameSession(input: $input) { gameSession { round game { name } } }
  }
`;

/** O-4 게임 열기. 줄의 버튼을 누르면 확인 없이 열린다. */
export function OpenGame({ games }: { games: OpenableGame[] }) {
  const router = useRouter();
  const toast = useToast();
  const mounted = useMounted();
  const safeRefresh = useSafeRefresh();
  const [open, setOpen] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [emptyTimeId, setEmptyTimeId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const times = useRef(new Map<string, HTMLInputElement>());
  // 같은 게임·시간을 다시 누르면 같은 키를 보낸다(응답만 잃은 경우 두 번 열리지 않게).
  const requestIds = useRef(new Map<string, string>());

  async function openSession(game: OpenableGame) {
    const startTime = times.current.get(game.id)?.value ?? "";
    setError("");
    setEmptyTimeId(startTime ? null : game.id);
    if (!startTime) return times.current.get(game.id)?.focus();

    const key = `${game.id}|${startTime}`;
    const clientRequestId = requestIds.current.get(key) ?? crypto.randomUUID();
    requestIds.current.set(key, clientRequestId);
    setPendingId(game.id);
    try {
      const { openGameSession } = await clientRequest<{
        openGameSession: { gameSession: { round: number; game: { name: string } } };
      }>(OPEN, { input: { clientRequestId, gameId: game.id, startTime } });
      const { gameSession } = openGameSession;
      requestIds.current.delete(key);
      toast.show({ text: `${gameSession.game.name} ${gameSession.round}부를 열었어요` });
      if (!mounted.current) return;
      setOpen(false);
      router.refresh();
    } catch (cause) {
      const code = cause instanceof ApiError ? cause.code : "";
      if (!mounted.current) return toast.show({ text: SAVE_FAILED, tone: "alert" });
      if (code === "UNAUTHENTICATED") return router.replace(loginHref("/staff"));
      if (code === "REQUEST_ID_CONFLICT") requestIds.current.delete(key);
      setError(SAVE_FAILED);
      // 이미 저장됐는지 목록을 다시 읽는다.
      void safeRefresh();
    } finally {
      if (mounted.current) setPendingId(null);
    }
  }

  function close() {
    setOpen(false);
    setError("");
    setEmptyTimeId(null);
    requestIds.current.clear();
  }

  const pending = pendingId !== null;

  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        <Plus weight="bold" aria-hidden />
        게임 열기
      </Button>
      <Sheet open={open} title="게임 열기" onClose={close} busy={pending}>
        {games.length === 0 ? (
          <p className="py-4 text-center font-bold">열 수 있는 게임 종류가 없어요</p>
        ) : (
          // grid-cols-1: 긴 게임 이름이 시트를 넓히지 않게 한다.
          <ul className="grid grid-cols-1 gap-3">
            {games.map((game) => {
              const errorId = `start-error-${game.id}`;
              return (
                <li key={game.id}>
                  <div className="flex items-stretch gap-2">
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => openSession(game)}
                      className="grid min-h-14 min-w-0 flex-1 grid-cols-1 content-center rounded-control border border-control-line px-3.5 py-2 text-left hover:bg-surface-2 active:scale-99 disabled:opacity-45"
                    >
                      <span className="flex gap-1 font-bold">
                        {pendingId === game.id ? (
                          <CircleNotch weight="bold" aria-hidden className="mt-1 flex-none animate-spin" />
                        ) : null}
                        <span className="min-w-0 truncate">{game.name}</span>
                        <span className="flex-none">{game.nextRound}부</span>
                      </span>
                      <span className="text-sm text-ink-2">
                        {pendingId === game.id ? "저장 중…" : `바인 ${formatWon(game.buyInAmount)}`}
                      </span>
                    </button>
                    {/* inputClass가 w-full이라 폭은 바깥에서 준다. */}
                    <label className="grid w-36 flex-none gap-0.5 text-xs font-semibold text-ink-2">
                      시작 시간
                      <input
                        ref={(element) => {
                          if (element) times.current.set(game.id, element);
                          return () => {
                            times.current.delete(game.id);
                          };
                        }}
                        type="time"
                        defaultValue={game.startTime}
                        disabled={pending}
                        aria-invalid={emptyTimeId === game.id || undefined}
                        aria-describedby={errorId}
                        className={`${inputClass} text-ink`}
                      />
                    </label>
                  </div>
                  <p id={errorId} aria-live="polite" className="text-sm font-semibold text-danger empty:sr-only">
                    {emptyTimeId === game.id ? "시작 시간을 적어 주세요." : ""}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
        <p role="alert" className="mt-3 text-sm font-semibold text-danger empty:sr-only">
          {error}
        </p>
      </Sheet>
    </>
  );
}
