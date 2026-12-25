import { authKeys } from '@/services/auth';
import { getHttpStatus, shouldRetryQuery } from '@lumen/shared-api';
import {
  hashKey,
  MutationCache,
  QueryCache,
  QueryClient,
} from '@tanstack/react-query';

const FORBIDDEN = 403;
const MINUTE = 60 * 1000;

export function createQueryClient(): QueryClient {
  // A refusal means that the permissions in memory are out of date.
  const refreshAccess = (error: unknown) => {
    if (getHttpStatus(error) !== FORBIDDEN) return;
    queryClient.invalidateQueries({ queryKey: authKeys.access() });
  };

  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (query.queryHash !== hashKey(authKeys.access())) {
          refreshAccess(error);
        }
      },
    }),
    mutationCache: new MutationCache({ onError: refreshAccess }),
    defaultOptions: {
      queries: {
        // Offline requests must fail and show an error, not wait silently.
        networkMode: 'always',
        refetchOnWindowFocus: false,
        retry: shouldRetryQuery,
        staleTime: MINUTE,
      },
      mutations: { networkMode: 'always', retry: 0 },
    },
  });
  return queryClient;
}
