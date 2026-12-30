import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { clientRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/graphql";
import { loginHref } from "@/lib/auth";
import { useMounted } from "@/lib/use-mounted";

/** 다른 기기의 변경이 10초 안에 보이게 한다(AC-156). 요청 시간을 빼고 8초. */
const POLL_MS = 8_000;

/**
 * 스태프 화면의 조회. 화면이 보이는 동안 주기적으로 다시 읽는다.
 * 실패해도 보던 값은 둔다(failure에 오류 코드, loadedAt은 마지막 성공 시각).
 */
export function useStaffData<T>({
  query,
  variables,
  onData,
}: {
  query: string;
  /** 참조가 바뀌면 다시 읽는다. */
  variables?: Record<string, unknown>;
  /** 새 값을 반영할 때 부른다. 화면에서 펼친 대상이 그대로인지 확인하는 데 쓴다. */
  onData?: (next: T) => void;
}) {
  const router = useRouter();
  const mounted = useMounted();
  // 조회 대상이 바뀌면 앞 대상의 값과 오류를 보이지 않는다(S-04의 날짜).
  const target = useMemo(() => ({ query, variables }), [query, variables]);
  const [loaded, setLoaded] = useState<{ target: object; data: T; at: Date } | null>(null);
  const [failed, setFailed] = useState<{ target: object; code: string } | null>(null);
  const current = loaded?.target === target ? loaded : null;
  const data = current?.data ?? null;
  const failure = failed?.target === target ? failed.code : null;
  const loadedAt = current?.at ?? null;
  const latestRequest = useRef(0);
  const inFlight = useRef(0);
  const listener = useRef(onData);
  useEffect(() => {
    listener.current = onData;
  });

  /** 다시 읽어 화면에 반영하고 돌려준다. 실패하면 null. */
  const reload = useCallback(() => {
    const request = ++latestRequest.current;
    inFlight.current += 1;
    return clientRequest<T>(query, variables).then(
      (next) => {
        inFlight.current -= 1;
        // 늦게 온 앞선 응답으로 덮지 않는다.
        if (request === latestRequest.current) {
          setLoaded({ target, data: next, at: new Date() });
          setFailed(null);
          listener.current?.(next);
        }
        return next;
      },
      (cause: unknown) => {
        inFlight.current -= 1;
        if (!mounted.current) return null;
        const code = cause instanceof ApiError ? cause.code : "NETWORK";
        if (code === "UNAUTHENTICATED") {
          // 보던 화면(탭 포함)으로 돌아온다.
          router.replace(loginHref(`${window.location.pathname}${window.location.search}`));
        } else if (request === latestRequest.current) setFailed({ target, code });
        return null;
      },
    );
  }, [target, query, variables, router, mounted]);

  useEffect(() => {
    void reload();
    // 앞 요청을 기다리는 동안과 화면이 가려진 동안에는 읽지 않는다.
    const poll = () => {
      if (document.visibilityState === "visible" && inFlight.current === 0) void reload();
    };
    const timer = setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", poll);
    window.addEventListener("online", poll);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
      window.removeEventListener("online", poll);
    };
  }, [reload]);

  /** 첫 조회가 실패했을 때의 "다시 시도" */
  const retry = useCallback(() => {
    setFailed(null);
    void reload();
  }, [reload]);

  return { data, failure, loadedAt, reload, retry };
}
