"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Sheet } from "@/components/ui/sheet";
import { StatusPill } from "@/components/ui/status-pill";
import { useToast } from "@/components/ui/toast";
import { GAME_STATUS_LABEL, type GameStatus, type Role } from "@/lib/domain";
import type { GameSessionData } from "@/lib/staff/game";
import { useCorrection, type CorrectionProps } from "@/lib/staff/use-correction";
import { useFallbackFocus } from "@/lib/use-fallback-focus";

const UPDATE_STATUS = `
  mutation UpdateGameSessionStatus($input: UpdateGameSessionStatusInput!) {
    updateGameSessionStatus(input: $input) { gameSession { id } }
  }
`;

export const STATUS_BUTTON_ID = "game-status-button";
// 종료 확인과 함께 닫히면 연 버튼으로 돌아가지 못한다.
const focusCandidates = () => [STATUS_BUTTON_ID];

/** 게임 상태 변경과 O-5 종료 확인 */
export function StatusSheet({
  open,
  session,
  role,
  onClose,
  ...props
}: CorrectionProps & { open: boolean; session: GameSessionData; role: Role }) {
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const { run, saving, error, clear } = useCorrection({ ...props, onGone: close });
  useFallbackFocus(open ? STATUS_BUTTON_ID : undefined, focusCandidates);
  const [shown, setShown] = useState(open);
  if (open !== shown) {
    setShown(open);
    setConfirming(false);
    clear();
  }

  function close() {
    setConfirming(false);
    onClose();
  }

  function change(status: GameStatus) {
    void run({
      mutation: UPDATE_STATUS,
      input: { gameSessionId: session.id, status },
      applied: (latest) => latest.status === status,
      done: () => {
        toast.show({
          text: status === "CLOSED" ? "게임을 종료했어요" : `${GAME_STATUS_LABEL[status]} 상태가 됐어요`,
        });
        close();
      },
    });
  }

  const closed = session.status === "CLOSED";
  // 다른 기기가 먼저 종료했으면 확인할 것이 없다. 남겨 두면 다시 연 뒤에 저절로 뜬다.
  if (confirming && closed && !saving) setConfirming(false);
  const waiting = session.reservations.length;
  // 종료 확인 중에는 확인 창이 오류와 저장 중 표시를 맡는다.
  const button = (status: GameStatus, label: string) => (
    <Button variant="primary" wide pending={saving && !confirming} disabled={saving} onClick={() => change(status)}>
      {label}
    </Button>
  );

  return (
    <>
      <Sheet open={open} title="게임 상태" onClose={close} busy={saving}>
        <div className="grid gap-3">
          <p className="flex items-center gap-2">
            지금 <StatusPill status={session.status} />
          </p>
          <p role="alert" className="font-semibold text-danger empty:sr-only">
            {confirming ? "" : error}
          </p>
          {!closed ? (
            <div className="grid gap-2">
              {session.status === "RECRUITING"
                ? button("EARLY_CLOSE", "예약 마감하기")
                : button("RECRUITING", "예약 다시 받기")}
              <Button
                variant="dangerOutline"
                wide
                disabled={saving}
                onClick={() => {
                  clear();
                  setConfirming(true);
                }}
              >
                게임 종료
              </Button>
            </div>
          ) : role === "OWNER" ? (
            button("EARLY_CLOSE", "게임 다시 열기")
          ) : (
            <p>종료한 게임은 점장만 다시 열 수 있어요.</p>
          )}
        </div>
      </Sheet>
      <ConfirmDialog
        open={open && confirming}
        title={`${session.game.name} ${session.round}부를 종료할까요?`}
        confirmLabel="게임 종료"
        onConfirm={() => change("CLOSED")}
        onClose={() => setConfirming(false)}
        pending={saving}
        error={error}
      >
        {waiting > 0
          ? `대기 예약 ${waiting}건이 취소돼요. 참가·결제 기록은 남아요.`
          : "종료하면 참가·리바이를 기록할 수 없어요."}
      </ConfirmDialog>
    </>
  );
}
