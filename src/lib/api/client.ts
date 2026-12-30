import { postGraphQL } from "./graphql";

/** 브라우저에서 부른다. 같은 출처 프록시를 거쳐 세션 쿠키가 오간다. */
export function clientRequest<Data>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<Data> {
  return postGraphQL<Data>("/api/graphql", query, variables);
}
