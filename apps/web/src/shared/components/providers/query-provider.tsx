'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PropsWithChildren, useState } from 'react';

import { shouldRetryQuery } from '@lumen/shared-api';

const MINUTE = 60 * 1000;

export function QueryProvider({ children }: PropsWithChildren) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Offline requests must fail and show an error, not wait silently.
            networkMode: 'always',
            refetchOnReconnect: true,
            refetchOnWindowFocus: false,
            retry: shouldRetryQuery,
            staleTime: MINUTE * 5,
            gcTime: MINUTE * 10,
          },
          mutations: {
            retry: 0,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
