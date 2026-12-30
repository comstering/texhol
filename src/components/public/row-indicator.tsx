"use client";

import { useLinkStatus } from "next/link";
import { CaretRight, CircleNotch } from "@phosphor-icons/react/ssr";

/** 줄의 오른쪽 표시. 누른 뒤 다음 화면을 읽는 동안 회전한다. Link 안에서 쓴다. */
export function RowIndicator() {
  const { pending } = useLinkStatus();
  const Icon = pending ? CircleNotch : CaretRight;
  return (
    <span className="text-ink-2">
      <Icon weight="bold" aria-hidden className={`size-5 ${pending ? "animate-spin" : ""}`} />
      <span role="status" className="sr-only">
        {pending ? "불러오는 중…" : ""}
      </span>
    </span>
  );
}
