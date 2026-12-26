import { authService } from '@/services/auth';
import { useMutation } from '@tanstack/react-query';

/** The session watcher clears the data and opens the sign-in page. */
export function useLogout() {
  const { mutate, isPending } = useMutation({
    mutationFn: () => authService.logout(),
  });
  return { logout: mutate, isPending };
}
