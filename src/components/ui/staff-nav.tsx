"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CardsThree,
  Receipt,
  SlidersHorizontal,
  Storefront,
} from "@phosphor-icons/react/ssr";
import type { Role } from "@/lib/domain";

const ITEMS = [
  { href: "/staff", label: "오늘 운영", Icon: CardsThree, ownerOnly: false },
  { href: "/staff/report", label: "현황", Icon: Receipt, ownerOnly: false },
  { href: "/staff/settings/games", label: "게임 설정", Icon: SlidersHorizontal, ownerOnly: true },
  { href: "/staff/settings/store", label: "매장·계정", Icon: Storefront, ownerOnly: true },
] as const;

/** 휴대폰은 하단 고정 탭, 700px부터 상단 가로. 점장 항목은 스태프에게 렌더하지 않는다. */
export function StaffNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const items = ITEMS.filter((item) => role === "OWNER" || !item.ownerOnly);

  return (
    <nav
      aria-label="스태프 메뉴"
      className="fixed inset-x-0 bottom-0 z-10 grid auto-cols-fr grid-flow-col border-t border-line bg-surface px-2 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] tab:static tab:flex tab:gap-1 tab:border-t-0 tab:border-b tab:px-4 tab:py-1.5"
    >
      {items.map(({ href, label, Icon }) => {
        const current = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={current ? "page" : undefined}
            className={`grid min-h-13 content-center justify-items-center gap-0.5 rounded-control text-xs font-semibold tab:flex tab:min-h-11 tab:items-center tab:gap-2 tab:px-4 tab:text-[15px] ${current ? "bg-accent-soft text-ink" : "text-ink-2 hover:bg-surface-2"}`}
          >
            <Icon weight={current ? "bold" : "regular"} aria-hidden className="size-[22px] tab:size-[18px]" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
