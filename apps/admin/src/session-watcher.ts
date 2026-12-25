import { RouteEnum } from '@/shared/enums';
import { getSafeReturnPath } from '@/shared/utils';
import {
  getAccountId,
  SESSION_STORAGE_KEY,
  syncSessionFromStorage,
  useSessionStore,
} from '@/store';
import type { QueryClient } from '@tanstack/react-query';
import type { AnyRouter } from '@tanstack/react-router';

/** Follows every sign-in and sign-out, also those made in other tabs. */
export function watchSession(
  router: AnyRouter,
  queryClient: QueryClient,
): () => void {
  const handleStorage = ({ key }: StorageEvent) => {
    if (key === SESSION_STORAGE_KEY) syncSessionFromStorage();
  };
  window.addEventListener('storage', handleStorage);

  const unsubscribe = useSessionStore.subscribe((session, previous) => {
    if (
      getAccountId(session.accessToken) !== getAccountId(previous.accessToken)
    ) {
      queryClient.clear();
    }

    const { href, pathname, search } = router.state.location;
    if (previous.accessToken && !session.accessToken) {
      router.navigate({
        to: RouteEnum.LOGIN,
        search: session.hasExpired ? { redirect: href } : {},
      });
    } else if (session.accessToken && pathname === RouteEnum.LOGIN) {
      router.history.push(getSafeReturnPath(search.redirect));
    }
  });

  return () => {
    window.removeEventListener('storage', handleStorage);
    unsubscribe();
  };
}
