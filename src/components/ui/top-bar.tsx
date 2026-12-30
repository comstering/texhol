import Link from "next/link";
import { CaretLeft } from "@phosphor-icons/react/ssr";
import { iconButtonClass } from "./button";

/** 화면 머리. 화면마다 h1은 여기 하나다. */
export function TopBar({
  title,
  back,
  brand = false,
  action,
}: {
  title: string;
  /** disabled: 저장 중에는 벗어나지 못하게 한다. */
  back?: { href: string; label: string; disabled?: boolean };
  /** P-01처럼 서비스 이름을 앞에 붙인다. */
  brand?: boolean;
  /** 오른쪽 행동 1개 */
  action?: React.ReactNode;
}) {
  return (
    <header className="flex min-h-16 items-center gap-2 border-b border-line bg-surface py-2 pr-[max(12px,env(safe-area-inset-right))] pl-[max(12px,env(safe-area-inset-left))] pt-[max(8px,env(safe-area-inset-top))]">
      {back?.disabled ? (
        // href 없는 a는 눌러도 이동하지 않는다.
        <a role="link" aria-disabled="true" aria-label={back.label} className={`${iconButtonClass} opacity-45`}>
          <CaretLeft weight="bold" aria-hidden />
        </a>
      ) : back ? (
        <Link href={back.href} aria-label={back.label} className={iconButtonClass}>
          <CaretLeft weight="bold" aria-hidden />
        </Link>
      ) : null}
      {brand ? (
        <span translate="no" className="px-1 text-lg font-extrabold tracking-tight">
          TEXHOL
        </span>
      ) : null}
      <h1 className="min-w-0 flex-1 truncate text-[17px] font-bold">{title}</h1>
      {action}
    </header>
  );
}
