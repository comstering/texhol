import type { Metadata } from "next";
import Link from "next/link";
import { Signpost } from "@phosphor-icons/react/ssr";
import { buttonVariants } from "@/components/ui/button";
import { TopBar } from "@/components/ui/top-bar";

export const metadata: Metadata = {
  title: "페이지를 찾을 수 없어요 | TEXHOL",
};

export default function NotFound() {
  return (
    <>
      <TopBar title="페이지를 찾을 수 없어요" />
      <main className="mx-auto max-w-[640px] px-4 pt-4">
        <div className="grid justify-items-center gap-3 rounded-surface bg-surface px-5 py-8 text-center text-ink-2">
          <Signpost aria-hidden className="size-8" />
          <p>주소가 바뀌었거나 없는 지점이에요.</p>
          <Link href="/" className={buttonVariants({ variant: "primary" })}>
            지점 찾기로
          </Link>
        </div>
      </main>
    </>
  );
}
