"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, TextInput } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { isCancelled, isStale, type Draft, type Reservation } from "@/lib/staff/game";
import { useCorrection, type CorrectionProps } from "@/lib/staff/use-correction";
import { ARRIVAL_PARTIAL } from "@/lib/messages";
import { useFallbackFocus } from "@/lib/use-fallback-focus";
import { reservationNameId } from "./game-panels";
import { NicknameForm } from "./nickname-form";

const UPDATE = `
  mutation UpdateReservation($input: UpdateReservationInput!) {
    updateReservation(input: $input) { gameSession { id } }
  }
`;
const CANCEL = `
  mutation CancelReservation($input: CancelReservationInput!) {
    cancelReservation(input: $input) { gameSession { id } }
  }
`;

const focusCandidates = (reservationId: string) => [reservationNameId(reservationId), "waiting-title"];

/** 예약 대기 줄의 닉네임·도착 시간 수정과 예약 취소 */
export function ReservationSheet({
  reservation,
  onClose,
  onDraft,
  ...props
}: CorrectionProps & {
  onDraft: (draft: Draft | null) => void;
  /** 없으면 닫혀 있다. */
  reservation: Reservation | null;
}) {
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [arrivalError, setArrivalError] = useState("");
  const { run, saving, error, duplicate, clear } = useCorrection({ ...props, onGone: close });
  useFallbackFocus(reservation?.id, focusCandidates);
  // 다른 예약을 열면 처음 화면부터 보인다.
  const [shown, setShown] = useState(reservation?.id);
  if (reservation?.id !== shown) {
    setShown(reservation?.id);
    setEditing(false);
    setConfirming(false);
    clear();
  }

  function close() {
    setConfirming(false);
    onClose();
  }

  const find = (list: Reservation[], id: string) => list.find((item) => item.id === id);

  function update({ id, nickname: before, arrivalTime: arrivalBefore }: Reservation, nickname: string, arrivalTime: string | null) {
    if (nickname === before && arrivalTime === (arrivalBefore ?? null)) return close();
    void run({
      mutation: UPDATE,
      input: { reservationId: id, nickname, arrivalTime },
      applied: (session) => {
        const now = find(session.reservations, id);
        return now?.nickname === nickname && (now.arrivalTime ?? null) === arrivalTime;
      },
      untouched: (session) =>
        !isStale(
          { kind: "reservation", id, nickname: before, arrivalTime: arrivalBefore ?? null },
          session,
        ),
      done: () => {
        toast.show({ text: "저장했어요" });
        close();
      },
    });
  }

  function cancel({ id, nickname }: Reservation) {
    void run({
      mutation: CANCEL,
      input: { reservationId: id },
      applied: (session) => isCancelled(session, id, nickname),
      untouched: (session) => find(session.reservations, id) !== undefined,
      done: () => {
        toast.show({ text: `${nickname} 예약을 취소했어요` });
        close();
      },
    });
  }

  return (
    <>
      <Sheet
        open={reservation !== null}
        title={editing ? "예약 수정" : (reservation?.nickname ?? "")}
        onClose={close}
        busy={saving}
      >
        {!reservation ? null : editing ? (
          <NicknameForm
            current={reservation.nickname}
            saving={saving}
            duplicate={duplicate}
            error={error}
            onSubmit={(nickname, form) => {
              const arrival = form.elements.namedItem("arrival") as HTMLInputElement;
              // 일부만 적은 시간은 값이 비어, 그대로 보내면 현장 도착이 된다.
              if (arrival.validity.badInput) {
                setArrivalError(ARRIVAL_PARTIAL);
                return arrival.focus();
              }
              update(reservation, nickname, arrival.value || null);
            }}
          >
            <Field label="도착 시간" hint="비우면 현장 도착" error={arrivalError}>
              <TextInput
                type="time"
                name="arrival"
                defaultValue={reservation.arrivalTime ?? ""}
                readOnly={saving}
                onInput={() => setArrivalError("")}
              />
            </Field>
          </NicknameForm>
        ) : (
          <div className="grid gap-3">
            <p className="text-ink-2">
              접수 {reservation.number}번,{" "}
              {reservation.arrivalTime ? `${reservation.arrivalTime} 도착` : "현장 도착"}
            </p>
            <div className="grid gap-2">
              <Button
                wide
                onClick={() => {
                  clear();
                  setArrivalError("");
                  setEditing(true);
                  onDraft({
                    kind: "reservation",
                    id: reservation.id,
                    nickname: reservation.nickname,
                    arrivalTime: reservation.arrivalTime ?? null,
                  });
                }}
              >
                닉네임·도착 시간 수정
              </Button>
              <Button
                variant="dangerOutline"
                wide
                onClick={() => {
                  clear();
                  setConfirming(true);
                }}
              >
                예약 취소
              </Button>
            </div>
          </div>
        )}
      </Sheet>
      <ConfirmDialog
        open={reservation !== null && confirming}
        title={reservation ? `${reservation.nickname} 예약을 취소할까요?` : ""}
        confirmLabel="예약 취소"
        onConfirm={() => reservation && cancel(reservation)}
        onClose={() => setConfirming(false)}
        pending={saving}
        error={error}
      >
        대기 목록에서 빠져요. 다시 예약할 수는 있어요.
      </ConfirmDialog>
    </>
  );
}
