"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import {
  LOGIN_ID_RULE,
  accountProblems,
  type AccountDraft,
  type StaffAccount,
} from "@/lib/staff/settings";
import { useSettingSave } from "@/lib/staff/use-setting-save";

const CREATE = `
  mutation CreateStaffAccount($input: CreateStaffAccountInput!) {
    createStaffAccount(input: $input) { id }
  }
`;

const EMPTY: AccountDraft = { name: "", loginId: "", password: "" };

const DUPLICATE_LOGIN_ID = "이미 있는 아이디예요. 다른 아이디를 적어 주세요.";

/** 계정 만들기 */
export function AccountSheet({
  open,
  accounts,
  reload,
  onClose,
}: {
  open: boolean;
  accounts: StaffAccount[];
  reload: () => Promise<{ accounts: StaffAccount[] } | null>;
  onClose: () => void;
}) {
  const toast = useToast();
  const [draft, setDraft] = useState(EMPTY);
  const [problems, setProblems] = useState<Partial<AccountDraft>>({});
  const formRef = useRef<HTMLFormElement>(null);
  /** 결과를 모른 뒤 다시 눌러도 처음 누를 때의 목록과 견준다. */
  const attempt = useRef<{ key: string; existed: boolean } | null>(null);
  /** 같은 저장인지 가리는 키에 비밀번호를 담아 두지 않고, 고친 횟수를 쓴다. */
  const passwordEdits = useRef(0);
  const { run, saving, error, duplicate, clear } = useSettingSave({ reload });
  const loginIdProblem = duplicate ? DUPLICATE_LOGIN_ID : problems.loginId;

  const focus = (field: keyof AccountDraft) =>
    (formRef.current?.elements.namedItem(field) as HTMLElement | null)?.focus();

  useEffect(() => {
    if (duplicate) (formRef.current?.elements.namedItem("loginId") as HTMLElement | null)?.focus();
  }, [duplicate]);

  function change(key: keyof AccountDraft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
    setProblems((current) => ({ ...current, [key]: undefined }));
    if (key === "loginId") clear();
    if (key === "password") passwordEdits.current += 1;
  }

  // 닫힌 뒤에도 마운트돼 있으므로 적은 비밀번호를 비운다.
  function close() {
    setDraft(EMPTY);
    attempt.current = null;
    onClose();
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = accountProblems(draft);
    setProblems(Object.fromEntries(found));
    if (found.length > 0) return focus(found[0][0]);
    const input = { name: draft.name.trim(), loginId: draft.loginId.trim(), password: draft.password };
    // 비밀번호를 바꿔 다시 누르면 다른 저장이다. 앞 요청이 저장됐으면 "이미 있는 아이디"로 알게 된다.
    const key = JSON.stringify([input.loginId, input.name, passwordEdits.current]);
    const existed =
      attempt.current?.key === key
        ? attempt.current.existed
        : accounts.some((item) => item.loginId === input.loginId);
    attempt.current = { key, existed };
    void run({
      key,
      mutation: CREATE,
      variables: { input },
      applied: (latest) =>
        !existed &&
        latest.accounts.some((item) => item.loginId === input.loginId && item.name === input.name),
      done: () => {
        toast.show({ text: "계정을 만들었어요" });
        close();
      },
    });
  }

  return (
    <Sheet open={open} title="계정 만들기" onClose={close} busy={saving}>
      <form ref={formRef} noValidate onSubmit={submit}>
        <fieldset disabled={saving} className="grid min-w-0 gap-3">
          <Field label="이름" error={problems.name}>
            <TextInput
              name="name"
              value={draft.name}
              autoComplete="off"
              onChange={(event) => change("name", event.target.value)}
            />
          </Field>
          <Field
            label="아이디"
            hint={loginIdProblem === LOGIN_ID_RULE ? undefined : LOGIN_ID_RULE}
            error={loginIdProblem}
          >
            <TextInput
              name="loginId"
              value={draft.loginId}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              translate="no"
              onChange={(event) => change("loginId", event.target.value)}
            />
          </Field>
          <Field label="처음 비밀번호" hint="8자 이상. 본인에게 직접 알려 주세요." error={problems.password}>
            <TextInput
              type="password"
              name="password"
              value={draft.password}
              autoComplete="new-password"
              onChange={(event) => change("password", event.target.value)}
            />
          </Field>
          <p role="alert" className="font-semibold text-danger empty:sr-only">
            {error}
          </p>
          <Button type="submit" variant="primary" wide pending={saving}>
            계정 만들기
          </Button>
        </fieldset>
      </form>
    </Sheet>
  );
}
