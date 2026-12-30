"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowClockwise, CaretRight, Receipt } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { Field, TextInput } from "@/components/ui/field";
import { BuyInChip } from "@/components/ui/payment";
import { PAYMENT_LABEL, PAYMENT_METHODS, type Role } from "@/lib/domain";
import { formatBusinessDate, formatNumber, formatWon, parseDateParam } from "@/lib/format";
import type { PaymentSummary } from "@/lib/staff/game";
import { CURRENT_REPORT, DATED_REPORT, type ReportDay } from "@/lib/staff/report";
import { useStaffData } from "@/lib/staff/use-staff-data";
import { OfflineNotice } from "./offline-notice";

const METHOD_KEY = { CASH: "cash", CARD: "card", POINTS: "points" } as const;

/** 표의 열과 휴대폰 2×2 칸: 수단 셋 + 합계 */
function columns(payments: PaymentSummary) {
  return [
    ...PAYMENT_METHODS.map((method) => ({
      label: PAYMENT_LABEL[method],
      tally: payments[METHOD_KEY[method]].total,
    })),
    { label: "합계", tally: payments.total.total },
  ];
}

/** S-04 본문 */
export function ReportBoard({ role }: { role: Role }) {
  const owner = role === "OWNER";
  // 날짜는 URL(?date=)에 둔다. 스태프는 현재 영업일만 본다.
  const param = parseDateParam(useSearchParams().get("date"));
  const date = owner ? param : null;
  const variables = useMemo(() => (date ? { date } : undefined), [date]);
  const { data, failure, loadedAt, retry } = useStaffData<{ day: ReportDay }>({
    query: date ? DATED_REPORT : CURRENT_REPORT,
    variables,
  });
  const day = data?.day;

  return (
    <main className="mx-auto grid w-full max-w-310 grid-cols-1 gap-3 px-4 py-5 pb-[calc(104px+env(safe-area-inset-bottom))] tab:pb-8">
      <DayField
        shown={date ?? day?.date ?? ""}
        disabled={!owner}
        onPick={(next) => window.history.replaceState(null, "", `?date=${next}`)}
      />
      <OfflineNotice since={day && failure ? loadedAt : null} />
      {!day ? (
        failure ? (
          <ErrorState
            action={
              <Button onClick={retry}>
                <ArrowClockwise weight="bold" aria-hidden />
                다시 시도
              </Button>
            }
          />
        ) : (
          <Skeleton />
        )
      ) : day.gameSessions.length === 0 ? (
        <EmptyState
          icon={<Receipt aria-hidden />}
          title="이 날짜에는 기록이 없어요"
          description={owner ? "다른 영업일을 골라 주세요." : undefined}
        />
      ) : (
        <>
          <DayTotal date={day.date} payments={day.payments} />
          <GameTotals sessions={day.gameSessions} />
        </>
      )}
    </main>
  );
}

/** 영업일 칸. 치는 중인 값은 그대로 두고, 날짜가 갖춰지면 주소에 반영한다. */
function DayField({
  shown,
  disabled,
  onPick,
}: {
  shown: string;
  disabled: boolean;
  onPick: (date: string) => void;
}) {
  const [draft, setDraft] = useState(shown);
  const [previous, setPrevious] = useState(shown);
  if (previous !== shown) {
    setPrevious(shown);
    setDraft(shown);
  }

  return (
    <div className="w-full tab:w-60">
      <Field label="영업일" hint={disabled ? "지난 영업일은 점장만 볼 수 있어요." : undefined}>
        <TextInput
          type="date"
          // 네 자리 연도에서 월 칸으로 넘어가게 한다. parseDateParam의 20xx와 같은 범위.
          min="2000-01-01"
          max="2099-12-31"
          value={draft}
          disabled={disabled}
          className="disabled:bg-surface-2 disabled:text-ink-2"
          onChange={(event) => {
            const next = event.target.value;
            setDraft(next);
            if (parseDateParam(next)) onPick(next);
          }}
          // 덜 적고 나가면 보고 있는 날짜로 되돌린다.
          onBlur={() => setDraft(shown)}
        />
      </Field>
    </div>
  );
}

/** 영업일 합계: 총액, 결제 건수, 수단별 금액·건수 */
function DayTotal({ date, payments }: { date: string; payments: PaymentSummary }) {
  return (
    <section aria-labelledby="day-total" className="rounded-surface bg-surface px-4 py-4">
      <h2 id="day-total" className="text-sm font-semibold text-ink-2">
        {formatBusinessDate(date)} 합계
      </h2>
      <p className="text-[32px] font-extrabold tracking-tight wrap-anywhere">
        {formatWon(payments.total.total.amount)}
      </p>
      <p className="text-sm text-ink-2">결제 {formatNumber(payments.total.total.count)}건</p>
      {/* 휴대폰은 큰 금액이 끊기지 않게 수단마다 한 줄, 700px부터 3열 */}
      <dl className="mt-3 grid gap-2 border-t border-line pt-3 tab:grid-cols-3">
        {PAYMENT_METHODS.map((method) => {
          const tally = payments[METHOD_KEY[method]].total;
          return (
            <div key={method} className="flex min-w-0 items-start justify-between gap-3 tab:block">
              <dt className="flex items-center gap-1.5 text-sm font-semibold">
                <BuyInChip method={method} kind="INITIAL" small />
                {PAYMENT_LABEL[method]}
              </dt>
              <dd className="min-w-0 text-right font-bold tabular-nums wrap-anywhere tab:mt-1 tab:text-left">
                {formatWon(tally.amount)}
                <span className="block text-xs font-medium text-ink-2">{formatNumber(tally.count)}건</span>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

const gameLinkClass = "flex min-h-11 min-w-0 items-center gap-1 rounded-control font-bold hover:underline";

/** 게임별 합계. 휴대폰은 게임마다 2×2 칸, 700px부터 표. 게임 이름은 S-03 링크다. */
function GameTotals({ sessions }: { sessions: ReportDay["gameSessions"] }) {
  const name = (session: ReportDay["gameSessions"][number]) => (
    <Link href={`/staff/games/${session.id}`} className={gameLinkClass}>
      <span className="min-w-0 truncate">{session.game.name}</span>
      <span className="flex-none">{session.round}부</span>
      <CaretRight weight="bold" aria-hidden className="size-4 flex-none" />
    </Link>
  );

  return (
    <section aria-labelledby="game-totals">
      <h2 id="game-totals" className="mb-2 font-bold">
        게임별 합계
      </h2>
      <ul className="grid gap-2 tab:hidden">
        {sessions.map((session) => (
          <li key={session.id} className="rounded-surface bg-surface px-4 py-2">
            <h3>{name(session)}</h3>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-line pt-2 pb-1">
              {columns(session.payments).map(({ label, tally }) => (
                <div key={label} className="min-w-0">
                  <dt className="text-sm text-ink-2">{label}</dt>
                  <dd className="font-bold tabular-nums wrap-anywhere">
                    {formatWon(tally.amount)}{" "}
                    <span className="text-xs font-medium text-ink-2">{formatNumber(tally.count)}건</span>
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <div className="hidden rounded-surface bg-surface px-3 py-2 tab:block">
        <table className="w-full table-fixed text-right">
          <thead className="text-sm text-ink-2">
            <tr>
              <th scope="col" className="w-2/6 px-2 py-2 text-left font-semibold">
                게임
              </th>
              {[...PAYMENT_METHODS.map((method) => PAYMENT_LABEL[method]), "합계"].map((label) => (
                <th key={label} scope="col" className="px-2 py-2 font-semibold">
                  {label}(원)
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr key={session.id} className="border-t border-line">
                <th scope="row" className="px-2 py-1 text-left">
                  {name(session)}
                </th>
                {columns(session.payments).map(({ label, tally }) => (
                  <td key={label} className="px-2 py-2 tabular-nums">
                    <span className="block font-bold wrap-anywhere">{formatNumber(tally.amount)}</span>
                    <span className="block text-xs text-ink-2">{formatNumber(tally.count)}건</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
