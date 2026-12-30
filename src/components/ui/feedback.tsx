import { WarningCircle } from "@phosphor-icons/react/ssr";

export function EmptyState({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  /** 다음에 할 일 */
  description?: string;
  /** 행동 버튼 */
  children?: React.ReactNode;
}) {
  return (
    <div className="grid justify-items-center gap-1.5 rounded-surface bg-surface px-5 py-8 text-center text-ink-2 [&>svg]:size-8">
      {icon}
      <p className="text-[17px] font-bold text-ink">{title}</p>
      {description ? <p>{description}</p> : null}
      {children ? <div className="mt-2">{children}</div> : null}
    </div>
  );
}

/** 결과와 같은 높이의 줄 */
export function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-busy="true" className="grid gap-2">
      <span className="sr-only">불러오는 중…</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} aria-hidden className="h-[68px] animate-pulse-soft rounded-surface bg-surface" />
      ))}
    </div>
  );
}

export function ErrorState({ action }: { action: React.ReactNode }) {
  return (
    <div role="alert" className="grid justify-items-center gap-1.5 rounded-surface bg-surface px-5 py-8 text-center text-ink-2">
      <WarningCircle aria-hidden className="size-8" />
      <p className="text-[17px] font-bold text-ink">불러오지 못했어요</p>
      <p>연결을 확인하고 다시 시도해 주세요.</p>
      <div className="mt-2">{action}</div>
    </div>
  );
}

export function Notice({
  icon,
  tone = "default",
  children,
}: {
  icon: React.ReactNode;
  tone?: "default" | "warn";
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex items-start gap-2 rounded-control border px-3 py-2.5 text-sm font-semibold [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:flex-none ${tone === "warn" ? "border-warn bg-warn-soft text-warn" : "border-control-line"}`}
    >
      {icon}
      <div>{children}</div>
    </div>
  );
}
