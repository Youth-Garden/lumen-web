import { dayKeyToDate, toDayKey } from '@/shared/utils';
import { useAuthStore } from '@/store/auth.store';
import { useMemo, useSyncExternalStore } from 'react';

import { useAccountTimeZone } from './use-account-time-zone';

const subscribe = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
};

/**
 * The current day in the time zone of the account, which the API also counts in.
 * Null while rendering on the server and before the account is known.
 */
export function useToday(): Date | null {
  const isKnown = useAuthStore((state) => state.user !== null);
  const timeZone = useAccountTimeZone();
  const todayKey = useSyncExternalStore(
    subscribe,
    () => (isKnown ? toDayKey(new Date(), timeZone) : null),
    () => null,
  );
  return useMemo(() => (todayKey ? dayKeyToDate(todayKey) : null), [todayKey]);
}
