import { useQuery } from '@apollo/client/react';
import type { DocumentNode, OperationVariables } from '@apollo/client';
import { useMemo } from 'react';

/**
 * Apollo useQuery wrapper with mock data fallback
 *
 * 서버 연결 실패 시 자동으로 mock data 반환
 * NEXT_PUBLIC_GRAPHQL_MODE=mock 이거나 네트워크 에러 시 mock data 사용
 */

interface MockData<TData> {
  data: TData;
}

interface UseMockableQueryOptions<TData = any, TVariables extends OperationVariables = OperationVariables> {
  mockData?: MockData<TData>;
  skip?: boolean;
  [key: string]: any;
}

const GRAPHQL_MODE = process.env.NEXT_PUBLIC_GRAPHQL_MODE || 'real';

export function useMockableQuery<TData = any, TVariables extends OperationVariables = OperationVariables>(
  query: DocumentNode,
  options?: UseMockableQueryOptions<TData, TVariables>
) {
  const { mockData, ...queryOptions } = options || {};

  // Mock mode: 서버 연결 없이 mock data만 사용
  const useMockOnly = GRAPHQL_MODE === 'mock';

  const result = useQuery<TData, TVariables>(query, {
    ...(queryOptions as any),
    skip: useMockOnly || queryOptions?.skip,
  });

  // Mock mode이거나 네트워크 에러 시 mock data 반환
  const shouldUseMock = useMockOnly || (result.error && mockData);

  const mockedResult = useMemo(() => {
    if (!shouldUseMock || !mockData) {
      return result;
    }

    return {
      ...result,
      data: mockData.data as TData,
      loading: false,
      error: undefined,
      networkStatus: 7, // ready
    };
  }, [shouldUseMock, mockData, result]);

  return mockedResult;
}
