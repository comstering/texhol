"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { clientRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/graphql";
import { loginHref } from "@/lib/auth";
import { SAVE_FAILED } from "@/lib/messages";
import { useMounted } from "@/lib/use-mounted";
import { useSafeRefresh } from "./use-safe-refresh";

const CLOSE = `
  mutation CloseBusinessDay($input: CloseBusinessDayInput!) {
    closeBusinessDay(input: $input) { date }
  }
`;

/** 영업 마감. date는 화면에 보인 영업일이다(06:00을 넘겨도 다른 날을 닫지 않는다). */
export function CloseDay({
  date,
  games,
  reservations,
}: {
  date: string;
  games: number;
  reservations: number;
}) {
  const router = useRouter();
  const toast = useToast();
  const mounted = useMounted();
  const safeRefresh = useSafeRefresh();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function close() {
    setPending(true);
    setError("");
    try {
      await clientRequest(CLOSE, { input: { date } });
      toast.show({ text: "영업을 마감했어요" });
      if (!mounted.current) return;
      setOpen(false);
      router.refresh();
    } catch (cause) {
      if (!mounted.current) return toast.show({ text: SAVE_FAILED, tone: "alert" });
      if (cause instanceof ApiError && cause.code === "UNAUTHENTICATED") {
        return router.replace(loginHref("/staff"));
      }
      setError(SAVE_FAILED);
      void safeRefresh();
    } finally {
      if (mounted.current) setPending(false);
    }
  }

  return (
    <>
      <Button
        wide
        className="tab:w-auto"
        onClick={() => {
          // 다른 기기에서 바뀐 수를 다시 읽고 보인다.
          void safeRefresh();
          setError("");
          setOpen(true);
        }}
      >
        영업 마감
      </Button>
      <ConfirmDialog
        open={open}
        title="오늘 영업을 마감할까요?"
        confirmLabel="영업 마감"
        onConfirm={close}
        onClose={() => setOpen(false)}
        pending={pending}
        error={error}
      >
        남은 게임 {games}개가 종료되고 대기 예약 {reservations}건이 취소돼요. 기록은 현황에 남아요.
      </ConfirmDialog>
    </>
  );
}
