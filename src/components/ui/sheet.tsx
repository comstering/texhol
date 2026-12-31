"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "@phosphor-icons/react/ssr";
import { IconButton } from "./button";
import { ToastOutlet } from "./toast";

/**
 * 휴대폰은 하단 시트, 700px부터 가운데 대화상자(440px). 네이티브 <dialog>를 쓴다.
 * 열면 제목에 초점, 닫으면 연 버튼으로 돌아간다. busy(저장 중)에는 닫히지 않는다.
 */
export function Sheet({
  open,
  title,
  onClose,
  busy = false,
  describedBy,
  initialFocusRef,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  busy?: boolean;
  /** 대화상자 설명으로 읽을 요소의 id */
  describedBy?: string;
  /** 제목 대신 처음 초점을 받을 요소. 키보드·마우스 기기에서만 쓴다(터치는 키보드가 시트를 가린다). */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const pressedOutside = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      openerRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
      const preferred = matchMedia("(pointer: fine)").matches ? initialFocusRef?.current : null;
      (preferred ?? titleRef.current)?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
      openerRef.current?.focus();
    }
  }, [open, initialFocusRef]);

  // 누른 버튼이 비활성화되면 초점이 대화상자 밖으로 빠져 keydown을 못 받는다.
  useEffect(() => {
    if (open && busy) titleRef.current?.focus();
  }, [open, busy]);

  // 시트 안에서 화면이 바뀌어 누른 버튼이 사라지면 제목으로 옮긴다.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog?.open && !dialog.contains(document.activeElement)) titleRef.current?.focus();
  }, [open, title]);

  const isOutside = (event: React.MouseEvent) => {
    const rect = dialogRef.current?.getBoundingClientRect();
    if (!rect || event.target !== dialogRef.current) return false;
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={describedBy}
      // Esc는 keydown에서 막아야 연달아 눌러도 닫히지 않는다.
      // 대화상자를 겹치면 React가 이벤트를 바깥으로 올리므로 안쪽 것만 처리한다.
      onKeyDown={(event) => {
        if (event.key !== "Escape" && event.code !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        // 한글 조합 중의 Esc는 조합 취소다.
        if (!busy && !event.nativeEvent.isComposing) onClose();
      }}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        if (!busy) onClose();
      }}
      // 뒤로 가기 제스처처럼 cancel 없이 닫히는 경우. 먼저 다시 열고 닫기를 묻는다.
      // 부모가 닫지 않으면(저장 중, 닫기 확인) 시트와 입력이 남고, 확인창은 그 위에 뜬다.
      onClose={(event) => {
        if (event.target !== event.currentTarget) return;
        const dialog = dialogRef.current;
        if (!open || !dialog || dialog.open) return;
        dialog.showModal();
        titleRef.current?.focus();
        if (!busy) onClose();
      }}
      onPointerDown={(event) => {
        pressedOutside.current = isOutside(event);
      }}
      onClick={(event) => {
        if (!busy && pressedOutside.current && isOutside(event)) onClose();
      }}
      className="mx-0 mt-auto mb-0 max-h-[90dvh] w-full max-w-full overflow-y-auto overscroll-contain rounded-t-surface bg-surface px-4 pt-2 pb-[max(20px,env(safe-area-inset-bottom))] text-ink shadow-sheet backdrop:bg-scrim open:animate-rise tab:m-auto tab:w-[440px] tab:rounded-surface tab:px-5 tab:pt-3 tab:pb-5"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2
          ref={titleRef}
          id={titleId}
          tabIndex={-1}
          className="min-w-0 text-[19px] font-bold wrap-anywhere focus:outline-none"
        >
          {title}
        </h2>
        <IconButton aria-label="닫기" disabled={busy} onClick={onClose}>
          <X weight="bold" aria-hidden />
        </IconButton>
      </div>
      {open ? children : null}
      <ToastOutlet open={open} />
    </dialog>
  );
}
