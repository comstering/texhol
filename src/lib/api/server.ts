import { connection } from "next/server";

/** 서버 컴포넌트에서 로그인 없이 부르는 조회. 항상 새 값을 읽는다(AC-110). */
export async function publicQuery<Data>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<Data> {
  // 빌드 때는 부르지 않는다.
  await connection();

  const url = process.env.GRAPHQL_URL;
  if (!url) throw new Error("GRAPHQL_URL 환경 변수가 없습니다.");

  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`GraphQL HTTP ${response.status}`);

  const body = (await response.json()) as {
    data?: Data;
    errors?: { extensions?: { code?: string } }[];
  };
  if (body.errors?.length || !body.data) {
    throw new Error(`GraphQL ${body.errors?.[0]?.extensions?.code ?? "NO_DATA"}`);
  }
  return body.data;
}
