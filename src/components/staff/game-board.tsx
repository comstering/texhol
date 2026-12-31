"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowClockwise,
  ArrowUUpLeft,
  CardsThree,
  CaretDown,
  LockSimple,
  MagnifyingGlass,
  Plus,
  UserPlus,
} from "@phosphor-icons/react/ssr";
import { LogoutButton } from "@/components/auth/logout-button";
import { Button, buttonVariants, IconButton } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { inputClass } from "@/components/ui/field";
import { GameSwitcher } from "@/components/ui/game-switcher";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { Stats } from "@/components/ui/stats";
import { StatusPill } from "@/components/ui/status-pill";
import { TopBar } from "@/components/ui/top-bar";
import { GAME_STATUS_LABEL, type GameStatus, type Role } from "@/lib/domain";
import { formatBusinessDate } from "@/lib/format";
import { GAME_TABS, PAYMENT_FIELDS, searchByNickname, type GameTab } from "@/lib/staff/game";
import { useGameDesk } from "@/lib/staff/use-game-desk";
import { useStaffData } from "@/lib/staff/use-staff-data";
import { AddGuests } from "./add-guests";
import { EntrySheet } from "./entry-sheet";
import { EntryList, PaymentTable, WaitingList } from "./game-panels";
import { OfflineNotice } from "./offline-notice";
import { PayPanel } from "./pay-panel";
import { ReservationSheet } from "./reservation-sheet";
import { STATUS_BUTTON_ID, StatusSheet } from "./status-sheet";

const GAME = `
  query Game($id: ID!) {
    gameSession(id: $id) {
      id round status businessDate game { name buyInAmount rebuyAmount rebuyLimit }
      waitingCount entryCount activeCount totalEntries
      reservations { id number nickname arrivalTime }
      entries { id nickname status fromReservation buyIns { id type paymentMethod amount createdAt } }
      payments { ${PAYMENT_FIELDS} }
    }
    businessDay { date gameSessions { id game { name } round status } }
  }
`;
/** 지난 영업일 게임을 열었을 때 게임 전환에 보일 그날의 게임 */
const DAY_GAMES = `
  query DayGames($date: String!) {
    businessReport(date: $date) { gameSessions { id game { name } round status } }
  }
`;

/** 없거나 다른 매장이거나, 스태프가 지난 영업일 게임을 연 경우 */
const MISSING = new Set(["NOT_FOUND", "FORBIDDEN", "INVALID_INPUT"]);

/** S-03 본문 */
export function GameBoard({
  id,
  storeName,
  role,
}: {
  id: string;
  storeName: string;
  role: Role;
}) {
  const variables = useMemo(() => ({ id }), [id]);
  const desk = useGameDesk(GAME, variables);
  const { data, failure, loadedAt, reload, retry, busy, panel } = desk;
  // 탭은 URL(?tab=)에서 읽는다. 뒤로 가기 뒤에도 주소와 같게 보인다.
  const tabParam = useSearchParams().get("tab");
  const tab = GAME_TABS.find((item) => item === tabParam) ?? "waiting";
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  // 지난 영업일의 게임(점장이 S-04에서 연 것)은 제목에 날짜를 붙이고 S-04로 돌아간다.
  const viewed = data?.gameSession.businessDate;
  const pastDate = viewed && viewed !== data.businessDay.date ? viewed : null;
  // 저장 중에는 벗어나지 못하게 뒤로 가기를 막는다.
  const topBar = (
    <TopBar
      // 좁아도 날짜가 잘리지 않게 앞에 둔다.
      title={pastDate ? `${formatBusinessDate(pastDate)} · ${storeName}` : storeName}
      back={{
        ...(pastDate
          ? { href: `/staff/report?date=${pastDate}`, label: "영업일 현황으로" }
          : { href: "/staff", label: "오늘 운영으로" }),
        disabled: busy,
      }}
      action={<LogoutButton />}
    />
  );

  if (failure && MISSING.has(failure)) {
    return (
      <>
        {topBar}
        <main className="mx-auto w-full max-w-110 px-4 py-5">
          <EmptyState icon={<CardsThree aria-hidden />} title="게임을 찾을 수 없어요">
            <Link href="/staff" className={buttonVariants()}>
              오늘 운영으로
            </Link>
          </EmptyState>
        </main>
      </>
    );
  }

  const session = data?.gameSession;
  const failedToLoad = !data && failure !== null;
  const searching = search.trim() !== "";
  const openId = (kind: "checkin" | "rebuy") => (panel?.kind === kind ? panel.id : undefined);
  const reservations = searchByNickname(session?.reservations ?? [], search, openId("checkin"));
  const entries = searchByNickname(session?.entries ?? [], search, openId("rebuy"));
  // 휴대폰은 고른 탭만, 700px부터는 모두 보인다.
  const tabClass = (name: GameTab) => (tab === name ? "" : "max-tab:hidden");

  const switcherProps = {
    currentId: id,
    disabled: busy,
    // 지금 게임을 다시 누르면 보던 탭을 둔다.
    hrefFor: (gameId: string) =>
      gameId === id && tabParam ? `/staff/games/${gameId}?tab=${tab}` : `/staff/games/${gameId}`,
  };
  // 종료한 게임은 조회만 한다.
  const editable = session !== undefined && session.status !== "CLOSED";
  const sheet = desk.sheet;
  const sheetProps = {
    pendingRef: desk.pendingRef,
    saving: desk.correcting,
    setSaving: desk.setCorrecting,
    onClose: desk.closeSheet,
    reload,
  };

  function payPanel(kind: "checkin" | "rebuy", id: string, name: string, rebuys = 0) {
    if (!session || panel?.kind !== kind || panel.id !== id) return null;
    const { game } = session;
    const limit = game.rebuyLimit;
    const overLimit =
      kind === "rebuy" && limit !== null && (desk.limitHit || rebuys >= limit) ? limit : null;
    return (
      <PayPanel
        key={`${kind}-${id}`}
        kind={kind === "checkin" ? "바인" : "리바이"}
        name={name}
        defaultAmount={kind === "checkin" ? game.buyInAmount : game.rebuyAmount}
        limit={overLimit}
        saving={desk.saving}
        blocked={desk.busy}
        error={desk.error}
        onPay={desk.pay}
        onClose={desk.closePanel}
      />
    );
  }

  const isOpen = (kind: "checkin" | "rebuy", id: string) => panel?.kind === kind && panel.id === id;

  return (
    <>
      {topBar}
      <main className={editable ? "pb-28 tab:pb-8" : "pb-[max(32px,env(safe-area-inset-bottom))]"}>
        {!data ? null : pastDate ? (
          <PastSwitcher date={pastDate} current={data.gameSession} {...switcherProps} />
        ) : (
          <GameSwitcher games={data.businessDay.gameSessions.map(switcherGame)} {...switcherProps} />
        )}
        <div className="mx-auto grid w-full max-w-310 grid-cols-1 gap-3 px-4 py-3">
          <OfflineNotice since={data && failure ? loadedAt : null} />
          {session && !editable ? (
            <p className="flex items-start gap-2 rounded-surface bg-surface-2 px-4 py-3 text-sm">
              <LockSimple weight="bold" aria-hidden className="mt-0.5 size-4 flex-none" />
              {role === "OWNER"
                ? "종료한 게임이에요. 고치려면 게임 상태에서 다시 여세요."
                : "종료한 게임이에요. 고치려면 점장이 다시 열어야 해요."}
            </p>
          ) : null}
          {session ? (
            <h2 className="sr-only">
              {session.game.name} {session.round}부
            </h2>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            {session ? (
              <Button
                id={STATUS_BUTTON_ID}
                aria-label={`게임 상태: ${GAME_STATUS_LABEL[session.status]}`}
                aria-haspopup="dialog"
                disabled={busy}
                onClick={() => desk.openSheet({ kind: "status" })}
                className="px-2.5"
              >
                <StatusPill status={session.status} />
                <CaretDown weight="bold" aria-hidden />
              </Button>
            ) : null}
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
            {failedToLoad || (session && !editable) ? null : (
              // 휴대폰은 하단 고정, 700px부터 상태·지표 줄의 오른쪽
              <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] tab:static tab:order-last tab:border-0 tab:bg-transparent tab:p-0">
                <Button
                  variant="primary"
                  size="lg"
                  wide
                  className="tab:min-h-12 tab:w-auto"
                  disabled={!session || busy}
                  onClick={desk.openAdding}
                >
                  <UserPlus weight="bold" aria-hidden />
                  손님 추가
                </Button>
              </div>
            )}
          </div>
          {session && editable ? (
            <AddGuests
              open={desk.adding}
              session={session}
              onClose={() => desk.setAdding(false)}
              reload={reload}
            />
          ) : null}

          {session ? (
            <>
              <EntrySheet
                entry={(sheet?.kind === "entry" && session.entries.find((item) => item.id === sheet.id)) || null}
                onDraft={desk.changeDraft}
                {...sheetProps}
              />
              <ReservationSheet
                reservation={
                  (sheet?.kind === "reservation" && session.reservations.find((item) => item.id === sheet.id)) ||
                  null
                }
                onDraft={desk.changeDraft}
                {...sheetProps}
              />
              <StatusSheet open={sheet?.kind === "status"} session={session} role={role} {...sheetProps} />
            </>
          ) : null}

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
                disabled={busy}
                onChange={(next) => window.history.replaceState(null, "", `?tab=${next}`)}
              />
              {!session ? (
                <Skeleton />
              ) : (
                <div className="grid grid-cols-1 items-start gap-4 tab:grid-cols-[minmax(0,1fr)_320px] desk:grid-cols-[minmax(0,1fr)_380px]">
                  <section aria-labelledby="entries-title" className={tabClass("entries")}>
                    <h3 id="entries-title" tabIndex={-1} className="mb-2 font-bold max-tab:sr-only">
                      참가자
                    </h3>
                    {entries.length > 0 ? (
                      <EntryList
                        entries={entries}
                        onOpen={editable ? (entry) => desk.openSheet({ kind: "entry", id: entry.id }) : undefined}
                        openDisabled={busy}
                        action={
                          editable
                            ? (entry) =>
                                entry.status === "SIT_OUT" ? (
                                  <Button
                                    pending={desk.returning === entry.id}
                                    disabled={busy}
                                    onClick={() => desk.comeBack(entry)}
                                    className="min-w-23"
                                  >
                                    <ArrowUUpLeft weight="bold" aria-hidden />
                                    복귀
                                  </Button>
                                ) : (
                                  <Button
                                    variant={isOpen("rebuy", entry.id) ? "primary" : "tonal"}
                                    aria-expanded={isOpen("rebuy", entry.id)}
                                    disabled={busy}
                                    onClick={() => desk.openPanel({ kind: "rebuy", id: entry.id })}
                                    className="min-w-23"
                                  >
                                    <Plus weight="bold" aria-hidden />
                                    리바이
                                  </Button>
                                )
                            : undefined
                        }
                        panel={(entry) =>
                          payPanel("rebuy", entry.id, entry.nickname, entry.buyIns.length - 1)
                        }
                      />
                    ) : (
                      <EmptyState
                        icon={<CardsThree aria-hidden />}
                        title={searching ? "찾는 닉네임이 없어요" : "아직 참가자가 없어요"}
                        description={
                          editable && !searching
                            ? "예약 대기에서 참가 등록하거나 ‘손님 추가’로 바로 넣으세요."
                            : undefined
                        }
                      />
                    )}
                  </section>
                  <div className="grid grid-cols-1 gap-4">
                    <section aria-labelledby="waiting-title" className={tabClass("waiting")}>
                      <h3 id="waiting-title" tabIndex={-1} className="mb-2 font-bold max-tab:sr-only">
                        예약 대기
                      </h3>
                      {reservations.length > 0 ? (
                        <WaitingList
                          reservations={reservations}
                          onOpen={
                            editable ? (item) => desk.openSheet({ kind: "reservation", id: item.id }) : undefined
                          }
                          openDisabled={busy}
                          action={
                            editable
                              ? (item) => (
                                  <Button
                                    variant={isOpen("checkin", item.id) ? "primary" : "outline"}
                                    aria-expanded={isOpen("checkin", item.id)}
                                    disabled={busy}
                                    onClick={() => desk.openPanel({ kind: "checkin", id: item.id })}
                                  >
                                    참가 등록
                                  </Button>
                                )
                              : undefined
                          }
                          panel={(item) => payPanel("checkin", item.id, item.nickname)}
                        />
                      ) : (
                        <EmptyState
                          icon={<CardsThree aria-hidden />}
                          title={searching ? "찾는 닉네임이 없어요" : "대기 중인 예약이 없어요"}
                          description={
                            !editable || searching
                              ? undefined
                              : session.status === "RECRUITING"
                                ? "‘손님 추가’에서 예약을 넣으면 여기에 쌓여요."
                                : "예약을 받지 않는 상태예요."
                          }
                        />
                      )}
                    </section>
                    <section aria-labelledby="payments-title" className={tabClass("payments")}>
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
    </>
  );
}

type DayGame = { id: string; game: { name: string }; round: number; status: GameStatus };

/**
 * 지난 영업일 게임의 전환: 그날의 게임을 읽어 보인다.
 * 읽기 전이나 실패하면 지금 게임만 둔다.
 */
function PastSwitcher({
  date,
  current,
  ...props
}: { date: string; current: DayGame } & Pick<
  React.ComponentProps<typeof GameSwitcher>,
  "currentId" | "hrefFor" | "disabled"
>) {
  const variables = useMemo(() => ({ date }), [date]);
  const { data } = useStaffData<{ businessReport: { gameSessions: DayGame[] } }>({
    query: DAY_GAMES,
    variables,
  });
  // 지금 게임의 상태는 게임 조회가 더 새롭다.
  const games = (data?.businessReport.gameSessions ?? [current]).map((item) =>
    item.id === current.id ? current : item,
  );
  return <GameSwitcher games={games.map(switcherGame)} {...props} />;
}

function switcherGame(item: DayGame) {
  return { id: item.id, name: item.game.name, session: item.round, status: item.status };
}
