import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useToast } from "@/components/ui/toast";
import { clientRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/graphql";
import { loginHref } from "@/lib/auth";
import { PAYMENT_LABEL, type PaymentMethod } from "@/lib/domain";
import { formatWon } from "@/lib/format";
import { SAVE_FAILED } from "@/lib/messages";
import { useMounted } from "@/lib/use-mounted";
import {
  canPay,
  isSaved,
  type Entry,
  type GameData,
  type PayAttempt,
  type PayTarget,
} from "./game";
import { useStaffData } from "./use-staff-data";

const CHANGED = "다른 기기에서 바뀌었어요";
/** 그사이 대상이 바뀌었다는 서버 오류 */
const STALE = new Set([
  "RESERVATION_NOT_WAITING",
  "ALREADY_JOINED",
  "ENTRY_OUT",
  "GAME_SESSION_CLOSED",
  "NOT_FOUND",
]);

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
  const [failed, setFailed] = useState(false);
  const [limitHit, setLimitHit] = useState(false);
  const [returning, setReturning] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  // 키는 "무엇을 어떻게"라 화면이 다시 읽혀도 같다. 같은 키로 다시 보내면 서버가 한 번만 저장한다.
  const requestIds = useRef(new Map<string, string>());
  const unknown = useRef(new Map<string, PayAttempt>());

  function forget(key: string) {
    requestIds.current.delete(key);
    unknown.current.delete(key);
  }

  function closePanel() {
    setPanel(null);
    setFailed(false);
    setLimitHit(false);
  }

  /** 새로 읽은 값에 맞춘다. */
  function reconcile({ gameSession }: GameData) {
    let open = panel;
    // 응답을 잃었던 결제가 저장돼 있으면 알리고, 그 줄을 닫는다.
    for (const [key, attempt] of unknown.current) {
      if (!isSaved(attempt, gameSession)) continue;
      forget(key);
      toast.show({ text: attempt.message });
      if (open?.id === attempt.id) {
        closePanel();
        open = null;
      }
    }
    if (saving) return;
    if (open && !canPay(open, gameSession)) {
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
      before: entry?.buyIns.length ?? 0,
      message: `${nickname} ${kind === "checkin" ? "참가" : "리바이"} ${PAYMENT_LABEL[method]} ${formatWon(amount)}`,
    };
    const key = `${kind}|${id}|${method}|${amount}|${allowOverLimit}`;
    const clientRequestId = requestIds.current.get(key) ?? crypto.randomUUID();
    requestIds.current.set(key, clientRequestId);

    // 새 값을 읽은 뒤에 닫는다. 표시가 찍힌 줄(또는 빠진 줄)에서 초점이 이어진다.
    const succeed = async () => {
      forget(key);
      toast.show({ text: attempt.message });
      if (!mounted.current) return;
      await reload();
      if (mounted.current) closePanel();
    };

    setSaving(true);
    setFailed(false);
    try {
      await clientRequest(kind === "checkin" ? CHECK_IN : REBUY, {
        input:
          kind === "checkin"
            ? { clientRequestId, reservationId: id, paymentMethod: method, amount }
            : { clientRequestId, entryId: id, paymentMethod: method, amount, allowOverLimit },
      });
      await succeed();
    } catch (cause) {
      // 화면을 벗어났으면 결과만 알린다.
      if (!mounted.current) return toast.show({ text: SAVE_FAILED, tone: "alert" });
      const code = cause instanceof ApiError ? cause.code : "NETWORK";
      if (code === "UNAUTHENTICATED") return toLogin();
      const latest = await reload();
      if (!mounted.current) return;
      if (code === "REBUY_LIMIT_EXCEEDED") return setLimitHit(true);
      // 저장됐는데 응답만 잃었을 수 있다.
      if (latest && isSaved(attempt, latest.gameSession)) return await succeed();
      if (STALE.has(code)) {
        closePanel();
        return toast.show({ text: CHANGED });
      }
      unknown.current.set(key, attempt);
      setFailed(true);
    } finally {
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
      if (mounted.current && cause instanceof ApiError && cause.code === "UNAUTHENTICATED") {
        return toLogin();
      }
      toast.show({ text: SAVE_FAILED, tone: "alert" });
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
    failed,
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
