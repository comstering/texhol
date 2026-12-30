"use client";

import { useId } from "react";
import { Button } from "./button";
import { Sheet } from "./sheet";

/** 제목은 대상 이름이 든 질문, 본문은 결과, 버튼은 동작 이름과 "그대로 두기". */
export function ConfirmDialog({
  open,
  title,
  confirmLabel,
  onConfirm,
  onClose,
  pending = false,
  confirmDisabled = false,
  error,
  children,
}: {
  open: boolean;
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  pending?: boolean;
  /** 결과를 다시 확인하는 동안처럼 아직 확정할 수 없을 때 */
  confirmDisabled?: boolean;
  /** 저장 실패 문구 */
  error?: string;
  children: React.ReactNode;
}) {
  const bodyId = useId();

  return (
    <Sheet open={open} title={title} onClose={onClose} busy={pending} describedBy={bodyId}>
      <div id={bodyId} className="mb-3">{children}</div>
      <p role="alert" className="mb-3 rounded-control border border-danger px-3 py-2.5 text-sm font-semibold text-danger empty:sr-only">
        {error}
      </p>
      <div className="grid gap-2">
        <Button variant="danger" wide pending={pending} disabled={confirmDisabled} onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button wide disabled={pending} onClick={onClose}>
          그대로 두기
        </Button>
      </div>
    </Sheet>
  );
}
