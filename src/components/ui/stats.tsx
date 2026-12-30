import { formatNumber } from "@/lib/format";

/** 모르는 값은 0이 아니라 "-"로 보인다. */
export function Stats({
  items,
}: {
  items: { label: string; value: number | null }[];
}) {
  return (
    <dl className="grid grid-flow-col auto-cols-fr rounded-control bg-surface py-1.5">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-col-reverse items-center leading-tight not-first:border-l not-first:border-line"
        >
          <dt className="text-xs text-ink-2">{item.label}</dt>
          <dd className="text-2xl font-extrabold tracking-tight">
            {item.value === null ? "-" : formatNumber(item.value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
