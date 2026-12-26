import { useAuthStore } from '@/store/auth.store';

/** The zone the API counts days in; undefined means the zone of the browser. */
export function useAccountTimeZone(): string | undefined {
  return useAuthStore((state) => state.user?.timeZone);
}
