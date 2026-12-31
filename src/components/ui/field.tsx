"use client";

import { createContext, use, useId } from "react";

type FieldContextValue = {
  id: string;
  describedBy: string | undefined;
  invalid: boolean;
};

const FieldContext = createContext<FieldContextValue | null>(null);

/** Field 안의 입력에 붙일 id·aria 속성 */
export function useFieldControl() {
  const field = use(FieldContext);
  if (!field) throw new Error("Field 안에서 써야 합니다.");
  return {
    id: field.id,
    "aria-describedby": field.describedBy,
    "aria-invalid": field.invalid || undefined,
  };
}

/** 라벨 위, 도움말 아래, 오류는 칸 아래. 오류 영역은 미리 렌더해 두고 글자만 바꾼다. */
export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") ||
    undefined;

  return (
    <FieldContext value={{ id, describedBy, invalid: Boolean(error) }}>
      <div className="grid min-w-0 gap-1">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        {children}
        {hint ? (
          <p id={hintId} className="text-sm text-ink-2">
            {hint}
          </p>
        ) : null}
        <p id={errorId} aria-live="polite" className="text-sm font-semibold text-danger empty:sr-only">
          {error}
        </p>
      </div>
    </FieldContext>
  );
}

export const inputClass =
  "min-h-12 w-full rounded-control border border-control-line bg-surface px-3.5 py-2.5 text-base aria-invalid:border-danger";

export function TextInput({
  className = "",
  ...props
}: Omit<React.ComponentProps<"input">, "id">) {
  const control = useFieldControl();
  return <input {...props} {...control} className={`${inputClass} ${className}`} />;
}

export function TextArea({
  className = "",
  ...props
}: Omit<React.ComponentProps<"textarea">, "id">) {
  const control = useFieldControl();
  return <textarea {...props} {...control} className={`${inputClass} resize-y ${className}`} />;
}

export function Select({
  className = "",
  ...props
}: Omit<React.ComponentProps<"select">, "id">) {
  const control = useFieldControl();
  return <select {...props} {...control} className={`${inputClass} ${className}`} />;
}
