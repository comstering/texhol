'use client';

import { ApolloProvider } from '@apollo/client/react';
import { apolloClient } from '@/lib/apollo/client';

/**
 * Apollo Provider
 *
 * Mock mode는 각 컴포넌트에서 useMockableQuery hook으로 처리
 * 서버 연결 실패 시 자동으로 mock data fallback
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return <ApolloProvider client={apolloClient}>{children}</ApolloProvider>;
}
