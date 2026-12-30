"use client";

import { useEffect, useRef, useState } from "react";
import { CircleNotch, Warning, X } from "@phosphor-icons/react/ssr";
import { Button, IconButton } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { MoneyInput } from "@/components/ui/money-input";
import { PayButton, PayButtonRow } from "@/components/ui/payment";
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/domain";
import { AMOUNT_BLANK, AMOUNT_OVER } from "@/lib/messages";
import { MAX_PAYMENT } from "@/lib/staff/game";

/** O-1: 줄 안에 펼치는 결제. 대화상자가 아니고, 수단을 누르면 바로 저장한다. */
export function PayPanel({
  kind,
  name,
  defaultAmount,
  limit,
  saving,
  blocked,
  error,
  onPay,
  onClose,
}: {
  kind: "바인" | "리바이";
  name: string;
  defaultAmount: number;
  /** 넘기려는 리바이 한도. 넘지 않으면 null */
  limit: number | null;
  saving: boolean;
  /** 다른 줄의 저장을 기다리는 중 */
  blocked: boolean;
  /** 저장 실패 안내. 없으면 빈 값 */
  error: string;
  onPay: (method: PaymentMethod, amount: number, allowOverLimit: boolean) => void;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState<number | null>(defaultAmount);
  const [amountError, setAmountError] = useState("");
  const [override, setOverride] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const warn = limit !== null && !override;
  const locked = saving || blocked;

  // 어떤 수단에도 초점을 두지 않는다. Enter를 연달아 눌러 결제가 기록되면 안 된다.
  // 닫히면 연 버튼으로, 줄이 없어졌으면 목록 제목으로 초점을 돌려준다.
  useEffect(() => {
    // 눌린 버튼에 초점이 가지 않는 브라우저가 있어 줄에서 찾는다.
    const opener = panelRef.current?.closest("li")?.querySelector<HTMLButtonElement>("button[aria-expanded]");
    const section = panelRef.current?.closest("section");
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      requestAnimationFrame(() => {
        // 다른 줄을 펼쳤으면 초점이 이미 옮겨 갔다.
        if (document.activeElement !== document.body) return;
        const target = opener?.isConnected ? opener : section?.querySelector("h3");
        target?.focus({ preventScroll: true });
      });
    };
  }, []);
  // 펼친 줄 전체가 고정 탭·버튼에 가리지 않게 한다(줄의 scroll-margin).
  useEffect(() => {
    panelRef.current?.closest("li")?.scrollIntoView({ block: "nearest" });
  }, [warn, error, amountError]);

  function choose(method: PaymentMethod) {
    const problem = amount === null ? AMOUNT_BLANK : amount > MAX_PAYMENT ? AMOUNT_OVER : "";
    if (amount === null || problem) {
      setAmountError(problem);
      return inputRef.current?.focus();
    }
    onPay(method, amount, override);
  }

  return (
    // 줄의 내용 아래 한 줄을 다 쓴다. 넓은 화면에서는 오른쪽에 붙인다.
    <div className="flex basis-full justify-end">
      <div
        ref={panelRef}
        role="group"
        aria-label={`${name} ${kind === "바인" ? "참가" : "리바이"} 결제`}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !locked && !event.nativeEvent.isComposing) onClose();
        }}
        className="grid w-full max-w-120 gap-2 focus:outline-none"
      >
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <Field label={`${kind} 금액`} error={amountError}>
              <MoneyInput
                ref={inputRef}
                value={amount}
                disabled={locked}
                onChange={(value) => {
                  setAmount(value);
                  setAmountError("");
                }}
              />
            </Field>
          </div>
          <IconButton aria-label="결제 창 닫기" disabled={locked} onClick={onClose} className="mt-6">
            <X weight="bold" aria-hidden />
          </IconButton>
        </div>
        {warn ? (
          <>
            <p className="flex items-center gap-1.5 rounded-control bg-warn-soft px-3 py-2 text-sm font-bold text-warn">
              <Warning weight="bold" aria-hidden className="size-[18px] flex-none" />
              리바이 한도 {limit}회를 넘어요.
            </p>
            <Button wide disabled={locked} onClick={() => setOverride(true)}>
              한도를 넘겨서 기록하기
            </Button>
          </>
        ) : (
          <PayButtonRow>
            {PAYMENT_METHODS.map((method) => (
              <PayButton key={method} method={method} disabled={locked} onClick={() => choose(method)} />
            ))}
          </PayButtonRow>
        )}
        <p role="status" className="flex items-center gap-1.5 text-sm font-semibold empty:sr-only">
          {saving ? (
            <>
              <CircleNotch weight="bold" aria-hidden className="animate-spin" />
              저장 중…
            </>
          ) : null}
        </p>
        <p role="alert" className="text-sm font-semibold text-danger empty:sr-only">
          {error}
        </p>
      </div>
    </div>
  );
}
