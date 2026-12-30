const number = new Intl.NumberFormat("ko-KR");

export function formatNumber(value: number): string {
  return number.format(value);
}

export function formatWon(value: number): string {
  return `${number.format(value)}원`;
}

const businessDate = new Intl.DateTimeFormat("ko-KR", {
  month: "long",
  day: "numeric",
  weekday: "short",
  timeZone: "UTC",
});

/** 영업일 "YYYY-MM-DD" → "12월 31일 (목)". 시간대에 흔들리지 않게 UTC로 읽고 쓴다. */
export function formatBusinessDate(date: string): string {
  return businessDate.format(new Date(`${date}T00:00:00Z`));
}

const monthDay = new Intl.DateTimeFormat("ko-KR", {
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

/** 문장 안에 쓰는 영업일 "YYYY-MM-DD" → "12월 31일" */
export function formatMonthDay(date: string): string {
  return monthDay.format(new Date(`${date}T00:00:00Z`));
}

/** 금액 입력의 최대 자릿수. GraphQL Int(32비트)를 넘지 않게 한다. */
export const MAX_AMOUNT_DIGITS = 9;

/**
 * 입력 문자열에서 숫자만 남긴다. 빈 칸은 null(0원과 구분한다).
 * 자릿수를 넘으면 잘라서 다른 금액을 만들지 않고 undefined를 돌려준다.
 */
export function parseAmount(input: string): number | null | undefined {
  const digits = input.replace(/\D/g, "");
  if (digits === "") return null;
  const value = Number(digits);
  return value < 10 ** MAX_AMOUNT_DIGITS ? value : undefined;
}

/**
 * 천 단위 구분을 다시 넣은 뒤에도 커서가 같은 숫자 뒤에 있게 할 위치.
 * digitsBefore는 커서 앞에 있던 숫자 개수다.
 */
export function caretAfterDigits(formatted: string, digitsBefore: number): number {
  if (digitsBefore <= 0) return 0;
  let seen = 0;
  for (let index = 0; index < formatted.length; index += 1) {
    if (/\d/.test(formatted[index])) seen += 1;
    if (seen === digitsBefore) return index + 1;
  }
  return formatted.length;
}

const TIME = new Intl.DateTimeFormat("ko-KR", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Seoul",
});

/** 서버의 시각 문자열을 서울 시각 "HH:mm"으로. 읽지 못하면 빈 값. */
export function formatTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : TIME.format(date);
}

/**
 * 주소(?date=)나 날짜 칸의 값이 조회할 수 있는 날짜면 그대로, 아니면 null.
 * 날짜 칸에 연도를 치는 중간값(0002년 등)과 없는 날짜를 거른다.
 */
export function parseDateParam(value: string | null | undefined): string | null {
  if (!value || !/^20\d\d-\d\d-\d\d$/.test(value)) return null;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value) ? value : null;
}
