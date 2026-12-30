export const SESSION_COOKIE = "texhol_session";

const HOME = "/staff";

/** 로그인 뒤 갈 곳. 로그인이 필요한 화면(/staff)만 받고 나머지는 버린다. */
export function safeNext(value: string | string[] | undefined): string {
  if (typeof value !== "string" || !/^\/staff(?:[/?]|$)/.test(value)) return HOME;
  // "/staff/../x" 처럼 벗어나는 경로를 막는다.
  const url = new URL(value, "http://local");
  return /^\/staff(?:\/|$)/.test(url.pathname) ? `${url.pathname}${url.search}` : HOME;
}

export function loginHref(path: string): string {
  return path === HOME ? "/login" : `/login?next=${encodeURIComponent(path)}`;
}
