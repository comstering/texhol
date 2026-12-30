import { DocumentNode, print } from 'graphql';

/**
 * Server Component용 GraphQL 클라이언트
 * Next.js의 fetch 캐싱을 활용하여 동일 요청 자동 deduplication
 */

interface GraphQLResponse<T = any> {
  data?: T;
  errors?: Array<{
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: string[];
  }>;
}

interface QueryOptions {
  cache?: RequestCache;
  revalidate?: number | false;
  tags?: string[];
}

const GRAPHQL_ENDPOINT =
  process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:8080/graphql';

/**
 * Server Component에서 GraphQL Query 실행
 *
 * @example
 * const data = await serverQuery(GET_STORES);
 * const data = await serverQuery(GET_STORE, { id: '1' });
 */
export async function serverQuery<TData = any, TVariables = Record<string, any>>(
  query: DocumentNode,
  variables?: TVariables,
  options?: QueryOptions
): Promise<TData> {
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: print(query),
      variables,
    }),
    cache: options?.cache,
    next: {
      revalidate: options?.revalidate,
      tags: options?.tags,
    },
  });

  if (!response.ok) {
    throw new Error(`GraphQL request failed: ${response.status} ${response.statusText}`);
  }

  const result: GraphQLResponse<TData> = await response.json();

  if (result.errors) {
    throw new Error(`GraphQL errors: ${result.errors.map((e) => e.message).join(', ')}`);
  }

  if (!result.data) {
    throw new Error('GraphQL response has no data');
  }

  return result.data;
}

/**
 * Server Component에서 GraphQL Mutation 실행
 * cache: 'no-store' 기본값으로 캐싱 비활성화
 *
 * @example
 * const result = await serverMutation(CREATE_STORE, { input: { name: 'New Store' } });
 */
export async function serverMutation<TData = any, TVariables = Record<string, any>>(
  mutation: DocumentNode,
  variables?: TVariables
): Promise<TData> {
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: print(mutation),
      variables,
    }),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`GraphQL mutation failed: ${response.status} ${response.statusText}`);
  }

  const result: GraphQLResponse<TData> = await response.json();

  if (result.errors) {
    throw new Error(`GraphQL errors: ${result.errors.map((e) => e.message).join(', ')}`);
  }

  if (!result.data) {
    throw new Error('GraphQL mutation response has no data');
  }

  return result.data;
}
