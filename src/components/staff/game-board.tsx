"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowClockwise, CardsThree, MagnifyingGlass } from "@phosphor-icons/react/ssr";
import { Button, buttonVariants, IconButton } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { inputClass } from "@/components/ui/field";
import { GameSwitcher } from "@/components/ui/game-switcher";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { Stats } from "@/components/ui/stats";
import { StatusPill } from "@/components/ui/status-pill";
import { GAME_TABS, searchByNickname, type GameData, type GameTab } from "@/lib/staff/game";
import { useStaffData } from "@/lib/staff/use-staff-data";
import { EntryList, PaymentTable, WaitingList } from "./game-panels";
import { OfflineNotice } from "./offline-notice";

const PAYMENT_FIELDS = "buyIn { count amount } rebuy { count amount } total { count amount }";
const GAME = `
  query Game($id: ID!) {
    gameSession(id: $id) {
      id round status game { name }
      waitingCount entryCount activeCount totalEntries
      reservations { id number nickname arrivalTime }
      entries { id nickname status buyIns { id type paymentMethod amount } }
      payments {
        cash { ${PAYMENT_FIELDS} }
        card { ${PAYMENT_FIELDS} }
        points { ${PAYMENT_FIELDS} }
        total { ${PAYMENT_FIELDS} }
      }
    }
    businessDay { gameSessions { id game { name } round status } }
  }
`;

/** 없거나 다른 매장이거나, 스태프가 지난 영업일 게임을 연 경우 */
const MISSING = new Set(["NOT_FOUND", "FORBIDDEN", "INVALID_INPUT"]);

/** S-03 본문 */
export function GameBoard({ id }: { id: string }) {
  const variables = useMemo(() => ({ id }), [id]);
  const { data, failure, loadedAt, retry } = useStaffData<GameData>({
    query: GAME,
    variables,
  });
  // 탭은 URL(?tab=)에서 읽는다. 뒤로 가기 뒤에도 주소와 같게 보인다.
  const tabParam = useSearchParams().get("tab");
  const tab = GAME_TABS.find((item) => item === tabParam) ?? "waiting";
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  if (failure && MISSING.has(failure)) {
    return (
      <main className="mx-auto w-full max-w-110 px-4 py-5">
        <EmptyState icon={<CardsThree aria-hidden />} title="게임을 찾을 수 없어요">
          <Link href="/staff" className={buttonVariants()}>
            오늘 운영으로
          </Link>
        </EmptyState>
      </main>
    );
  }

  const session = data?.gameSession;
  const failedToLoad = !data && failure !== null;
  const searching = search.trim() !== "";
  const reservations = searchByNickname(session?.reservations ?? [], search);
  const entries = searchByNickname(session?.entries ?? [], search);
  // 휴대폰은 고른 탭만, 700px부터는 모두 보인다.
  const panel = (name: GameTab) => (tab === name ? "" : "max-tab:hidden");

  return (
    <main className="pb-[max(32px,env(safe-area-inset-bottom))]">
      {data ? (
        <GameSwitcher
          games={data.businessDay.gameSessions.map((item) => ({
            id: item.id,
            name: item.game.name,
            session: item.round,
            status: item.status,
          }))}
          currentId={id}
          // 지금 게임을 다시 누르면 보던 탭을 둔다.
          hrefFor={(gameId) =>
            gameId === id && tabParam ? `/staff/games/${gameId}?tab=${tab}` : `/staff/games/${gameId}`
          }
        />
      ) : null}
      <div className="mx-auto grid w-full max-w-310 grid-cols-1 gap-3 px-4 py-3">
        <OfflineNotice since={data && failure ? loadedAt : null} />
        {session ? (
          <h2 className="sr-only">
            {session.game.name} {session.round}부
          </h2>
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          {session ? <StatusPill status={session.status} /> : null}
          <div className="order-last w-full tab:order-none tab:w-auto tab:flex-1">
            <Stats
              items={[
                { label: "대기", value: session?.waitingCount ?? null },
                { label: "인원", value: session?.entryCount ?? null },
                { label: "참가 중", value: session?.activeCount ?? null },
                { label: "총 엔트리", value: session?.totalEntries ?? null },
              ]}
            />
          </div>
          <IconButton
            aria-label="닉네임 검색"
            aria-expanded={searchOpen}
            className="ml-auto desk:hidden"
            onClick={() => {
              setSearchOpen(!searchOpen);
              setSearch("");
            }}
          >
            <MagnifyingGlass weight="bold" aria-hidden />
          </IconButton>
          {/* PC는 늘 보이고, 좁으면 아이콘으로 연다. */}
          <div className={`order-last w-full desk:order-none desk:block desk:w-60 ${searchOpen ? "" : "hidden"}`}>
            <input
              ref={searchRef}
              type="search"
              aria-label="닉네임 검색"
              placeholder="닉네임 검색"
              autoComplete="off"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                // 넓은 화면에서 입력한 뒤 좁혀도 검색칸이 남게 한다(걸러진 것이 보여야 한다).
                setSearchOpen(true);
              }}
              className={inputClass}
            />
          </div>
        </div>

        {failedToLoad ? (
          <ErrorState
            action={
              <Button onClick={retry}>
                <ArrowClockwise weight="bold" aria-hidden />
                다시 시도
              </Button>
            }
          />
        ) : (
          <>
            <SegmentedTabs
              label="보기"
              tabs={[
                { id: "waiting", label: session ? `대기 ${session.waitingCount}` : "대기" },
                { id: "entries", label: session ? `참가자 ${session.entryCount}` : "참가자" },
                { id: "payments", label: "결제" },
              ]}
              value={tab}
              onChange={(next) => window.history.replaceState(null, "", `?tab=${next}`)}
            />
            {!session ? (
              <Skeleton />
            ) : (
              <div className="grid grid-cols-1 items-start gap-4 tab:grid-cols-[minmax(0,1fr)_320px] desk:grid-cols-[minmax(0,1fr)_380px]">
                <section aria-labelledby="entries-title" className={panel("entries")}>
                  <h3 id="entries-title" className="mb-2 font-bold max-tab:sr-only">
                    참가자
                  </h3>
                  {entries.length > 0 ? (
                    <EntryList entries={entries} />
                  ) : (
                    <EmptyState
                      icon={<CardsThree aria-hidden />}
                      title={searching ? "찾는 닉네임이 없어요" : "아직 참가자가 없어요"}
                    />
                  )}
                </section>
                <div className="grid grid-cols-1 gap-4">
                  <section aria-labelledby="waiting-title" className={panel("waiting")}>
                    <h3 id="waiting-title" className="mb-2 font-bold max-tab:sr-only">
                      예약 대기
                    </h3>
                    {reservations.length > 0 ? (
                      <WaitingList reservations={reservations} />
                    ) : (
                      <EmptyState
                        icon={<CardsThree aria-hidden />}
                        title={searching ? "찾는 닉네임이 없어요" : "대기 중인 예약이 없어요"}
                      />
                    )}
                  </section>
                  <section aria-labelledby="payments-title" className={panel("payments")}>
                    <h3 id="payments-title" className="mb-2 font-bold max-tab:sr-only">
                      이 게임 결제
                    </h3>
                    <PaymentTable payments={session.payments} />
                  </section>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
