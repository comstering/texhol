"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useToast } from "@/components/ui/toast";
import { clientRequest } from "@/lib/api/client";
import { ApiError, isUnknownResult } from "@/lib/api/graphql";
import { loginHref } from "@/lib/auth";
import { CHANGED, SAVE_FAILED, SAVE_UNKNOWN } from "@/lib/messages";
import { useMounted } from "@/lib/use-mounted";
import { correctionOutcome } from "./game";

export type SettingJob<Data> = {
  /** 같은 저장인지 가리는 값. 결과를 모른 뒤 다시 누른 것을 알아본다. */
  key: string;
  mutation: string;
  variables: Record<string, unknown>;
  /** 다시 읽은 값에 저장한 내용이 있는지 */
  applied: (latest: Data) => boolean;
  done: () => void;
  /** 오류를 시트 밖에서 보일 때. 없으면 error에 담는다. */
  fail?: (message: string) => void;
};

/**
 * 설정 화면(S-05, S-06)의 저장. 요청 키가 없는 mutation이라, 응답을 잃으면 다시 읽어 확인한다.
 * 이름·아이디는 겹칠 수 없어, 결과를 모른 뒤의 "이미 있어요"는 앞 요청이 저장한 것일 수 있다.
 */
export function useSettingSave<Data>({
  reload,
  onGone,
}: {
  reload: () => Promise<Data | null>;
  /** 고치려던 것이 사라졌다. */
  onGone?: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const mounted = useMounted();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [duplicate, setDuplicate] = useState(false);
  const running = useRef(false);
  const unknownKey = useRef<string | null>(null);

  function clear() {
    setError("");
    setDuplicate(false);
  }

  async function run({ key, mutation, variables, applied, done, fail = setError }: SettingJob<Data>) {
    if (running.current) return;
    running.current = true;
    const afterUnknown = unknownKey.current === key;
    unknownKey.current = null;
    setSaving(true);
    clear();
    try {
      await clientRequest(mutation, variables);
      if (mounted.current) await reload();
      done();
    } catch (cause) {
      const unsure = isUnknownResult(cause);
      const leftScreen = () =>
        toast.show({ text: unsure || afterUnknown ? SAVE_UNKNOWN : SAVE_FAILED, tone: "alert" });
      if (!mounted.current) return leftScreen();
      const code = cause instanceof ApiError ? cause.code : "NETWORK";
      if (code === "UNAUTHENTICATED") {
        return router.replace(loginHref(window.location.pathname));
      }
      const latest = await reload();
      if (!mounted.current) return leftScreen();
      const outcome = correctionOutcome(code, unsure, latest && applied(latest), afterUnknown);
      if (outcome === "saved") return done();
      if (outcome === "gone") {
        onGone?.();
        return toast.show({ text: CHANGED });
      }
      if (outcome === "duplicate") return setDuplicate(true);
      if (outcome === "unknown") unknownKey.current = key;
      fail(outcome === "unknown" ? SAVE_UNKNOWN : SAVE_FAILED);
    } finally {
      running.current = false;
      setSaving(false);
    }
  }

  return { run, saving, error, duplicate, clear };
}
