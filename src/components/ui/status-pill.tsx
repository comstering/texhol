import { DoorOpen, HourglassMedium, LockSimple } from "@phosphor-icons/react/ssr";
import { GAME_STATUS_LABEL, type GameStatus } from "@/lib/domain";

const STATUS = {
  RECRUITING: { Icon: DoorOpen, tone: "bg-accent-soft text-ink" },
  EARLY_CLOSE: { Icon: HourglassMedium, tone: "bg-warn-soft text-warn" },
  CLOSED: { Icon: LockSimple, tone: "bg-surface-2 text-ink-2" },
} as const;

export function StatusPill({ status }: { status: GameStatus }) {
  const { Icon, tone } = STATUS[status];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${tone}`}
    >
      <Icon weight="bold" aria-hidden />
      {GAME_STATUS_LABEL[status]}
    </span>
  );
}
