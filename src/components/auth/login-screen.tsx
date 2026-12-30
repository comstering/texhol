"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { TopBar } from "@/components/ui/top-bar";
import { clientRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/graphql";
import { SAVE_FAILED } from "@/lib/messages";
import { useMounted } from "@/lib/use-mounted";

const LOGIN = `
  mutation Login($input: LoginInput!) {
    login(input: $input) { expiresAt }
  }
`;

const ME = "query Me { me { id } }";

const NO_COOKIE = "로그인을 유지할 수 없어요. 브라우저에서 쿠키를 허용한 뒤 다시 로그인해 주세요.";

/** 로그인 직후인데 로그인이 풀려 있으면 세션 쿠키가 저장되지 않은 것이다. */
async function keepsSession() {
  try {
    await clientRequest(ME);
    return true;
  } catch (error) {
    // 확인하지 못한 것은 막지 않는다. 다음 화면이 다시 확인한다.
    return !(error instanceof ApiError && error.code === "UNAUTHENTICATED");
  }
}

const MESSAGES: Record<string, string> = {
  LOGIN_FAILED: "아이디 또는 비밀번호가 맞지 않아요.",
  LOGIN_LOCKED: "로그인 시도가 많아요. 잠시 후 다시 시도해 주세요.",
};

export function LoginScreen({ next }: { next: string }) {
  const router = useRouter();
  const toast = useToast();
  const mounted = useMounted();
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
      if (!(await keepsSession())) {
        if (!mounted.current) return toast.show({ text: NO_COOKIE, tone: "alert" });
        setFormError(NO_COOKIE);
        setPending(false);
        return;
      }
      // 벗어났으면 끌고 오지 않고 결과만 알린다(DESIGN-SPEC "저장 규칙").
      if (!mounted.current) return toast.show({ text: "로그인했어요" });
      // 이동이 끝날 때까지 저장 중으로 둔다.
      router.replace(next);
    } catch (error) {
      const code = error instanceof ApiError ? error.code : "";
      const message = MESSAGES[code] ?? SAVE_FAILED;
      if (!mounted.current) return toast.show({ text: message, tone: "alert" });
      setFormError(message);
      setPending(false);
      // 누른 버튼이 저장 중에 비활성이 되며 초점을 잃는다. 다시 적을 칸으로 옮긴다.
      passwordRef.current?.focus();
    }
  }

  return (
    <>
      <TopBar title="로그인" back={{ href: "/", label: "지점 찾기로", disabled: pending }} />
      <main className="mx-auto w-full max-w-110 px-4 py-6">
        {/* method="post": 스크립트가 뜨기 전에 눌러도 비밀번호가 주소에 남지 않는다. */}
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
      </main>
    </>
  );
}
