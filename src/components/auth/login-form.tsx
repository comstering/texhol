"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { clientRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/graphql";

const LOGIN = `
  mutation Login($input: LoginInput!) {
    login(input: $input) { expiresAt }
  }
`;

const MESSAGES: Record<string, string> = {
  LOGIN_FAILED: "아이디 또는 비밀번호가 맞지 않아요.",
  LOGIN_LOCKED: "로그인 시도가 많아요. 잠시 후 다시 시도해 주세요.",
};
const SAVE_FAILED = "저장하지 못했어요. 연결을 확인하고 다시 눌러 주세요.";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const loginIdRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState({ loginId: "", password: "" });
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    const loginId = loginIdRef.current?.value.trim() ?? "";
    const password = passwordRef.current?.value ?? "";
    const missing = {
      loginId: loginId ? "" : "아이디를 적어 주세요.",
      password: password ? "" : "비밀번호를 적어 주세요.",
    };
    setErrors(missing);
    setFormError("");
    if (missing.loginId) return loginIdRef.current?.focus();
    if (missing.password) return passwordRef.current?.focus();

    setPending(true);
    try {
      await clientRequest(LOGIN, { input: { loginId, password } });
      // 이동이 끝날 때까지 저장 중으로 둔다.
      router.replace(next);
    } catch (error) {
      const code = error instanceof ApiError ? error.code : "";
      setFormError(MESSAGES[code] ?? SAVE_FAILED);
      setPending(false);
    }
  }

  return (
    // method="post": 스크립트가 뜨기 전에 눌러도 비밀번호가 주소에 남지 않는다.
    <form method="post" noValidate onSubmit={submit} className="grid gap-3">
      <p role="alert" className="font-semibold text-danger empty:sr-only">
        {formError}
      </p>
      <Field label="아이디" error={errors.loginId}>
        <TextInput
          ref={loginIdRef}
          name="loginId"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          translate="no"
          readOnly={pending}
        />
      </Field>
      <Field label="비밀번호" error={errors.password}>
        <TextInput
          ref={passwordRef}
          name="password"
          type="password"
          autoComplete="current-password"
          readOnly={pending}
        />
      </Field>
      <Button type="submit" variant="primary" size="lg" wide pending={pending} className="mt-2">
        로그인
      </Button>
    </form>
  );
}
