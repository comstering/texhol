"use client";

import { createContext, use, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

export type ToastMessage = {
  text: string;
  /** 저장 실패는 alert */
  tone?: "status" | "alert";
  /** 예: "정정". 있으면 5초 동안 보인다. */
  action?: { label: string; onClick: () => void };
};

type ToastContextValue = {
  toast: (ToastMessage & { key: number }) | null;
  show: (message: ToastMessage) => void;
  dismiss: () => void;
  dismissAction: () => void;
  activeOutlet: string | null;
  register: (outlet: string) => () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

function useToastContext() {
  const context = use(ToastContext);
  if (!context) throw new Error("ToastProvider 안에서 써야 합니다.");
  return context;
}

export function useToast() {
  const { show, dismiss, dismissAction } = useToastContext();
  return useMemo(() => ({ show, dismiss, dismissAction }), [show, dismiss, dismissAction]);
}

/** 화면에 알림은 하나만 둔다. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<(ToastMessage & { key: number }) | null>(null);
  const [outlets, setOutlets] = useState<string[]>([]);
  const nextKey = useRef(0);

  const show = useCallback((message: ToastMessage) => {
    nextKey.current += 1;
    setToast({ ...message, key: nextKey.current });
  }, []);
  const dismiss = useCallback(() => setToast(null), []);
  // 동작이 달린 알림(정정)은 다른 저장을 시작하거나 화면을 벗어나면 거둔다.
  const dismissAction = useCallback(() => setToast((current) => (current?.action ? null : current)), []);
  const register = useCallback((outlet: string) => {
    setOutlets((current) => [...current, outlet]);
    return () => setOutlets((current) => current.filter((item) => item !== outlet));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(dismiss, toast.action ? 5000 : 2600);
    return () => clearTimeout(timer);
  }, [toast, dismiss]);

  const value = useMemo(
    () => ({ toast, show, dismiss, dismissAction, register, activeOutlet: outlets.at(-1) ?? null }),
    [toast, show, dismiss, dismissAction, register, outlets],
  );

  return (
    <ToastContext value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(96px+env(safe-area-inset-bottom))] z-20 flex justify-center px-4 tab:bottom-6">
        <ToastRegion active={outlets.length === 0} />
      </div>
    </ToastContext>
  );
}

/**
 * 대화상자 바닥의 알림 자리. 모달 바깥은 스크린리더가 읽지 않으므로
 * 시트가 열려 있으면 알림을 시트 안에 낸다.
 */
export function ToastOutlet({ open }: { open: boolean }) {
  const id = useId();
  const { register, activeOutlet } = useToastContext();

  useEffect(() => {
    if (!open) return;
    return register(id);
  }, [open, register, id]);

  return (
    <div className="sticky bottom-0 flex justify-center">
      <ToastRegion active={activeOutlet === id} />
    </div>
  );
}

/** status·alert 영역을 항상 렌더해 두고 글자만 바꾼다. */
function ToastRegion({ active }: { active: boolean }) {
  const { toast, dismiss } = useToastContext();
  const current = active ? toast : null;
  const tone = current?.tone ?? "status";

  return (
    <>
      <div role="status">{tone === "status" ? <ToastBody toast={current} onDone={dismiss} /> : null}</div>
      <div role="alert">{tone === "alert" ? <ToastBody toast={current} onDone={dismiss} /> : null}</div>
    </>
  );
}

function ToastBody({
  toast,
  onDone,
}: {
  toast: (ToastMessage & { key: number }) | null;
  onDone: () => void;
}) {
  if (!toast) return null;
  const { action } = toast;
  return (
    <div
      key={toast.key}
      className="pointer-events-auto mt-2 flex w-fit max-w-full animate-toast items-center gap-3.5 rounded-control bg-ink px-4.5 py-3 text-[15px] font-semibold text-bg"
    >
      <span>{toast.text}</span>
      {action ? (
        <button
          type="button"
          onClick={() => {
            onDone();
            action.onClick();
          }}
          className="-my-2.5 -mr-2.5 min-h-11 flex-none rounded-control px-3 font-extrabold underline underline-offset-3 focus-visible:outline-bg"
        >
          {action.label}
        </button>
      ) : null}
    </div>
  );
}
