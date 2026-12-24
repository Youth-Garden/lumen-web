import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { authService } from '@/services/auth';
import { RouteEnum } from '@/shared/constants';

export const useLogout = () => {
  const queryClient = useQueryClient();

  const logout = useCallback(async () => {
    queryClient.cancelQueries();
    await authService.logout();
    queryClient.clear();
    window.location.href = RouteEnum.LOGIN;
  }, [queryClient]);

  return { logout };
};
