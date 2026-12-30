"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { clientRequest } from "@/lib/api/client";
import { ApiError, isUnknownResult } from "@/lib/api/graphql";
import { loginHref } from "@/lib/auth";
import { formatMonthDay } from "@/lib/format";
import { SAVE_FAILED, SAVE_UNKNOWN } from "@/lib/messages";
import {
  closeSummary,
  leftBehind,
  type CloseTarget,
  type TodayData,
} from "@/lib/staff/today";
import { useMounted } from "@/lib/use-mounted";

const CLOSE = `
  mutation CloseBusinessDay($input: CloseBusinessDayInput!) {
    closeBusinessDay(input: $input) { date }
  }
`;

/**
 * 영업 마감. 남은 게임이 없으면 버튼만 숨긴다(확인창은 응답을 기다리는 동안 남아야 한다).
 */
export function CloseDay({
  date,
  games,
  reservations,
  focusId,
  reload,
}: CloseTarget & {
  /** 버튼이 사라질 때 초점을 받을 요소 */
  focusId: string;
  reload: () => Promise<TodayData | null>;
}) {
  const router = useRouter();
  const toast = useToast();
  const mounted = useMounted();
  // 확인창이 가리키는 영업일. 누른 순간에 고정해 06:00을 넘겨도 그날을 마감한다(AC-172).
  const [target, setTarget] = useState<CloseTarget | null>(null);
  const [checking, setChecking] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [focusRequest, setFocusRequest] = useState(0);
  const attempt = useRef(0);
  // 마지막으로 본 영업일의 값과, 06:00이 지나 화면에서 밀려난 영업일
  const [seen, setSeen] = useState<CloseTarget>({ date, games, reservations });
  const [left, setLeft] = useState<CloseTarget | null>(null);
  // 읽은 값이 바뀌면 렌더 중에 맞춘다. 읽기 전(date가 빈 값)은 건너뛴다.
  const read = `${date}|${games}|${reservations}`;
  const [lastRead, setLastRead] = useState(read);
  if (date && read !== lastRead) {
    setLastRead(read);
    setLeft(leftBehind(seen, date, left));
    setSeen({ date, games, reservations });
  }

  // 대화상자가 연 버튼에 초점을 돌려준 뒤에 실행된다(자식 effect가 먼저다).
  useEffect(() => {
    if (focusRequest) document.getElementById(focusId)?.focus();
  }, [focusRequest, focusId]);

  /** 남은 수를 읽는다. 그 영업일이 이미 지났거나 서버에 닿지 않으면 null. */
  async function readRemaining(day: string) {
    const latest = await reload();
    if (latest?.businessDay.date !== day) return null;
    return closeSummary(latest.businessDay.gameSessions);
  }

  function dismiss() {
    attempt.current += 1;
    setTarget(null);
    setChecking(false);
    // 연 버튼이 사라졌으면 대화상자가 초점을 돌려줄 곳이 없다. 제목으로 옮긴다.
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) document.getElementById(focusId)?.focus();
    });
  }

  function finish(text: string) {
    attempt.current += 1;
    toast.show({ text });
    setTarget(null);
    setFocusRequest((count) => count + 1);
    void reload();
  }

  async function openDialog(shown: CloseTarget) {
    const request = ++attempt.current;
    setTarget(shown);
    setError("");
    setChecking(true);
    // 다른 기기에서 바뀐 수를 읽은 뒤에 확정할 수 있다.
    const latest = await readRemaining(shown.date);
    if (!mounted.current || attempt.current !== request) return;
    setChecking(false);
    if (!latest) return;
    if (latest.games === 0) return finish("이미 영업을 마감했어요");
    setTarget({ date: shown.date, ...latest });
  }

  async function close() {
    if (!target) return;
    setPending(true);
    setError("");
    try {
      await clientRequest(CLOSE, { input: { date: target.date } });
      if (!mounted.current) return toast.show({ text: "영업을 마감했어요" });
      // 마감한 날은 곧바로 06:00이 지나도 다시 남기지 않는다.
      setSeen((value) =>
        value.date === target.date ? { ...value, games: 0, reservations: 0 } : value,
      );
      setLeft((value) => (value?.date === target.date ? null : value));
      finish("영업을 마감했어요");
    } catch (cause) {
      const failureText = isUnknownResult(cause) ? SAVE_UNKNOWN : SAVE_FAILED;
      if (!mounted.current) return toast.show({ text: failureText, tone: "alert" });
      if (cause instanceof ApiError && cause.code === "UNAUTHENTICATED") {
        return router.replace(loginHref("/staff"));
      }
      // 저장됐는데 응답만 잃었을 수 있다.
      const latest = await readRemaining(target.date);
      if (!mounted.current) return toast.show({ text: failureText, tone: "alert" });
      if (latest?.games === 0) return finish("영업을 마감했어요");
      setError(latest ? SAVE_FAILED : failureText);
    } finally {
      if (mounted.current) setPending(false);
    }
  }

  return (
    <>
      {/* 주 행동과 떨어뜨린다. */}
      {left ? (
        <div className="mt-10 grid gap-2">
          <p className="text-sm font-semibold">
            {formatMonthDay(left.date)} 영업을 아직 마감하지 않았다면 눌러 주세요.
          </p>
          <Button wide className="tab:w-auto tab:justify-self-start" onClick={() => openDialog(left)}>
            {formatMonthDay(left.date)} 영업 마감
          </Button>
        </div>
      ) : null}
      {games > 0 ? (
        <div className={left ? "mt-3" : "mt-10"}>
          <Button wide className="tab:w-auto" onClick={() => openDialog({ date, games, reservations })}>
            {/* 지난 영업일 버튼과 함께 있으면 어느 날인지 적는다. */}
            {left ? `${formatMonthDay(date)} 영업 마감` : "영업 마감"}
          </Button>
        </div>
      ) : null}
      <ConfirmDialog
        open={target !== null}
        // "오늘"이라고 쓰지 않는다. 06:00이 지나면 어느 날인지 헷갈린다.
        title={target ? `${formatMonthDay(target.date)} 영업을 마감할까요?` : ""}
        confirmLabel="영업 마감"
        onConfirm={close}
        onClose={dismiss}
        pending={pending}
        confirmDisabled={checking}
        error={error}
      >
        남은 게임 {target?.games}개가 종료되고 대기 예약 {target?.reservations}건이 취소돼요. 기록은
        현황에 남아요.
      </ConfirmDialog>
    </>
  );
}
