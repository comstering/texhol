"use client";

/** 휴대폰 전용 탭. 700px부터는 모든 칸이 함께 보이므로 숨긴다. */
export function SegmentedTabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  /** 저장 중에는 전환을 막는다. */
  disabled?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="sticky top-0 z-[5] grid auto-cols-fr grid-flow-col gap-1 rounded-control bg-surface-2 p-1 tab:hidden"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={tab.id === value}
          disabled={disabled}
          onClick={() => onChange(tab.id)}
          className="min-h-11 rounded-[calc(var(--radius-control)-3px)] font-semibold text-ink-2 aria-pressed:bg-seg-on aria-pressed:text-ink aria-pressed:shadow-sm disabled:opacity-45"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
