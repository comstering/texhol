const number = new Intl.NumberFormat("ko-KR");

export function formatNumber(value: number): string {
  return number.format(value);
}

export function formatWon(value: number): string {
  return `${number.format(value)}원`;
}

/** 금액 입력의 최대 자릿수. GraphQL Int(32비트)를 넘지 않게 한다. */
export const MAX_AMOUNT_DIGITS = 9;

/** 입력 문자열에서 숫자만 남긴다. 빈 칸은 null(0원과 구분한다). */
export function parseAmount(input: string): number | null {
  const digits = input.replace(/\D/g, "").slice(0, MAX_AMOUNT_DIGITS);
  return digits === "" ? null : Number(digits);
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
