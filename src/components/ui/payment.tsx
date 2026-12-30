import { useId } from "react";
import { Coins, CreditCard, Money } from "@phosphor-icons/react/ssr";
import { PAYMENT_LABEL, PAYMENT_METHODS, type BuyInKind, type PaymentMethod } from "@/lib/domain";

const METHOD_ICON = { CASH: Money, CARD: CreditCard, POINTS: Coins } as const;

const METHOD_FILL: Record<PaymentMethod, string> = {
  CASH: "border-cash bg-cash text-cash-ink",
  CARD: "border-card bg-card text-card-ink",
  POINTS: "border-points bg-points text-points-ink",
};

export function PayButton({
  method,
  className = "",
  type = "button",
  ...props
}: Omit<React.ComponentProps<"button">, "children"> & { method: PaymentMethod }) {
  const Icon = METHOD_ICON[method];
  return (
    <button
      type={type}
      className={`inline-flex min-h-14 min-w-0 items-center justify-center gap-1.5 rounded-control border px-1.5 text-base font-semibold hover:brightness-96 active:scale-97 disabled:pointer-events-none disabled:opacity-45 ${METHOD_FILL[method]} ${className}`}
      {...props}
    >
      <Icon weight="bold" aria-hidden className="size-[18px] flex-none" />
      {PAYMENT_LABEL[method]}
    </button>
  );
}

/** 현금, 카드, 포인트 순서는 항상 같다. */
export function PayButtonRow({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-3 gap-2">{children}</div>;
}

/** 저장 버튼이 따로 있는 곳의 수단 선택. 고른 수단만 채운다. */
export function PayRadios({
  value,
  onChange,
  disabled = false,
}: {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  disabled?: boolean;
}) {
  const name = useId();
  return (
    <fieldset disabled={disabled} className="min-w-0 disabled:opacity-45">
      <legend className="mb-1 text-sm font-semibold">결제 수단</legend>
      <div className="grid grid-cols-3 gap-2">
        {PAYMENT_METHODS.map((method) => {
          const Icon = METHOD_ICON[method];
          return (
            <label
              key={method}
              className={`relative inline-flex min-h-14 cursor-pointer items-center justify-center gap-1.5 rounded-control border px-1.5 text-base font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${value === method ? METHOD_FILL[method] : "border-control-line bg-surface text-ink"}`}
            >
              <input
                type="radio"
                name={name}
                value={method}
                checked={value === method}
                onChange={() => onChange(method)}
                className="sr-only"
              />
              <Icon weight="bold" aria-hidden className="size-[18px] flex-none" />
              {PAYMENT_LABEL[method]}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* 모양 = 수단(원 현금, 네모 카드, 마름모 포인트), 채움 = 바인 / 테두리 = 리바이 */
const CHIP_SHAPE: Record<PaymentMethod, string> = {
  CASH: "before:inset-0 before:rounded-full",
  CARD: "before:inset-px before:rounded-sm",
  POINTS: "before:inset-[3px] before:rounded-sm before:rotate-45",
};

const CHIP_TONE: Record<PaymentMethod, Record<BuyInKind, string>> = {
  CASH: {
    INITIAL: "text-cash-ink before:border-cash before:bg-cash",
    RE_BUY: "text-cash before:border-cash",
  },
  CARD: {
    INITIAL: "text-card-ink before:border-card before:bg-card",
    RE_BUY: "text-card before:border-card",
  },
  POINTS: {
    INITIAL: "text-points-ink before:border-points before:bg-points",
    RE_BUY: "text-points before:border-points",
  },
};

export function BuyInChip({
  method,
  kind,
  label,
  isNew = false,
  small = false,
}: {
  method: PaymentMethod;
  kind: BuyInKind;
  /** 스크린리더용 문구. 예: "리바이 2 카드 50,000원". 없으면 장식으로 숨긴다. */
  label?: string;
  /** 방금 찍힌 표시 */
  isNew?: boolean;
  /** 범례용 20px */
  small?: boolean;
}) {
  return (
    <span
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      className={`relative isolate inline-grid flex-none place-items-center text-xs font-bold before:absolute before:-z-10 before:border-2 before:content-[''] ${small ? "size-5" : "size-6"} ${CHIP_SHAPE[method]} ${CHIP_TONE[method][kind]} ${isNew ? "animate-stamp" : ""}`}
    >
      {PAYMENT_LABEL[method].charAt(0)}
    </span>
  );
}
