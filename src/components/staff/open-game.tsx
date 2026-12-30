"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CircleNotch, Plus } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { inputClass } from "@/components/ui/field";
import { clientRequest } from "@/lib/api/client";
import { ApiError, isUnknownResult } from "@/lib/api/graphql";
import { loginHref } from "@/lib/auth";
import type { Role } from "@/lib/domain";
import { formatWon } from "@/lib/format";
import { SAVE_FAILED, SAVE_UNKNOWN } from "@/lib/messages";
import {
  settledOpenAttempts,
  type OpenableGame,
  type OpenAttempt,
  type TodayData,
} from "@/lib/staff/today";
import { useMounted } from "@/lib/use-mounted";

const OPEN = `
  mutation OpenGameSession($input: OpenGameSessionInput!) {
    openGameSession(input: $input) { gameSession { round game { name } } }
  }
`;

/** O-4 게임 열기. 줄의 버튼을 누르면 확인 없이 열린다. */
export function OpenGame({
  today,
  role,
  reload,
}: {
  /** 아직 읽지 못했으면 null */
  today: TodayData | null;
  role: Role;
  reload: () => Promise<TodayData | null>;
}) {
  const date = today?.businessDay.date ?? "";
  const games = today?.games ?? [];
  const router = useRouter();
  const toast = useToast();
  const mounted = useMounted();
  const [open, setOpen] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [emptyTimeId, setEmptyTimeId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const times = useRef(new Map<string, HTMLInputElement>());
  // 키는 "영업일·게임·버튼에 보인 부"마다 하나다. 그 부를 열려는 요청은 다시 눌러도 같은 키라
  // 두 번 열리지 않고, 목록이 다시 읽혀 다음 부가 보이면 새 키가 된다. 시트를 닫아도 남긴다.
  const requestIds = useRef(new Map<string, string>());
  // 결과를 모르는 시도. 화면은 뒤에서 다시 읽히므로 나중에 확인될 수 있다.
  const [unknown, setUnknown] = useState<OpenAttempt[]>([]);
  const settled = settledOpenAttempts(unknown, today);
  const settledMessage = [...new Set(settled.map((item) => item.message))].join(" ");

  /** 확인된 결과를 알렸으면 잊는다. */
  function forgetSettled() {
    setUnknown((list) => list.filter((item) => settledOpenAttempts([item], today).length === 0));
  }

  async function openSession(game: OpenableGame) {
    // 앞 시도가 저장된 것으로 확인됐으면 보내지 않는다. 눌린 버튼은 이미 다음 부일 수 있다.
    const done = settled.find((item) => item.gameId === null || item.gameId === game.id);
    if (done) {
      forgetSettled();
      return finish(done.message);
    }

    const startTime = times.current.get(game.id)?.value ?? "";
    setError("");
    setEmptyTimeId(startTime ? null : game.id);
    if (!startTime) return times.current.get(game.id)?.focus();

    const key = `${date}|${game.id}|${game.nextRound}`;
    const clientRequestId = requestIds.current.get(key) ?? crypto.randomUUID();
    requestIds.current.set(key, clientRequestId);
    setPendingId(game.id);
    try {
      const { openGameSession } = await clientRequest<{
        openGameSession: { gameSession: { round: number; game: { name: string } } };
      }>(OPEN, { input: { clientRequestId, gameId: game.id, startTime } });
      const { gameSession } = openGameSession;
      const text = `${gameSession.game.name} ${gameSession.round}부를 열었어요`;
      if (!mounted.current) return toast.show({ text });
      setUnknown((list) => list.filter((item) => item.gameId !== game.id));
      finish(text);
    } catch (cause) {
      const failureText = isUnknownResult(cause) ? SAVE_UNKNOWN : SAVE_FAILED;
      if (!mounted.current) return toast.show({ text: failureText, tone: "alert" });
      if (cause instanceof ApiError && cause.code === "UNAUTHENTICATED") {
        return router.replace(loginHref("/staff"));
      }
      // 저장됐는데 응답만 잃었을 수 있다. 다시 읽어 확인한다.
      const latest = await reload();
      if (!mounted.current) return toast.show({ text: failureText, tone: "alert" });
      const attempt = { date, gameId: game.id, name: game.name, round: game.nextRound };
      // 그 사이 06:00이 지났거나 열려 있으면 목록을 보게 한다.
      const [outcome] = settledOpenAttempts([attempt], latest);
      if (outcome) return finish(outcome.message);
      setUnknown((list) => [...list.filter((item) => item.gameId !== game.id), attempt]);
      setError(latest ? SAVE_FAILED : failureText);
    } finally {
      if (mounted.current) setPendingId(null);
    }
  }

  function finish(text: string) {
    toast.show({ text });
    setOpen(false);
    setError("");
    void reload();
  }

  /** 시트를 열거나 닫을 때, 그 사이 확인된 결과를 알린다. */
  function announceSettled() {
    if (!settledMessage) return;
    toast.show({ text: settledMessage });
    forgetSettled();
  }

  function close() {
    announceSettled();
    setOpen(false);
    setError("");
    setEmptyTimeId(null);
  }

  const pending = pendingId !== null;

  return (
    <>
      <Button
        variant="primary"
        disabled={!today}
        onClick={() => {
          announceSettled();
          setError("");
          setOpen(true);
        }}
      >
        <Plus weight="bold" aria-hidden />
        게임 열기
      </Button>
      <Sheet open={open} title="게임 열기" onClose={close} busy={pending}>
        {games.length === 0 ? (
          <div className="py-4 text-center">
            <p className="font-bold">열 수 있는 게임 종류가 없어요</p>
            {role === "STAFF" ? (
              <p className="mt-1 text-sm text-ink-2">점장에게 게임 종류를 요청해 주세요.</p>
            ) : null}
          </div>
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
          {settledMessage || error}
        </p>
      </Sheet>
    </>
  );
}
