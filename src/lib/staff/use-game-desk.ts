import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/toast";
import { clientRequest } from "@/lib/api/client";
import { ApiError, isUnknownResult } from "@/lib/api/graphql";
import { loginHref } from "@/lib/auth";
import { PAYMENT_LABEL, type PaymentMethod } from "@/lib/domain";
import { formatWon } from "@/lib/format";
import { CHANGED, RECORD_CHANGED, SAVE_FAILED, SAVE_UNKNOWN } from "@/lib/messages";
import { useMounted } from "@/lib/use-mounted";
import {
  canPay,
  failureKind,
  isRecorded,
  isStale,
  targetKey,
  type Draft,
  type Entry,
  type GameData,
  type PayAttempt,
  type PayTarget,
} from "./game";
import type { PendingCorrection } from "./use-correction";
import { useStaffData } from "./use-staff-data";

const PAY_FAILED = "저장하지 못했어요. 연결을 확인하고 수단을 다시 눌러 주세요.";
const CONFLICT = "앞서 누른 결제가 저장돼 있어요. 기록을 확인해 주세요.";

function describe({ kind, nickname, method, amount }: PayAttempt) {
  return `${nickname} ${kind === "checkin" ? "참가" : "리바이"} ${PAYMENT_LABEL[method]} ${formatWon(amount)}`;
}

/** 결과를 모르다가 읽은 값에서 확인한 결제 */
const recorded = (attempt: PayAttempt) => `${describe(attempt)}이 기록돼 있어요`;

const CHECK_IN = `
  mutation CheckIn($input: CheckInReservationInput!) {
    checkInReservation(input: $input) { entry { id } }
  }
`;
const REBUY = `
  mutation Rebuy($input: AddRebuyInput!) {
    addRebuy(input: $input) { entry { id } }
  }
`;
const SET_OUT = `
  mutation SetEntryOut($input: SetEntryOutInput!) {
    setEntryOut(input: $input) { entry { id } }
  }
`;

export type SheetTarget = { kind: "entry" | "reservation"; id: string } | { kind: "status" };

/** 시트가 가리키는 것이 아직 있고 고칠 수 있는지. 상태 시트는 바뀐 상태를 그대로 보인다. */
function stillOpen(sheet: SheetTarget, session: GameData["gameSession"]) {
  if (sheet.kind === "status") return true;
  const list = sheet.kind === "entry" ? session.entries : session.reservations;
  return session.status !== "CLOSED" && list.some((item) => item.id === sheet.id);
}

/**
 * 게임 화면의 조회와 줄에서 하는 동작(참가 등록·리바이·복귀), 손님 추가·정정 시트의 열림.
 * 낙관적 갱신은 하지 않고 성공한 뒤 다시 읽는다.
 */
export function useGameDesk(query: string, variables: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const mounted = useMounted();
  const [panel, setPanel] = useState<PayTarget | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [limitHit, setLimitHit] = useState(false);
  const [returning, setReturning] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  /** 열린 정정·상태 시트 */
  const [sheet, setSheet] = useState<SheetTarget | null>(null);
  const [correcting, setCorrecting] = useState(false);
  /** 열린 수정 화면의 처음 값 */
  const [draft, setDraft] = useState<Draft | null>(null);
  const pendingRef = useRef<PendingCorrection | null>(null);
  // 요청 키는 결과가 확인될 때까지 대상마다 하나다. 같은 키로 다시 보내면 서버가 한 번만 저장하고,
  // 수단이나 금액이 다르면 REQUEST_ID_CONFLICT로 알려 준다.
  const requestIds = useRef(new Map<string, string>());
  /** 대상마다 결과를 모르는 시도들 */
  const unknown = useRef(new Map<string, PayAttempt[]>());
  /** 지금 보내는 중인 대상. 그 결과는 pay()가 다룬다. */
  const paying = useRef<string | null>(null);

  function forget(key: string) {
    requestIds.current.delete(key);
    unknown.current.delete(key);
  }

  function closePanel() {
    setPanel(null);
    setError("");
    setLimitHit(false);
  }

  /** 새로 읽은 값에 맞춘다. */
  function reconcile({ gameSession }: GameData) {
    let open = panel;
    // 응답을 잃었던 결제가 기록돼 있으면 알리고, 그 줄을 닫는다.
    for (const [key, attempts] of unknown.current) {
      if (key === paying.current) continue;
      const found = attempts.find((attempt) => isRecorded(attempt, gameSession));
      if (!found) continue;
      forget(key);
      const entryId =
        found.kind === "rebuy"
          ? found.id
          : gameSession.entries.find((item) => item.nickname === found.nickname)?.id;
      // 저장 중이거나 시트가 열려 있으면 "정정"을 달지 않는다. 누르면 보던 줄이 닫혀 실패가 숨는다.
      const idle = !saving && returning === null && !correcting && !adding && !sheet && paying.current === null;
      toast.show(idle ? withCorrect(recorded(found), entryId) : { text: recorded(found) });
      if (open && targetKey(open) === key) {
        closePanel();
        open = null;
      }
    }
    // 종료한 게임은 고칠 수 없다.
    if (gameSession.status === "CLOSED") toast.dismissAction();
    if (saving || correcting) return;
    const pending = pendingRef.current;
    if (sheet && pending?.applied(gameSession)) {
      // 응답을 잃은 정정이 반영돼 있다.
      pendingRef.current = null;
      pending.done();
    } else if (sheet && (!stillOpen(sheet, gameSession) || (draft && isStale(draft, gameSession)))) {
      showSheet(null);
      toast.show({ text: CHANGED });
    }
    if (open && !canPay(open, gameSession)) {
      forget(targetKey(open));
      closePanel();
      toast.show({ text: CHANGED });
    }
    if (adding && gameSession.status === "CLOSED") {
      setAdding(false);
      toast.show({ text: CHANGED });
    }
  }

  const staff = useStaffData<GameData>({ query, variables, onData: reconcile });
  const { reload } = staff;
  const busy = saving || returning !== null || correcting;

  // 화면을 벗어나면 "정정"이 달린 알림은 쓸 수 없다.
  const { dismissAction } = toast;
  useEffect(() => dismissAction, [dismissAction]);

  /** 알림의 [정정]에서도 부른다. */
  const withCorrect = (text: string, entryId: string | undefined) => ({
    text,
    action: entryId
      ? { label: "정정", onClick: () => openSheet({ kind: "entry", id: entryId }) }
      : undefined,
  });

  /** 수정 화면이 바뀌면 앞서 결과를 모르던 저장은 더 따라가지 않는다. */
  function changeDraft(next: Draft | null) {
    pendingRef.current = null;
    setDraft(next);
  }

  function showSheet(target: SheetTarget | null) {
    changeDraft(null);
    setSheet(target);
  }

  /** 시트를 열면 펼친 결제 줄은 닫는다. */
  function openSheet(target: SheetTarget) {
    closePanel();
    showSheet(target);
  }

  function toLogin() {
    router.replace(loginHref(`${window.location.pathname}${window.location.search}`));
  }

  function openPanel(target: PayTarget) {
    if (busy) return;
    closePanel();
    setPanel(target);
  }

  /** O-1: 수단을 누르면 바로 저장한다. */
  async function pay(method: PaymentMethod, amount: number, allowOverLimit: boolean) {
    const session = staff.data?.gameSession;
    if (!session || !panel || busy) return;
    const { kind, id } = panel;
    const entry = session.entries.find((item) => item.id === id);
    const nickname =
      kind === "checkin" ? session.reservations.find((item) => item.id === id)?.nickname : entry?.nickname;
    if (!nickname) return;

    const attempt: PayAttempt = {
      kind,
      id,
      nickname,
      before: entry?.buyIns.map((buyIn) => buyIn.id) ?? [],
      method,
      amount,
    };
    const key = targetKey(panel);
    const clientRequestId = requestIds.current.get(key) ?? crypto.randomUUID();
    requestIds.current.set(key, clientRequestId);

    // 새 값을 읽은 뒤에 닫는다. 표시가 찍힌 줄(또는 빠진 줄)에서 초점이 이어진다.
    const settle = async (text: string, entryId?: string) => {
      forget(key);
      toast.show(mounted.current ? withCorrect(text, entryId) : { text });
      if (!mounted.current) return;
      await reload();
      if (mounted.current) closePanel();
    };

    /** 결제가 들어간 참가. 참가 등록은 읽은 값에서 닉네임으로 찾는다. */
    const entryOf = (session: GameData["gameSession"]) =>
      kind === "rebuy" ? id : session.entries.find((item) => item.nickname === nickname)?.id;

    dismissAction();
    paying.current = key;
    setSaving(true);
    setError("");
    try {
      const data = await clientRequest<{
        checkInReservation?: { entry: { id: string } };
      }>(kind === "checkin" ? CHECK_IN : REBUY, {
        input:
          kind === "checkin"
            ? { clientRequestId, reservationId: id, paymentMethod: method, amount }
            : { clientRequestId, entryId: id, paymentMethod: method, amount, allowOverLimit },
      });
      // 결과를 모른 시도가 있던 키의 성공은 앞 요청의 결과를 돌려준 것일 수 있다.
      // 그 기록이 그사이 지워졌거나 바뀌었는지 확인한다.
      const before = unknown.current.get(key);
      if (before) {
        const latest = mounted.current ? await reload() : null;
        if (!latest) {
          if (!mounted.current) return toast.show({ text: SAVE_UNKNOWN, tone: "alert" });
          return setError(SAVE_UNKNOWN);
        }
        if (![...before, attempt].some((item) => isRecorded(item, latest.gameSession))) {
          forget(key);
          closePanel();
          return toast.show({ text: RECORD_CHANGED, tone: "alert" });
        }
      }
      await settle(describe(attempt), data.checkInReservation?.entry.id ?? id);
    } catch (cause) {
      // 화면을 벗어났으면 결과만 알린다.
      const unsure = isUnknownResult(cause);
      const leftScreen = () =>
        toast.show({
          text: unsure
            ? `${describe(attempt)}이 저장됐는지 확인하지 못했어요. 기록을 확인해 주세요.`
            : SAVE_FAILED,
          tone: "alert",
        });
      if (!mounted.current) return leftScreen();
      const code = cause instanceof ApiError ? cause.code : "NETWORK";
      if (code === "UNAUTHENTICATED") return toLogin();
      const latest = await reload();
      if (!mounted.current) return leftScreen();
      const failure = failureKind(code);
      if (failure === "limit") return setLimitHit(true);
      if (failure === "conflict") {
        const found = unknown.current
          .get(key)
          ?.find((item) => latest && isRecorded(item, latest.gameSession));
        return await settle(found ? recorded(found) : CONFLICT, latest ? entryOf(latest.gameSession) : undefined);
      }
      if (failure === "stale") {
        forget(key);
        closePanel();
        return toast.show({ text: CHANGED });
      }
      // 영업일이 지난 게임은 화면이 "게임을 찾을 수 없어요"로 바뀌어 줄의 안내가 보이지 않는다.
      if (code === "FORBIDDEN") {
        toast.show({ text: `${describe(attempt)}을 저장하지 못했어요`, tone: "alert" });
      }
      // 앞서 결과를 모른 시도가 있으면, 이번이 거절돼도 "저장하지 못했어요"라고 할 수 없다.
      const earlier = unknown.current.has(key);
      if (failure === "unknown") {
        const attempts = [...(unknown.current.get(key) ?? []), attempt];
        unknown.current.set(key, attempts);
        // 저장됐는데 응답만 잃었을 수 있다.
        const found = attempts.find((item) => latest && isRecorded(item, latest.gameSession));
        if (found && latest) return await settle(recorded(found), entryOf(latest.gameSession));
      }
      // 다시 읽지도 못했으면 저장됐는지 모른다.
      setError((unsure ? !latest : earlier) ? SAVE_UNKNOWN : PAY_FAILED);
    } finally {
      paying.current = null;
      if (mounted.current) setSaving(false);
    }
  }

  async function comeBack(entry: Entry) {
    if (busy) return;
    dismissAction();
    setReturning(entry.id);
    try {
      await clientRequest(SET_OUT, { input: { entryId: entry.id, out: false } });
      toast.show({ text: `${entry.nickname}님 복귀` });
    } catch (cause) {
      const failureText = isUnknownResult(cause) ? SAVE_UNKNOWN : SAVE_FAILED;
      if (!mounted.current) return toast.show({ text: failureText, tone: "alert" });
      const code = cause instanceof ApiError ? cause.code : "NETWORK";
      if (code === "UNAUTHENTICATED") return toLogin();
      // 저장됐는데 응답만 잃었을 수 있다.
      const latest = await reload();
      const now = latest?.gameSession.entries.find((item) => item.id === entry.id);
      if (now?.status === "ALIVE") toast.show({ text: `${entry.nickname}님 복귀` });
      else if (failureKind(code) === "stale") toast.show({ text: CHANGED });
      // 다시 읽어 없음을 확인했을 때만 "저장하지 못했어요"라고 한다.
      else toast.show({ text: latest ? SAVE_FAILED : failureText, tone: "alert" });
    } finally {
      if (mounted.current) {
        await reload();
        setReturning(null);
      }
    }
  }

  return {
    ...staff,
    busy,
    panel,
    saving,
    error,
    limitHit,
    returning,
    adding,
    setAdding,
    openAdding: () => {
      // 떠 있는 "정정"을 누르면 시트가 겹친다.
      dismissAction();
      setAdding(true);
    },
    sheet,
    openSheet,
    closeSheet: () => showSheet(null),
    changeDraft,
    pendingRef,
    correcting,
    setCorrecting,
    openPanel,
    closePanel,
    pay,
    comeBack,
  };
}
