"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { MoneyInput } from "@/components/ui/money-input";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import {
  SCHEDULE_LABEL,
  WEEKDAYS,
  editState,
  gameDraft,
  gameInput,
  gameProblems,
  sameGame,
  type GameDraft,
  type GameInput,
  type GameType,
  type ScheduleType,
} from "@/lib/staff/settings";
import { CHANGED } from "@/lib/messages";
import { useSettingSave } from "@/lib/staff/use-setting-save";

const CREATE = `
  mutation CreateGame($input: GameInput!) {
    createGame(input: $input) { id }
  }
`;
const UPDATE = `
  mutation UpdateGame($id: ID!, $input: GameInput!) {
    updateGame(id: $id, input: $input) { id }
  }
`;

const DUPLICATE_NAME = "같은 이름이 이미 있어요. 다른 이름을 적어 주세요.";

type Problems = Partial<Record<keyof GameDraft, string>>;

/** 게임 종류 추가·수정 */
export function GameSheet({
  open,
  game,
  games,
  reload,
  onClose,
}: {
  open: boolean;
  /** 없으면 추가 */
  game: GameType | null;
  games: GameType[];
  reload: () => Promise<{ games: GameType[] } | null>;
  onClose: () => void;
}) {
  const toast = useToast();
  const [initial] = useState(() => gameDraft(game));
  const [draft, setDraft] = useState(initial);
  const [problems, setProblems] = useState<Problems>({});
  const [discarding, setDiscarding] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  /** 결과를 모른 뒤 다시 눌러도 처음 누를 때의 목록과 견준다. */
  const attempt = useRef<{ key: string; existed: boolean } | null>(null);
  /** 이 화면에서 보낸 값. 응답을 잃었으면 저장됐을 수 있다. */
  const sent = useRef<GameInput[]>([]);
  const { run, saving, error, duplicate, clear } = useSettingSave({ reload, onGone: onClose });
  const nameProblem = duplicate ? DUPLICATE_NAME : problems.name;

  const focus = (field: keyof GameDraft) =>
    (formRef.current?.elements.namedItem(field) as HTMLElement | null)?.focus();

  useEffect(() => {
    if (duplicate) (formRef.current?.elements.namedItem("name") as HTMLElement | null)?.focus();
  }, [duplicate]);

  function change<Key extends keyof GameDraft>(key: Key, value: GameDraft[Key]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setProblems((current) => ({ ...current, [key]: undefined }));
    if (key === "name") clear();
  }

  function close() {
    setDiscarding(false);
    onClose();
  }

  function requestClose() {
    if (JSON.stringify(draft) !== JSON.stringify(initial)) return setDiscarding(true);
    close();
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = gameProblems(draft);
    setProblems(Object.fromEntries(found));
    if (found.length > 0) return focus(found[0][0]);
    const input = gameInput(draft);
    const done = () => {
      toast.show({ text: "게임 종류를 저장했어요" });
      close();
    };
    if (game) {
      const current = games.find((item) => item.id === game.id);
      const state = editState(current, game, sent.current, input);
      if (state === "unchanged") return close();
      if (state === "saved") return done();
      if (state === "changed") {
        toast.show({ text: CHANGED });
        return close();
      }
    }
    const key = JSON.stringify([game?.id, input]);
    const existed =
      attempt.current?.key === key
        ? attempt.current.existed
        : games.some((item) => item.name === input.name);
    attempt.current = { key, existed };
    sent.current.push(input);
    void run({
      key,
      mutation: game ? UPDATE : CREATE,
      variables: game ? { id: game.id, input } : { input },
      applied: (latest) =>
        game
          ? latest.games.some((item) => item.id === game.id && sameGame(item, input))
          : !existed && latest.games.some((item) => sameGame(item, input)),
      done,
    });
  }

  return (
    <>
      {/* 시트보다 먼저 둔다. 함께 닫을 때 확인창이 먼저 닫혀야 초점이 연 버튼으로 돌아간다. */}
      <ConfirmDialog
        open={open && discarding}
        title="저장하지 않고 닫을까요?"
        confirmLabel="저장하지 않고 닫기"
        onConfirm={close}
        onClose={() => setDiscarding(false)}
      >
        바꾼 내용이 사라져요.
      </ConfirmDialog>
      <Sheet
        open={open}
        title={game ? "게임 종류 수정" : "게임 종류 추가"}
        onClose={requestClose}
        busy={saving}
      >
        <form ref={formRef} noValidate onSubmit={submit}>
          <fieldset disabled={saving} className="grid min-w-0 gap-3">
            <Field label="이름" error={nameProblem}>
              <TextInput
                name="name"
                value={draft.name}
                autoComplete="off"
                onChange={(event) => change("name", event.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 items-start gap-x-2 gap-y-3">
              <Field label="반복 주기">
                <Select
                  name="scheduleType"
                  value={draft.scheduleType}
                  onChange={(event) => change("scheduleType", event.target.value as ScheduleType)}
                >
                  {Object.entries(SCHEDULE_LABEL).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              {draft.scheduleType === "WEEKLY" ? (
                <Field label="요일">
                  <Select
                    name="dayOfWeek"
                    value={draft.dayOfWeek}
                    onChange={(event) => change("dayOfWeek", Number(event.target.value))}
                  >
                    {WEEKDAYS.map((day, index) => (
                      <option key={day} value={index + 1}>
                        {day}요일
                      </option>
                    ))}
                  </Select>
                </Field>
              ) : null}
              <div className={draft.scheduleType === "WEEKLY" ? "col-span-2" : ""}>
                <Field label="시작 시간" error={problems.startTime}>
                  <TextInput
                    type="time"
                    name="startTime"
                    value={draft.startTime}
                    onChange={(event) => change("startTime", event.target.value)}
                  />
                </Field>
              </div>
              <Field label="바인 금액" error={problems.buyInAmount}>
                <MoneyInput
                  name="buyInAmount"
                  value={draft.buyInAmount}
                  onChange={(value) => change("buyInAmount", value)}
                />
              </Field>
              <Field label="리바이 금액" error={problems.rebuyAmount}>
                <MoneyInput
                  name="rebuyAmount"
                  value={draft.rebuyAmount}
                  onChange={(value) => change("rebuyAmount", value)}
                />
              </Field>
              <Field label="리바이 한도(회)" hint="비우면 무제한" error={problems.rebuyLimit}>
                <TextInput
                  name="rebuyLimit"
                  inputMode="numeric"
                  autoComplete="off"
                  value={draft.rebuyLimit}
                  onChange={(event) => change("rebuyLimit", event.target.value)}
                />
              </Field>
              <Field label="최소 인원(명)" hint="비울 수 있어요" error={problems.minPlayers}>
                <TextInput
                  name="minPlayers"
                  inputMode="numeric"
                  autoComplete="off"
                  value={draft.minPlayers}
                  onChange={(event) => change("minPlayers", event.target.value)}
                />
              </Field>
            </div>
            <Field
              label="안내문(카카오톡 봇 예약창에 나가는 글)"
              hint="웹 화면에는 보이지 않아요."
              error={problems.description}
            >
              <TextArea
                name="description"
                rows={4}
                value={draft.description}
                onChange={(event) => change("description", event.target.value)}
              />
            </Field>
            <label className="flex min-h-11 items-center gap-2.5 font-semibold">
              <input
                type="checkbox"
                name="active"
                checked={draft.active}
                onChange={(event) => change("active", event.target.checked)}
                className="size-5 flex-none accent-accent"
              />
              게임 열기 목록에 보이기
            </label>
            <p className="text-sm text-ink-2">금액을 바꿔도 지난 기록은 그대로예요.</p>
            <p role="alert" className="font-semibold text-danger empty:sr-only">
              {error}
            </p>
            <Button type="submit" variant="primary" wide pending={saving}>
              게임 종류 저장
            </Button>
          </fieldset>
        </form>
      </Sheet>
    </>
  );
}
