"use client";

import { useState } from "react";
import { ArrowClockwise, Plus } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import type { StaffAccount } from "@/lib/staff/settings";
import { useSettingSave } from "@/lib/staff/use-setting-save";
import { useStaffData } from "@/lib/staff/use-staff-data";
import { useFallbackFocus } from "@/lib/use-fallback-focus";
import { AccountSheet } from "./account-sheet";
import { OfflineNotice } from "./offline-notice";

const ACCOUNTS = `
  query Accounts {
    accounts { id loginId name role active }
  }
`;
const SET_ACTIVE = `
  mutation SetAccountActive($input: SetAccountActiveInput!) {
    setAccountActive(input: $input) { id }
  }
`;

type Accounts = { accounts: StaffAccount[] };

const actionId = (id: string) => `account-action-${id}`;
const focusCandidates = (id: string) => [actionId(id)];

/** S-06의 계정 부분. 매장 정보 폼은 서버의 매장 정보 API가 생기면 더한다. */
export function AccountBoard() {
  const { data, failure, loadedAt, reload, retry } = useStaffData<Accounts>({ query: ACCOUNTS });
  const toast = useToast();
  const [confirm, setConfirm] = useState<{ account: StaffAccount; open: boolean } | null>(null);
  const closeConfirm = () => setConfirm((current) => current && { ...current, open: false });
  const { run, saving, error, clear } = useSettingSave<Accounts>({ reload, onGone: closeConfirm });
  const [pendingId, setPendingId] = useState<string>();
  const [sheet, setSheet] = useState<{ key: number; open: boolean } | null>(null);
  // 저장하는 동안 버튼이 비활성화돼 잃은 초점을 되돌린다.
  useFallbackFocus(saving ? pendingId : undefined, focusCandidates);

  function setActive({ id }: StaffAccount, active: boolean) {
    setPendingId(id);
    void run({
      key: `${id}:${active}`,
      mutation: SET_ACTIVE,
      variables: { input: { accountId: id, active } },
      applied: (latest) => latest.accounts.some((item) => item.id === id && item.active === active),
      done: () => {
        toast.show({ text: active ? "계정을 다시 사용해요" : "계정을 비활성화했어요" });
        closeConfirm();
      },
      // 다시 사용은 시트가 없어 알림으로 낸다.
      fail: active ? (text) => toast.show({ text, tone: "alert" }) : undefined,
    });
  }

  return (
    <main className="mx-auto w-full max-w-160 px-4 py-5 pb-[calc(104px+env(safe-area-inset-bottom))] tab:pb-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">스태프 계정</h2>
        <Button
          variant="primary"
          disabled={!data}
          onClick={() => setSheet((current) => ({ key: (current?.key ?? 0) + 1, open: true }))}
        >
          <Plus weight="bold" aria-hidden />
          계정 만들기
        </Button>
      </div>
      <OfflineNotice since={data && failure ? loadedAt : null} className="not-empty:mb-3" />
      {!data ? (
        failure ? (
          <ErrorState
            action={
              <Button onClick={retry}>
                <ArrowClockwise weight="bold" aria-hidden />
                다시 시도
              </Button>
            }
          />
        ) : (
          <Skeleton />
        )
      ) : (
        <ul className="grid gap-2">
          {data.accounts.map((account) => (
            <li
              key={account.id}
              className="flex min-h-17 items-center gap-3 rounded-surface bg-surface px-4 py-2.5"
            >
              <div className={`min-w-0 flex-1 ${account.active ? "" : "text-ink-2"}`}>
                <p className="font-bold wrap-anywhere">{account.name}</p>
                <p className="text-sm text-ink-2 wrap-anywhere">
                  <span translate="no">{account.loginId}</span>,{" "}
                  {account.role === "OWNER" ? "점장" : "스태프"}
                  {account.active ? "" : ", 비활성"}
                </p>
              </div>
              {account.role === "OWNER" ? null : (
                <Button
                  id={actionId(account.id)}
                  variant={account.active ? "dangerOutline" : "outline"}
                  aria-label={`${account.name} 계정 ${account.active ? "비활성화" : "다시 사용"}`}
                  pending={saving && pendingId === account.id && !confirm?.open}
                  disabled={saving}
                  onClick={() => {
                    clear();
                    if (account.active) return setConfirm({ account, open: true });
                    setActive(account, true);
                  }}
                >
                  {account.active ? "비활성화" : "다시 사용"}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={confirm?.open ?? false}
        title={confirm ? `${confirm.account.name} 계정을 비활성화할까요?` : ""}
        confirmLabel="비활성화"
        onConfirm={() => confirm && setActive(confirm.account, false)}
        onClose={closeConfirm}
        pending={saving}
        error={error}
      >
        로그인해 둔 기기에서도 바로 로그아웃돼요.
      </ConfirmDialog>
      {sheet && data ? (
        <AccountSheet
          key={sheet.key}
          open={sheet.open}
          accounts={data.accounts}
          reload={reload}
          onClose={() => setSheet((current) => current && { ...current, open: false })}
        />
      ) : null}
    </main>
  );
}
