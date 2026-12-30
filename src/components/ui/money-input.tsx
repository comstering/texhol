"use client";

import { useImperativeHandle, useLayoutEffect, useReducer, useRef } from "react";
import { caretAfterDigits, formatNumber, parseAmount } from "@/lib/format";
import { useFieldControl } from "./field";

const countDigits = (text: string) => text.replace(/\D/g, "").length;

/**
 * 원 단위 금액 칸. 빈 칸은 null이고 0원과 구분한다. 음수는 입력되지 않는다.
 * Field 안에서 쓴다.
 */
export function MoneyInput({
  value,
  onChange,
  ref,
  className = "",
  max,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange" | "id" | "type" | "max"> & {
  value: number | null;
  onChange: (value: number | null) => void;
  /** 넘는 입력은 받지 않는다. */
  max?: number;
}) {
  const control = useFieldControl();
  const inputRef = useRef<HTMLInputElement>(null);
  // 값이 그대로인 입력(구분자 삭제, 문자)에도 다시 렌더해 글자와 커서를 되돌린다.
  const [, rerender] = useReducer((count: number) => count + 1, 0);
  useImperativeHandle(ref, () => inputRef.current!, []);
  const digitsBeforeCaret = useRef<number | null>(null);
  const text = value === null ? "" : formatNumber(value);

  // 구분자를 다시 넣으면 커서가 끝으로 튀므로 같은 숫자 뒤로 되돌린다.
  useLayoutEffect(() => {
    const input = inputRef.current;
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
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={text}
        onChange={(event) => {
          const { value: raw, selectionStart } = event.target;
          const digitsBefore = countDigits(raw.slice(0, selectionStart ?? raw.length));
          const next = parseAmount(raw);
          rerender();
          if (next === undefined || (max !== undefined && next !== null && next > max)) {
            // 자릿수를 넘으면 이전 값을 두고 커서도 입력 전 자리로 돌린다.
            digitsBeforeCaret.current = digitsBefore - (countDigits(raw) - countDigits(text));
            return;
          }
          digitsBeforeCaret.current = digitsBefore;
          onChange(next);
        }}
        className={`min-h-12 w-full min-w-0 rounded-control border border-control-line bg-surface px-2.5 text-right text-lg font-bold aria-invalid:border-danger ${className}`}
      />
      <span aria-hidden>원</span>
    </div>
  );
}
