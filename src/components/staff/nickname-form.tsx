"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { nicknameProblem } from "@/lib/staff/game";

/** 닉네임 고치기. 함께 고치는 칸은 children으로 넣고 FormData로 읽는다. */
export function NicknameForm({
  current,
  saving,
  duplicate,
  error,
  onSubmit,
  children,
}: {
  current: string;
  saving: boolean;
  /** 서버가 겹친다고 알렸다. 고치기 시작하면 지운다. */
  duplicate: boolean;
  error: string;
  onSubmit: (nickname: string, data: FormData) => void;
  children?: React.ReactNode;
}) {
  const [name, setName] = useState(current);
  const [problem, setProblem] = useState("");
  const [edited, setEdited] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const shownProblem =
    problem || (duplicate && !edited ? "이 게임에 이미 있는 닉네임이에요." : "");

  useEffect(() => {
    if (duplicate) inputRef.current?.focus();
  }, [duplicate]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nickname = name.trim();
    const next = nicknameProblem(nickname);
    setProblem(next);
    setEdited(false);
    if (next) return inputRef.current?.focus();
    onSubmit(nickname, new FormData(event.currentTarget));
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-3">
      <Field label="닉네임" error={shownProblem}>
        <TextInput
          ref={inputRef}
          value={name}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          translate="no"
          readOnly={saving}
          onChange={(event) => {
            setName(event.target.value);
            setProblem("");
            setEdited(true);
          }}
        />
      </Field>
      {children}
      <p role="alert" className="font-semibold text-danger empty:sr-only">
        {error}
      </p>
      <Button type="submit" variant="primary" wide pending={saving}>
        저장
      </Button>
    </form>
  );
}
