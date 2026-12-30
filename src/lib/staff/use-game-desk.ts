import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useToast } from "@/components/ui/toast";
import { clientRequest } from "@/lib/api/client";
import { ApiError, isUnknownResult } from "@/lib/api/graphql";
import { loginHref } from "@/lib/auth";
import { PAYMENT_LABEL, type PaymentMethod } from "@/lib/domain";
import { formatWon } from "@/lib/format";
import { SAVE_FAILED, SAVE_UNKNOWN } from "@/lib/messages";
import { useMounted } from "@/lib/use-mounted";
import {
  canPay,
  failureKind,
  isRecorded,
  targetKey,
  type Entry,
  type GameData,
  type PayAttempt,
  type PayTarget,
} from "./game";
import { useStaffData } from "./use-staff-data";

const CHANGED = "다른 기기에서 바뀌었어요";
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

/**
 * 게임 화면의 조회와 줄에서 하는 동작(참가 등록·리바이·복귀), 손님 추가 시트의 열림.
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
      toast.show({ text: recorded(found) });
      if (open && targetKey(open) === key) {
        closePanel();
        open = null;
      }
    }
    if (saving) return;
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
  const busy = saving || returning !== null;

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
    const settle = async (text: string) => {
      forget(key);
      toast.show({ text });
      if (!mounted.current) return;
      await reload();
      if (mounted.current) closePanel();
    };

    paying.current = key;
    setSaving(true);
    setError("");
    try {
      await clientRequest(kind === "checkin" ? CHECK_IN : REBUY, {
        input:
          kind === "checkin"
            ? { clientRequestId, reservationId: id, paymentMethod: method, amount }
            : { clientRequestId, entryId: id, paymentMethod: method, amount, allowOverLimit },
      });
      await settle(describe(attempt));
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
        return await settle(found ? recorded(found) : CONFLICT);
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
      if (failure === "unknown") {
        const attempts = [...(unknown.current.get(key) ?? []), attempt];
        unknown.current.set(key, attempts);
        // 저장됐는데 응답만 잃었을 수 있다.
        const found = attempts.find((item) => latest && isRecorded(item, latest.gameSession));
        if (found) return await settle(recorded(found));
      }
      // 다시 읽지도 못했으면 저장됐는지 모른다.
      setError(unsure && !latest ? SAVE_UNKNOWN : PAY_FAILED);
    } finally {
      paying.current = null;
      if (mounted.current) setSaving(false);
    }
  }

  async function comeBack(entry: Entry) {
    if (busy) return;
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
    openPanel,
    closePanel,
    pay,
    comeBack,
  };
}
