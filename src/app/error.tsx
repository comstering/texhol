"use client";

import { ArrowClockwise } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/feedback";
import { TopBar } from "@/components/ui/top-bar";

export default function ErrorPage({ unstable_retry }: { unstable_retry: () => void }) {
  return (
    <>
      <TopBar title="TEXHOL" />
      <main className="mx-auto max-w-[640px] px-4 pt-4">
        <ErrorState
          action={
            <Button onClick={unstable_retry}>
              <ArrowClockwise weight="bold" aria-hidden />
              다시 시도
            </Button>
          }
        />
      </main>
    </>
  );
}
