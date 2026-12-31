import { AMOUNT_BLANK, AMOUNT_OVER } from "../messages.ts";

export const SCHEDULE_LABEL = {
  DAILY: "매일",
  WEEKLY: "매주",
  MONTHLY: "매월",
  CUSTOM: "비정기",
} as const;
export type ScheduleType = keyof typeof SCHEDULE_LABEL;

/** 서버의 dayOfWeek는 1=월 … 7=일 */
export const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"] as const;

export type GameType = {
  id: string;
  name: string;
  scheduleType: ScheduleType;
  dayOfWeek: number | null;
  startTime: string;
  buyInAmount: number;
  rebuyAmount: number;
  rebuyLimit: number | null;
  minPlayers: number | null;
  description: string | null;
  active: boolean;
};

export type GameInput = Omit<GameType, "id">;

/** 입력 칸의 값. 비울 수 있는 숫자는 적은 글자 그대로 두어 잘못 적은 것을 구분한다. */
export type GameDraft = {
  name: string;
  scheduleType: ScheduleType;
  dayOfWeek: number;
  startTime: string;
  buyInAmount: number | null;
  rebuyAmount: number | null;
  rebuyLimit: string;
  minPlayers: string;
  description: string;
  active: boolean;
};

export function gameDraft(game: GameType | null): GameDraft {
  if (!game) {
    return {
      name: "",
      scheduleType: "DAILY",
      dayOfWeek: 6,
      startTime: "19:00",
      buyInAmount: 30_000,
      rebuyAmount: 30_000,
      rebuyLimit: "",
      minPlayers: "",
      description: "",
      active: true,
    };
  }
  return {
    name: game.name,
    scheduleType: game.scheduleType,
    dayOfWeek: game.dayOfWeek ?? 6,
    startTime: game.startTime,
    buyInAmount: game.buyInAmount,
    rebuyAmount: game.rebuyAmount,
    rebuyLimit: game.rebuyLimit === null ? "" : String(game.rebuyLimit),
    minPlayers: game.minPlayers === null ? "" : String(game.minPlayers),
    description: game.description ?? "",
    active: game.active,
  };
}

const amountProblem = (amount: number | null) =>
  amount === null ? AMOUNT_BLANK : amount > 100_000_000 ? AMOUNT_OVER : "";

/** 비었거나 min~999의 정수 */
const inRange = (text: string, min: number) => {
  const value = text.trim();
  return value === "" || (/^\d+$/.test(value) && Number(value) >= min && Number(value) <= 999);
};

/**
 * 저장하지 않을 칸과 이유. 순서는 화면의 칸 순서다(첫 칸에 초점).
 * 글자 수는 서버처럼 앞뒤 공백을 뺀 UTF-16 길이로 센다.
 */
export function gameProblems(draft: GameDraft): [keyof GameDraft, string][] {
  const name = draft.name.trim();
  const problems: [keyof GameDraft, string][] = [
    ["name", !name ? "이름을 적어 주세요." : name.length > 30 ? "이름은 30자까지 적을 수 있어요." : ""],
    ["startTime", draft.startTime ? "" : "시작 시간을 적어 주세요."],
    ["buyInAmount", amountProblem(draft.buyInAmount)],
    ["rebuyAmount", amountProblem(draft.rebuyAmount)],
    ["rebuyLimit", inRange(draft.rebuyLimit, 0) ? "" : "0~999 사이 숫자를 적거나 비워 두세요."],
    ["minPlayers", inRange(draft.minPlayers, 1) ? "" : "1~999 사이 숫자를 적거나 비워 두세요."],
    ["description", draft.description.trim().length > 1000 ? "안내문은 1,000자까지 적을 수 있어요." : ""],
  ];
  return problems.filter(([, problem]) => problem);
}

const optionalNumber = (text: string) => (text.trim() === "" ? null : Number(text));

/** gameProblems가 빈 입력만 넘긴다. */
export function gameInput(draft: GameDraft): GameInput {
  return {
    name: draft.name.trim(),
    scheduleType: draft.scheduleType,
    dayOfWeek: draft.scheduleType === "WEEKLY" ? draft.dayOfWeek : null,
    startTime: draft.startTime,
    buyInAmount: draft.buyInAmount ?? 0,
    rebuyAmount: draft.rebuyAmount ?? 0,
    rebuyLimit: optionalNumber(draft.rebuyLimit),
    minPlayers: optionalNumber(draft.minPlayers),
    description: draft.description.trim() || null,
    active: draft.active,
  };
}

/** 저장한 내용이 그대로 보이는지 */
export function sameGame(game: GameInput, input: GameInput): boolean {
  return (Object.keys(input) as (keyof GameInput)[]).every((key) => game[key] === input[key]);
}

/**
 * 수정 화면의 저장은 값 전체를 보내므로, 보내기 전에 지금 값(current)을 열 때의 값(opened)과
 * 이 화면에서 이미 보낸 값(sent)에 견준다. sent는 저장됐을 수도 있어 남의 변경으로 보지 않는다.
 * unchanged: 바꾼 것이 없다. saved: 보내려는 내용이 이미 보인다. changed: 옛값으로 덮게 된다.
 */
export function editState(
  current: GameType | undefined,
  opened: GameType,
  sent: GameInput[],
  input: GameInput,
) {
  // 다른 값을 보낸 적이 있으면, 그 저장이 뒤늦게 반영될 수 있어 보내지 않고 끝내지 않는다.
  const settled = sent.every((item) => sameGame(item, input));
  if (sent.length === 0 && sameGame(opened, input)) return "unchanged";
  if (!current) return "changed";
  if (settled && sameGame(current, input)) return "saved";
  return [opened, input, ...sent].some((item) => sameGame(current, item)) ? "save" : "changed";
}

/** "매주 토 21:00" */
export function scheduleLabel({ scheduleType, dayOfWeek, startTime }: GameType): string {
  const day = scheduleType === "WEEKLY" && dayOfWeek ? ` ${WEEKDAYS[dayOfWeek - 1]}` : "";
  return `${SCHEDULE_LABEL[scheduleType]}${day} ${startTime}`;
}

export type StaffAccount = {
  id: string;
  loginId: string;
  name: string;
  role: "OWNER" | "STAFF";
  active: boolean;
};

export type AccountDraft = { name: string; loginId: string; password: string };

export const LOGIN_ID_RULE = "아이디는 영문 소문자, 숫자, . _ - 로 3~50자예요.";

export function accountProblems({ name, loginId, password }: AccountDraft): [keyof AccountDraft, string][] {
  const trimmed = name.trim();
  const problems: [keyof AccountDraft, string][] = [
    ["name", !trimmed ? "이름을 적어 주세요." : trimmed.length > 50 ? "이름은 50자까지 적을 수 있어요." : ""],
    ["loginId", /^[a-z0-9._-]{3,50}$/.test(loginId.trim()) ? "" : LOGIN_ID_RULE],
    [
      "password",
      password.length < 8
        ? "비밀번호를 8자 이상 적어 주세요."
        : new TextEncoder().encode(password).length > 72
          ? "비밀번호가 너무 길어요. 영문·숫자 기준 72자까지예요."
          : "",
    ],
  ];
  return problems.filter(([, problem]) => problem);
}
