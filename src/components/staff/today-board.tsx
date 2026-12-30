"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowClockwise, CardsThree } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { clientRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/graphql";
import { loginHref } from "@/lib/auth";
import type { Role } from "@/lib/domain";
import { formatBusinessDate } from "@/lib/format";
import { closeSummary, type TodayData } from "@/lib/staff/today";
import { useMounted } from "@/lib/use-mounted";
import { CloseDay } from "./close-day";
import { GameList } from "./game-list";
import { OpenGame } from "./open-game";

const TODAY = `
  query Today {
    businessDay {
      date
      gameSessions { id game { name } round startTime status waitingCount entryCount activeCount }
    }
    games { id name startTime buyInAmount nextRound }
  }
`;

const HEADING_ID = "today-heading";

/** S-02 본문. 저장 뒤에도 다시 읽어야 해서 브라우저에서 읽는다. */
export function TodayBoard({ role }: { role: Role }) {
  const router = useRouter();
  const mounted = useMounted();
  const [today, setToday] = useState<TodayData | null>(null);
  const [failed, setFailed] = useState(false);
  const latestRequest = useRef(0);

  /** 다시 읽어 화면에 반영하고 돌려준다. 실패하면 보던 목록을 두고 null. */
  const reload = useCallback(() => {
    const request = ++latestRequest.current;
    return clientRequest<TodayData>(TODAY).then(
      (next) => {
        // 늦게 온 앞선 응답으로 덮지 않는다.
        if (request === latestRequest.current) setToday(next);
        return next;
      },
      (cause: unknown) => {
        if (!mounted.current) return null;
        if (cause instanceof ApiError && cause.code === "UNAUTHENTICATED") {
          router.replace(loginHref("/staff"));
        } else if (request === latestRequest.current) {
          setFailed(true);
        }
        return null;
      },
    );
  }, [router, mounted]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const sessions = today?.businessDay.gameSessions;

  return (
    <main className="mx-auto w-full max-w-310 px-4 py-5 pb-[max(32px,env(safe-area-inset-bottom))]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id={HEADING_ID} tabIndex={-1} className="text-xl font-bold focus:outline-none">
            {today ? `${formatBusinessDate(today.businessDay.date)} 영업` : "오늘 영업"}
          </h2>
          <p className="mt-1 text-sm text-ink-2">새벽 6시 전까지 같은 영업일이에요.</p>
        </div>
        {/* 목록이 바뀌어도 열린 시트가 사라지지 않게 늘 여기에 둔다. */}
        <OpenGame today={today} role={role} reload={reload} />
      </div>
      {!sessions ? (
        failed ? (
          <ErrorState
            action={
              <Button
                onClick={() => {
                  setFailed(false);
                  void reload();
                }}
              >
                <ArrowClockwise weight="bold" aria-hidden />
                다시 시도
              </Button>
            }
          />
        ) : (
          <Skeleton />
        )
      ) : sessions.length > 0 ? (
        <GameList sessions={sessions} />
      ) : (
        <EmptyState icon={<CardsThree aria-hidden />} title="오늘 연 게임이 없어요" />
      )}
      <CloseDay
        date={today?.businessDay.date ?? ""}
        {...closeSummary(sessions ?? [])}
        focusId={HEADING_ID}
        reload={reload}
      />
    </main>
  );
}
