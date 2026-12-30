/** 서버와 브라우저가 같이 쓰는 GraphQL 호출. 오류는 ApiError의 code로 구분한다. */

/** 서버의 ErrorCode 말고 NETWORK(시간 초과·응답 유실·HTTP 오류)와 OFFLINE(보내기 전 끊김)이 있다. */
export class ApiError extends Error {
  readonly code: string;

  constructor(code: string) {
    super(`GraphQL ${code}`);
    this.code = code;
  }
}

/** 저장됐을 수도 있는 실패. 그 밖에는 저장되지 않은 것이 확실하다(DESIGN-SPEC "저장 규칙" 6). */
export function isUnknownResult(error: unknown): boolean {
  const code = error instanceof ApiError ? error.code : "NETWORK";
  return code === "NETWORK" || code === "NO_DATA" || code === "INTERNAL_ERROR";
}

export async function postGraphQL<Data>(
  url: string,
  query: string,
  variables?: Record<string, unknown>,
  headers?: Record<string, string>,
): Promise<Data> {
  let body: { data?: Data; errors?: { extensions?: { code?: string } }[] };
  if (typeof navigator !== "undefined" && navigator.onLine === false) throw new ApiError("OFFLINE");
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new ApiError("NETWORK");
    body = await response.json();
  } catch {
    throw new ApiError("NETWORK");
  }
  if (body.errors?.length || !body.data) {
    throw new ApiError(body.errors?.[0]?.extensions?.code ?? "NO_DATA");
  }
  return body.data;
}
