import { BuyInChip } from "@/components/ui/payment";
import { PAYMENT_LABEL, PAYMENT_METHODS } from "@/lib/domain";
import { formatNumber, formatWon } from "@/lib/format";
import type { Entry, PaymentSummary, Reservation } from "@/lib/staff/game";

/** 줄 오른쪽의 동작과 줄 아래에 펼치는 것. 종료한 게임처럼 동작이 없으면 주지 않는다. */
type RowSlots<T> = {
  action?: (item: T) => React.ReactNode;
  panel?: (item: T) => React.ReactNode;
};

/** 펼친 줄은 색으로 구분하고, 고정 탭·버튼에 가리지 않게 스크롤 여백을 둔다. */
const rowClass = (open: boolean) =>
  `scroll-mt-20 scroll-mb-28 rounded-surface px-4 py-3 tab:scroll-mb-4 ${open ? "bg-accent-soft" : "bg-surface"}`;

/** 예약 대기. 접수 번호순(서버 정렬). */
export function WaitingList({
  reservations,
  action,
  panel,
}: { reservations: Reservation[] } & RowSlots<Reservation>) {
  return (
    <ol className="grid grid-cols-1 gap-2">
      {reservations.map((item) => {
        const expanded = panel?.(item);
        return (
          <li key={item.id} className={`flex flex-wrap items-center gap-3 ${rowClass(Boolean(expanded))}`}>
            <span className="w-8 flex-none text-center text-lg font-extrabold tabular-nums">
              {item.number}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{item.nickname}</p>
              <p className="text-sm text-ink-2">
                {item.arrivalTime ? `${item.arrivalTime} 도착` : "현장 도착"}
              </p>
            </div>
            {action?.(item)}
            {expanded}
          </li>
        );
      })}
    </ol>
  );
}

/** 참가자. 최신 등록이 위(서버 정렬). */
export function EntryList({
  entries,
  action,
  panel,
}: { entries: Entry[] } & RowSlots<Entry>) {
  return (
    <ul className="grid grid-cols-1 gap-2">
      {entries.map((entry) => {
        let rebuy = 0;
        const expanded = panel?.(entry);
        return (
          <li key={entry.id} className={`flex flex-wrap items-center gap-3 ${rowClass(Boolean(expanded))}`}>
            <div className="grid min-w-0 flex-1 grid-cols-1 gap-1.5 desk:grid-cols-[200px_minmax(0,1fr)] desk:items-center">
              <div className="flex min-w-0 items-center gap-2">
                <p className="min-w-0 truncate font-bold">{entry.nickname}</p>
                {entry.status === "SIT_OUT" ? (
                  <span className="flex-none rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold text-ink-2">
                    아웃
                  </span>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-1">
                {entry.buyIns.map((buyIn) => {
                  const kind = buyIn.type === "INITIAL" ? "바인" : `리바이 ${(rebuy += 1)}`;
                  return (
                    <BuyInChip
                      key={buyIn.id}
                      method={buyIn.paymentMethod}
                      kind={buyIn.type}
                      label={`${kind} ${PAYMENT_LABEL[buyIn.paymentMethod]} ${formatWon(buyIn.amount)}`}
                    />
                  );
                })}
              </div>
            </div>
            {action?.(entry)}
            {expanded}
          </li>
        );
      })}
    </ul>
  );
}

const SUMMARY_KEY = { CASH: "cash", CARD: "card", POINTS: "points" } as const;
const COLUMNS = [
  ["buyIn", "바인"],
  ["rebuy", "리바이"],
  ["total", "합계"],
] as const;

/** 이 게임 결제: 수단 × (바인, 리바이, 합계) */
export function PaymentTable({ payments }: { payments: PaymentSummary }) {
  const rows = [
    ...PAYMENT_METHODS.map((method) => ({
      label: PAYMENT_LABEL[method],
      summary: payments[SUMMARY_KEY[method]],
    })),
    { label: "합계", summary: payments.total },
  ];

  return (
    <div className="rounded-surface bg-surface px-2 py-2">
      <table className="w-full table-fixed text-right text-sm">
        <thead className="text-ink-2">
          <tr>
            <th scope="col" className="w-16 px-2 py-1 text-left font-semibold">
              수단
            </th>
            {COLUMNS.map(([key, label]) => (
              <th key={key} scope="col" className="px-1 py-1 font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, summary }) => (
            <tr key={label} className="border-t border-line">
              <th scope="row" className="px-2 py-1.5 text-left font-semibold">
                {label}
              </th>
              {COLUMNS.map(([key]) => (
                <td key={key} className="px-1 py-1.5 tabular-nums">
                  <span className="block text-xs text-ink-2">{summary[key].count}건</span>
                  <span className="font-bold wrap-anywhere">{formatNumber(summary[key].amount)}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1 flex items-center gap-1.5 px-2 text-xs text-ink-2">
        <BuyInChip method="CASH" kind="INITIAL" small />
        <BuyInChip method="CASH" kind="RE_BUY" small />
        채움은 바인, 테두리는 리바이. 금액 단위는 원
      </p>
    </div>
  );
}
