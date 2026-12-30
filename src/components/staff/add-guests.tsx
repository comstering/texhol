"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CalendarPlus, HourglassMedium } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { Field, TextArea, TextInput } from "@/components/ui/field";
import { MoneyInput } from "@/components/ui/money-input";
import { PayButton, PayButtonRow } from "@/components/ui/payment";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { clientRequest } from "@/lib/api/client";
import { ApiError, isUnknownResult } from "@/lib/api/graphql";
import { loginHref } from "@/lib/auth";
import { PAYMENT_LABEL, PAYMENT_METHODS, type PaymentMethod } from "@/lib/domain";
import { formatWon } from "@/lib/format";
import {
  AMOUNT_BLANK,
  AMOUNT_OVER,
  ARRIVAL_PARTIAL,
  RECORD_CHANGED,
  SAVE_FAILED,
  SAVE_UNKNOWN,
} from "@/lib/messages";
import {
  MAX_NICKNAMES,
  MAX_PAYMENT,
  hasAny,
  parseNicknames,
  partialMessage,
  type GameData,
  type GameSessionData,
  type RejectedNickname,
} from "@/lib/staff/game";
import { useMounted } from "@/lib/use-mounted";

const ADD_RESERVATIONS = `
  mutation AddReservations($input: AddReservationsInput!) {
    addReservations(input: $input) { added { id } rejected { nickname reason } }
  }
`;
const ADD_WALK_INS = `
  mutation AddWalkInEntries($input: AddWalkInEntriesInput!) {
    addWalkInEntries(input: $input) { added { id } rejected { nickname reason } }
  }
`;

type Result = { added: { id: string }[]; rejected: RejectedNickname[] };

/** O-2 손님 입력 */
export function AddGuests({
  open,
  session,
  onClose,
  reload,
}: {
  open: boolean;
  session: GameSessionData;
  onClose: () => void;
  reload: () => Promise<GameData | null>;
}) {
  const [busy, setBusy] = useState(false);
  const namesRef = useRef<HTMLTextAreaElement>(null);

  return (
    <Sheet open={open} title="손님 추가" onClose={onClose} busy={busy} initialFocusRef={namesRef}>
      {/* 시트를 닫으면 입력값과 요청 키를 버린다. 다시 넣어도 서버가 겹치는 닉네임을 거절한다. */}
      <GuestForm
        session={session}
        namesRef={namesRef}
        busy={busy}
        setBusy={setBusy}
        onDone={onClose}
        reload={reload}
      />
    </Sheet>
  );
}

function GuestForm({
  session,
  namesRef,
  busy,
  setBusy,
  onDone,
  reload,
}: {
  session: GameSessionData;
  namesRef: React.RefObject<HTMLTextAreaElement | null>;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  onDone: () => void;
  reload: () => Promise<GameData | null>;
}) {
  const router = useRouter();
  const toast = useToast();
  const mounted = useMounted();
  const [names, setNames] = useState("");
  const [arrival, setArrival] = useState("");
  const [amount, setAmount] = useState<number | null>(session.game.buyInAmount);
  const [namesError, setNamesError] = useState("");
  const [amountError, setAmountError] = useState("");
  const [error, setError] = useState("");
  const amountRef = useRef<HTMLInputElement>(null);
  const requestIds = useRef(new Map<string, string>());
  /** 결과를 모른 채 끝난 요청 */
  const unsureKeys = useRef(new Set<string>());
  const [arrivalError, setArrivalError] = useState("");
  const arrivalRef = useRef<HTMLInputElement>(null);
  const canReserve = session.status === "RECRUITING";

  /** 보낼 닉네임. 문제가 있으면 칸 아래에 알리고 null. */
  function readNames() {
    const list = parseNicknames(names);
    const problem =
      list.length === 0
        ? "닉네임을 한 명 이상 적어 주세요."
        : list.length > MAX_NICKNAMES
          ? `한 번에 ${MAX_NICKNAMES}명까지 적을 수 있어요.`
          : // 이 길이를 넘으면 서버가 요청 전체를 거절해 이유를 알 수 없다. 20자 초과는 서버가 하나씩 알려 준다.
            list.some((name) => name.length > 200)
            ? "20자를 넘는 닉네임이 있어요."
            : "";
    setNamesError(problem);
    if (!problem) return list;
    namesRef.current?.focus();
    return null;
  }

  async function send(
    mutation: string,
    field: "addReservations" | "addWalkInEntries",
    input: { nicknames: string[] } & Record<string, unknown>,
    successText: (added: number) => string,
  ) {
    const key = JSON.stringify([field, input]);
    const clientRequestId = requestIds.current.get(key) ?? crypto.randomUUID();
    requestIds.current.set(key, clientRequestId);
    toast.dismissAction();
    setBusy(true);
    setError("");
    try {
      const data = await clientRequest<Record<typeof field, Result>>(mutation, {
        input: { ...input, clientRequestId },
      });
      const { added, rejected } = data[field];
      // 같은 키의 성공은 앞 요청의 결과일 수 있다. 그 손님이 그사이 지워졌는지 확인한다.
      if (unsureKeys.current.has(key) && added.length > 0 && mounted.current) {
        const latest = await reload();
        if (!latest) return setError(SAVE_UNKNOWN);
        if (!hasAny(latest.gameSession, input.nicknames)) {
          requestIds.current.delete(key);
          unsureKeys.current.delete(key);
          return setError(RECORD_CHANGED);
        }
      }
      requestIds.current.delete(key);
      unsureKeys.current.delete(key);
      if (rejected.length === 0) {
        toast.show({ text: successText(added.length) });
        if (mounted.current) onDone();
      } else if (mounted.current) {
        // 실패한 닉네임만 남긴다.
        setNames(rejected.map((item) => item.nickname).join(", "));
        setNamesError(partialMessage(added.length, rejected));
      } else {
        toast.show({ text: partialMessage(added.length, rejected), tone: "alert" });
      }
    } catch (cause) {
      const unsure = isUnknownResult(cause);
      if (unsure) unsureKeys.current.add(key);
      const failureText = unsure ? SAVE_UNKNOWN : SAVE_FAILED;
      if (!mounted.current) return toast.show({ text: failureText, tone: "alert" });
      if (cause instanceof ApiError && cause.code === "UNAUTHENTICATED") {
        return router.replace(loginHref(`${window.location.pathname}${window.location.search}`));
      }
      // 다시 읽어 아무도 없을 때만 "저장하지 못했어요"라고 한다.
      const latest = unsure ? await reload() : null;
      if (!mounted.current) return toast.show({ text: failureText, tone: "alert" });
      // 영업일이 지난 게임은 화면이 바뀌며 시트가 닫혀 안내가 보이지 않는다.
      if (cause instanceof ApiError && cause.code === "FORBIDDEN") {
        toast.show({ text: "손님을 추가하지 못했어요", tone: "alert" });
      }
      const checked = latest && !hasAny(latest.gameSession, input.nicknames);
      setError(checked ? SAVE_FAILED : failureText);
    } finally {
      if (mounted.current) {
        setBusy(false);
        void reload();
      }
    }
  }

  function reserve(event: React.FormEvent) {
    event.preventDefault();
    if (!canReserve || busy) return;
    if (arrivalRef.current?.validity.badInput) {
      setArrivalError(ARRIVAL_PARTIAL);
      return arrivalRef.current.focus();
    }
    const nicknames = readNames();
    if (!nicknames) return;
    void send(
      ADD_RESERVATIONS,
      "addReservations",
      { gameSessionId: session.id, nicknames, arrivalTime: arrival || null },
      (added) => `${added}명 예약을 추가했어요`,
    );
  }

  function walkIn(paymentMethod: PaymentMethod) {
    if (amount === null || amount > MAX_PAYMENT) {
      setAmountError(amount === null ? AMOUNT_BLANK : AMOUNT_OVER);
      return amountRef.current?.focus();
    }
    const nicknames = readNames();
    if (!nicknames) return;
    void send(
      ADD_WALK_INS,
      "addWalkInEntries",
      { gameSessionId: session.id, nicknames, paymentMethod, amount },
      (added) => `${added}명 참가, ${PAYMENT_LABEL[paymentMethod]} 1인 ${formatWon(amount)}`,
    );
  }

  return (
    <form noValidate onSubmit={reserve} className="grid gap-3">
      <Field label="닉네임" hint="여러 명은 쉼표나 줄바꿈으로 나눠 주세요." error={namesError}>
        <TextArea
          ref={namesRef}
          rows={2}
          autoComplete="off"
          spellCheck={false}
          placeholder="예: 라쿤, 치즈…"
          value={names}
          disabled={busy}
          onChange={(event) => {
            setNames(event.target.value);
            setNamesError("");
          }}
        />
      </Field>
      {canReserve ? (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
          <Field label="도착 시간" hint="비우면 현장 도착" error={arrivalError}>
            <TextInput
              ref={arrivalRef}
              type="time"
              value={arrival}
              disabled={busy}
              onInput={() => setArrivalError("")}
              onChange={(event) => setArrival(event.target.value)}
            />
          </Field>
          <Button type="submit" disabled={busy} className="mt-6">
            <CalendarPlus weight="bold" aria-hidden />
            예약 추가
          </Button>
        </div>
      ) : (
        <Notice icon={<HourglassMedium weight="bold" aria-hidden />}>
          예약 마감 상태라 현장 참가만 받을 수 있어요.
        </Notice>
      )}
      <fieldset className="grid gap-2 border-t border-line pt-3">
        <legend className="float-left w-full font-bold">바로 참가 (수단을 누르면 저장)</legend>
        <Field label="1인 바인" error={amountError}>
          <MoneyInput
            ref={amountRef}
            value={amount}
            disabled={busy}
            // 금액 칸의 Enter가 '예약 추가'를 실행하지 않게 한다.
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
            onChange={(value) => {
              setAmount(value);
              setAmountError("");
            }}
          />
        </Field>
        <PayButtonRow>
          {PAYMENT_METHODS.map((method) => (
            <PayButton key={method} method={method} disabled={busy} onClick={() => walkIn(method)} />
          ))}
        </PayButtonRow>
      </fieldset>
      <p role="status" className="text-sm font-semibold empty:sr-only">
        {busy ? "저장 중…" : ""}
      </p>
      <p role="alert" className="text-sm font-semibold text-danger empty:sr-only">
        {error}
      </p>
    </form>
  );
}
