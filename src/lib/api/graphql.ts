/** 서버와 브라우저가 같이 쓰는 GraphQL 호출. 오류는 ApiError의 code로 구분한다. */

/** 서버의 ErrorCode 말고 NETWORK(연결·시간 초과·HTTP 오류)가 있다. */
export class ApiError extends Error {
  readonly code: string;

  constructor(code: string) {
    super(`GraphQL ${code}`);
    this.code = code;
  }
}

export async function postGraphQL<Data>(
  url: string,
  query: string,
  variables?: Record<string, unknown>,
  headers?: Record<string, string>,
): Promise<Data> {
  let body: { data?: Data; errors?: { extensions?: { code?: string } }[] };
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
