"use client";

import { useRef, useState } from "react";
import { ArrowUUpLeft, PencilSimple, SignOut, Trash } from "@phosphor-icons/react/ssr";
import { Button, IconButton } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field } from "@/components/ui/field";
import { MoneyInput } from "@/components/ui/money-input";
import { BuyInChip, PayRadios } from "@/components/ui/payment";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { PAYMENT_LABEL, type PaymentMethod } from "@/lib/domain";
import { formatTime, formatWon } from "@/lib/format";
import { AMOUNT_BLANK, AMOUNT_OVER } from "@/lib/messages";
import {
  buyInLabels,
  findBuyIn,
  isStale,
  MAX_PAYMENT,
  type BuyIn,
  type Draft,
  type Entry,
  type GameSessionData,
} from "@/lib/staff/game";
import { useCorrection, type CorrectionProps } from "@/lib/staff/use-correction";
import { useFallbackFocus } from "@/lib/use-fallback-focus";
import { entryNameId } from "./game-panels";
import { NicknameForm } from "./nickname-form";

const SET_OUT = `
  mutation SetEntryOut($input: SetEntryOutInput!) {
    setEntryOut(input: $input) { entry { id } }
  }
`;
const UPDATE_BUY_IN = `
  mutation UpdateBuyIn($input: UpdateBuyInInput!) {
    updateBuyIn(input: $input) { entry { id } }
  }
`;
const DELETE_REBUY = `
  mutation DeleteRebuy($input: DeleteRebuyInput!) {
    deleteRebuy(input: $input) { entry { id } }
  }
`;
const CANCEL_ENTRY = `
  mutation CancelEntry($input: CancelEntryInput!) {
    cancelEntry(input: $input) { gameSession { id } }
  }
`;
const RENAME = `
  mutation RenameEntry($input: RenameEntryInput!) {
    renameEntry(input: $input) { entry { id } }
  }
`;

const focusCandidates = (entryId: string) => [entryNameId(entryId), "entries-title", "waiting-title"];

function draftOf(entry: Entry, view: View): Draft | null {
  if (view.name === "rename") return { kind: "entry", id: entry.id, nickname: entry.nickname };
  if (view.name !== "edit") return null;
  const buyIn = entry.buyIns.find((item) => item.id === view.buyInId);
  return buyIn
    ? { kind: "record", id: buyIn.id, paymentMethod: buyIn.paymentMethod, amount: buyIn.amount }
    : null;
}

type View = { name: "main" } | { name: "edit"; buyInId: string } | { name: "rename" };
type Confirm = { kind: "delete"; buyInId: string } | { kind: "cancel" } | null;

/** O-3 정정: 아웃·복귀, 결제 기록 수정·삭제, 닉네임 수정, 참가 취소 */
export function EntrySheet({
  entry,
  onClose,
  onDraft,
  ...props
}: CorrectionProps & {
  /** 없으면 닫혀 있다. */
  entry: Entry | null;
  onDraft: (draft: Draft | null) => void;
}) {
  const toast = useToast();
  const [view, setView] = useState<View>({ name: "main" });
  const [confirm, setConfirm] = useState<Confirm>(null);
  const { run, saving, error, duplicate, clear } = useCorrection({ ...props, onGone: close });
  useFallbackFocus(entry?.id, focusCandidates);
  // 다른 참가를 열면 처음 화면부터 보인다.
  const [shown, setShown] = useState(entry?.id);
  if (entry?.id !== shown) {
    setShown(entry?.id);
    setView({ name: "main" });
    setConfirm(null);
    clear();
  }

  // 삭제를 묻던 기록을 다른 기기가 지웠으면 거둔다. 남으면 뒤의 저장 중·오류 표시를 가린다.
  if (confirm?.kind === "delete" && !saving && entry && !entry.buyIns.some((item) => item.id === confirm.buyInId)) {
    setConfirm(null);
  }

  const labels = entry ? buyInLabels(entry.buyIns) : [];
  const editing = view.name === "edit" ? entry?.buyIns.find((item) => item.id === view.buyInId) : undefined;
  const editingLabel = editing && entry ? labels[entry.buyIns.indexOf(editing)] : "";
  const deleting =
    confirm?.kind === "delete" ? entry?.buyIns.find((item) => item.id === confirm.buyInId) : undefined;
  const deletingLabel = deleting && entry ? labels[entry.buyIns.indexOf(deleting)] : "";
  const findEntry = (session: GameSessionData, id: string) => session.entries.find((item) => item.id === id);

  function show(next: View) {
    setView(next);
    clear();
    // 수정 화면을 열 때의 값을 알려, 다른 기기가 바꾸면 닫게 한다.
    onDraft(entry ? draftOf(entry, next) : null);
  }

  function close() {
    setConfirm(null);
    onClose();
  }

  function toggleOut({ id, nickname, status }: Entry) {
    const out = status === "ALIVE";
    void run({
      mutation: SET_OUT,
      input: { entryId: id, out },
      applied: (session) => findEntry(session, id)?.status === (out ? "SIT_OUT" : "ALIVE"),
      untouched: (session) => findEntry(session, id) !== undefined,
      done: () => {
        toast.show({ text: `${nickname}님 ${out ? "아웃" : "복귀"}` });
        close();
      },
    });
  }

  function updateRecord(buyIn: BuyIn, paymentMethod: PaymentMethod, amount: number) {
    void run({
      mutation: UPDATE_BUY_IN,
      input: { buyInId: buyIn.id, paymentMethod, amount },
      applied: (session) => {
        const now = findBuyIn(session, buyIn.id);
        return now?.paymentMethod === paymentMethod && now.amount === amount;
      },
      untouched: (session) =>
        !isStale(
          { kind: "record", id: buyIn.id, paymentMethod: buyIn.paymentMethod, amount: buyIn.amount },
          session,
        ),
      done: () => {
        toast.show({ text: "기록을 고쳤어요" });
        show({ name: "main" });
      },
    });
  }

  function deleteRecord(buyInId: string) {
    void run({
      mutation: DELETE_REBUY,
      input: { buyInId },
      applied: (session) => !findBuyIn(session, buyInId),
      done: () => {
        toast.show({ text: "리바이 기록을 삭제했어요" });
        close();
      },
    });
  }

  function cancelEntry({ id, nickname }: Entry) {
    void run({
      mutation: CANCEL_ENTRY,
      input: { entryId: id },
      applied: (session) => !findEntry(session, id),
      done: () => {
        toast.show({ text: `${nickname} 참가를 취소했어요` });
        close();
      },
    });
  }

  function rename({ id, nickname: before }: Entry, nickname: string) {
    if (nickname === before) return close();
    void run({
      mutation: RENAME,
      input: { entryId: id, nickname },
      applied: (session) => findEntry(session, id)?.nickname === nickname,
      untouched: (session) => !isStale({ kind: "entry", id, nickname: before }, session),
      done: () => {
        toast.show({ text: "저장했어요" });
        close();
      },
    });
  }

  const title =
    view.name === "rename"
      ? "닉네임 수정"
      : editing
        ? `${entry?.nickname} ${editingLabel} 수정`
        : (entry?.nickname ?? "");

  return (
    <>
      <Sheet open={entry !== null} title={title} onClose={close} busy={saving}>
        {!entry ? null : view.name === "rename" ? (
          <NicknameForm
            current={entry.nickname}
            saving={saving}
            duplicate={duplicate}
            error={error}
            onSubmit={(nickname) => rename(entry, nickname)}
          />
        ) : editing ? (
          <RecordForm
            key={editing.id}
            buyIn={editing}
            saving={saving}
            error={error}
            onSubmit={(method, amount) => updateRecord(editing, method, amount)}
          />
        ) : (
          <div className="grid gap-3">
            <Button wide pending={saving && !confirm} disabled={saving} onClick={() => toggleOut(entry)}>
              {entry.status === "SIT_OUT" ? (
                <ArrowUUpLeft weight="bold" aria-hidden />
              ) : (
                <SignOut weight="bold" aria-hidden />
              )}
              {entry.status === "SIT_OUT" ? "게임에 복귀" : "아웃 처리"}
            </Button>
            <p role="alert" className="font-semibold text-danger empty:sr-only">
              {confirm ? "" : error}
            </p>
            <div>
              <h3 className="text-[15px] font-bold">결제 기록</h3>
              <ul>
                {entry.buyIns.map((buyIn, index) => (
                  <li key={buyIn.id} className="flex min-h-14 items-center gap-2.5 border-b border-line">
                    <BuyInChip method={buyIn.paymentMethod} kind={buyIn.type} />
                    <p className="min-w-0 flex-1">
                      <strong className="block">
                        {labels[index]} {PAYMENT_LABEL[buyIn.paymentMethod]}
                      </strong>
                      <span className="block text-[13px] text-ink-2">
                        {formatWon(buyIn.amount)}, {formatTime(buyIn.createdAt)}
                      </span>
                    </p>
                    <IconButton
                      aria-label={`${labels[index]} 수정`}
                      disabled={saving}
                      onClick={() => show({ name: "edit", buyInId: buyIn.id })}
                    >
                      <PencilSimple weight="bold" aria-hidden />
                    </IconButton>
                    {buyIn.type === "RE_BUY" ? (
                      <IconButton
                        aria-label={`${labels[index]} 삭제`}
                        className="text-danger"
                        disabled={saving}
                        onClick={() => {
                          clear();
                          setConfirm({ kind: "delete", buyInId: buyIn.id });
                        }}
                      >
                        <Trash weight="bold" aria-hidden />
                      </IconButton>
                    ) : (
                      // 삭제가 없는 바인 줄도 수정 버튼의 자리를 맞춘다.
                      <span className="w-12 flex-none" />
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-2">
              <Button wide disabled={saving} onClick={() => show({ name: "rename" })}>
                닉네임 수정
              </Button>
              <Button
                variant="dangerOutline"
                wide
                disabled={saving}
                onClick={() => {
                  clear();
                  setConfirm({ kind: "cancel" });
                }}
              >
                참가 취소
              </Button>
            </div>
          </div>
        )}
      </Sheet>
      <ConfirmDialog
        open={deleting !== undefined}
        title={`${deletingLabel} 기록을 삭제할까요?`}
        confirmLabel="기록 삭제"
        onConfirm={() => deleting && deleteRecord(deleting.id)}
        onClose={() => setConfirm(null)}
        pending={saving}
        error={error}
      >
        {entry?.nickname}의 {deleting ? PAYMENT_LABEL[deleting.paymentMethod] : ""}{" "}
        {deleting ? formatWon(deleting.amount) : ""} 기록이 합계에서도 빠져요.
      </ConfirmDialog>
      <ConfirmDialog
        open={entry !== null && confirm?.kind === "cancel"}
        title={entry ? `${entry.nickname} 참가를 취소할까요?` : ""}
        confirmLabel="참가 취소"
        onConfirm={() => entry && cancelEntry(entry)}
        onClose={() => setConfirm(null)}
        pending={saving}
        error={error}
      >
        결제 기록 {entry?.buyIns.length}건이 지표와 합계에서 빠져요.
        {entry?.fromReservation ? " 예약은 대기로 돌아가요." : ""}
      </ConfirmDialog>
    </>
  );
}

function RecordForm({
  buyIn,
  saving,
  error,
  onSubmit,
}: {
  buyIn: BuyIn;
  saving: boolean;
  error: string;
  onSubmit: (method: PaymentMethod, amount: number) => void;
}) {
  const [method, setMethod] = useState(buyIn.paymentMethod);
  const [amount, setAmount] = useState<number | null>(buyIn.amount);
  const [amountError, setAmountError] = useState("");
  const amountRef = useRef<HTMLInputElement>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (amount === null || amount > MAX_PAYMENT) {
      setAmountError(amount === null ? AMOUNT_BLANK : AMOUNT_OVER);
      return amountRef.current?.focus();
    }
    onSubmit(method, amount);
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-3">
      <PayRadios value={method} onChange={setMethod} disabled={saving} />
      <Field label="금액(원)" error={amountError}>
        <MoneyInput
          ref={amountRef}
          value={amount}
          readOnly={saving}
          onChange={(value) => {
            setAmount(value);
            setAmountError("");
          }}
        />
      </Field>
      <p role="alert" className="font-semibold text-danger empty:sr-only">
        {error}
      </p>
      <Button type="submit" variant="primary" wide pending={saving}>
        기록 저장
      </Button>
    </form>
  );
}
