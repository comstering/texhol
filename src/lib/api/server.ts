import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { loginHref, SESSION_COOKIE } from "@/lib/auth";
import { ApiError, postGraphQL } from "./graphql";

export function graphqlUrl(): string {
  const url = process.env.GRAPHQL_URL;
  if (!url) throw new Error("GRAPHQL_URL 환경 변수가 없습니다.");
  return url;
}

/** 서버 컴포넌트에서 로그인 없이 부르는 조회. 항상 새 값을 읽는다(AC-110). */
export async function publicQuery<Data>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<Data> {
  // 빌드 때는 부르지 않는다.
  await connection();
  return postGraphQL<Data>(graphqlUrl(), query, variables);
}

/**
 * 스태프 화면의 조회. 세션이 없거나 만료됐으면 로그인으로 보내고,
 * 로그인 뒤 path로 돌아온다(AC-111).
 */
export async function staffQuery<Data>(
  path: string,
  query: string,
  variables?: Record<string, unknown>,
): Promise<Data> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) redirect(loginHref(path));
  try {
    return await postGraphQL<Data>(graphqlUrl(), query, variables, {
      cookie: `${SESSION_COOKIE}=${token}`,
    });
  } catch (error) {
    if (error instanceof ApiError && error.code === "UNAUTHENTICATED") redirect(loginHref(path));
    throw error;
  }
}
