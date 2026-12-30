"use client";

import { useLayoutEffect, useRef } from "react";
import { caretAfterDigits, formatNumber, parseAmount } from "@/lib/format";
import { useFieldControl } from "./field";

/**
 * 원 단위 금액 칸. 빈 칸은 null이고 0원과 구분한다. 음수는 입력되지 않는다.
 * Field 안에서 쓴다.
 */
export function MoneyInput({
  value,
  onChange,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange" | "id" | "type"> & {
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  const control = useFieldControl();
  const ref = useRef<HTMLInputElement>(null);
  const digitsBeforeCaret = useRef<number | null>(null);
  const text = value === null ? "" : formatNumber(value);

  // 구분자를 다시 넣으면 커서가 끝으로 튀므로 같은 숫자 뒤로 되돌린다.
  useLayoutEffect(() => {
    const input = ref.current;
    const digits = digitsBeforeCaret.current;
    if (!input || digits === null) return;
    digitsBeforeCaret.current = null;
    const caret = caretAfterDigits(input.value, digits);
    input.setSelectionRange(caret, caret);
  });

  return (
    <div className="flex items-center gap-2">
      <input
        {...props}
        {...control}
        ref={ref}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={text}
        onChange={(event) => {
          const { value: raw, selectionStart } = event.target;
          digitsBeforeCaret.current = raw
            .slice(0, selectionStart ?? raw.length)
            .replace(/\D/g, "").length;
          onChange(parseAmount(raw));
        }}
        className="min-h-12 w-full min-w-0 rounded-control border border-control-line bg-surface px-2.5 text-right text-lg font-bold aria-invalid:border-danger"
      />
      <span aria-hidden>원</span>
    </div>
  );
}
