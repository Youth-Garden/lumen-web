import { authKeys, authService } from '@/services/auth';
import type { Permission } from '@/shared/enums';
import { useSessionStore } from '@/store';
import { useQuery } from '@tanstack/react-query';

export function useAccess() {
  const isSignedIn = useSessionStore((state) => state.accessToken !== null);

  return useQuery({
    queryKey: authKeys.access(),
    queryFn: () => authService.getMyAccess(),
    select: (response) => response.data,
    // The shell is still on screen for a moment after the session ends.
    enabled: isSignedIn,
    refetchOnWindowFocus: 'always',
  });
}

/** Tells whether the signed-in person may do something. */
export function useCan() {
  const { data: access } = useAccess();
  return (permission: Permission) =>
    access?.permissions.includes(permission) ?? false;
}
