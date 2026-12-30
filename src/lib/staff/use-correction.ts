"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useToast } from "@/components/ui/toast";
import { clientRequest } from "@/lib/api/client";
import { ApiError, isUnknownResult } from "@/lib/api/graphql";
import { loginHref } from "@/lib/auth";
import { CHANGED, SAVE_FAILED, SAVE_UNKNOWN } from "@/lib/messages";
import { useMounted } from "@/lib/use-mounted";
import { correctionOutcome, type GameData, type GameSessionData } from "./game";

/** 결과를 모르는 저장. 뒤의 조회에서 바꾼 내용이 보이면 저장된 것으로 마무리한다. */
export type PendingCorrection = {
  key: string;
  applied: (session: GameSessionData) => boolean;
  done: () => void;
};

export type CorrectionProps = {
  pendingRef: React.RefObject<PendingCorrection | null>;
  saving: boolean;
  setSaving: (saving: boolean) => void;
  onClose: () => void;
  reload: () => Promise<GameData | null>;
};

export type CorrectionJob = {
  mutation: string;
  input: Record<string, unknown>;
  /** 다시 읽은 값에 바꾼 내용이 있는지 */
  applied: (session: GameSessionData) => boolean;
  /** 고치려던 것이 그대로 남아 있는지. 아니면 다른 기기가 바꾼 것이라 닫는다. */
  untouched?: (session: GameSessionData) => boolean;
  /** 저장됐을 때. 알림을 내고 화면을 옮긴다. */
  done: () => void;
};

/**
 * 시트에서 하는 정정·변경의 저장. 요청 키가 없는 mutation이라, 응답을 잃으면 다시 읽어 확인한다.
 * onGone은 그사이 대상이 사라졌을 때 시트를 닫는다.
 */
export function useCorrection({
  pendingRef,
  saving,
  setSaving,
  reload,
  onGone,
}: Omit<CorrectionProps, "onClose"> & { onGone: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const mounted = useMounted();
  const [error, setError] = useState("");
  const [duplicate, setDuplicate] = useState(false);
  const running = useRef(false);

  function clear() {
    setError("");
    setDuplicate(false);
  }

  async function run({ mutation, input, applied, untouched, done }: CorrectionJob) {
    if (running.current) return;
    running.current = true;
    const key = `${mutation}${JSON.stringify(input)}`;
    const afterUnknown = pendingRef.current?.key === key;
    pendingRef.current = null;
    toast.dismissAction();
    setSaving(true);
    clear();
    try {
      await clientRequest(mutation, { input });
      if (mounted.current) await reload();
      done();
    } catch (cause) {
      const unsure = isUnknownResult(cause);
      const leftScreen = () =>
        toast.show({ text: unsure || afterUnknown ? SAVE_UNKNOWN : SAVE_FAILED, tone: "alert" });
      if (!mounted.current) return leftScreen();
      const code = cause instanceof ApiError ? cause.code : "NETWORK";
      if (code === "UNAUTHENTICATED") {
        return router.replace(loginHref(`${window.location.pathname}${window.location.search}`));
      }
      const latest = await reload();
      if (!mounted.current) return leftScreen();
      let outcome = correctionOutcome(code, unsure, latest && applied(latest.gameSession), afterUnknown);
      if (outcome !== "saved" && latest && untouched && !untouched(latest.gameSession)) outcome = "gone";
      if (outcome === "saved") return done();
      if (outcome === "gone") {
        onGone();
        return toast.show({ text: CHANGED });
      }
      if (outcome === "duplicate") return setDuplicate(true);
      if (outcome === "unknown") pendingRef.current = { key, applied, done };
      // 영업일이 지난 게임은 화면이 바뀌어 시트의 안내가 보이지 않는다.
      if (code === "FORBIDDEN") leftScreen();
      setError(outcome === "unknown" ? SAVE_UNKNOWN : SAVE_FAILED);
    } finally {
      running.current = false;
      // 화면이 바뀌어 시트가 사라져도 게임 화면의 잠금은 풀어야 한다.
      setSaving(false);
    }
  }

  return { run, saving, error, duplicate, clear };
}
