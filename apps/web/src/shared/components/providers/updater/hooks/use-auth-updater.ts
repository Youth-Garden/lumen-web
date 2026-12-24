'use client';

import { useIsMounted } from '@lumen/hooks';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

import { authService, TimeZoneMode, type UserInfo } from '@/services/auth';
import { RouteEnum } from '@/shared/constants';
import { getDeviceTimeZone, isSameTimeZone } from '@/shared/utils';
import { useAuthStore } from '@/store/auth.store';

async function sendDeviceTimeZone(user: UserInfo, queryClient: QueryClient) {
  const timeZone = getDeviceTimeZone();
  if (
    user.timeZoneMode !== TimeZoneMode.AUTO ||
    isSameTimeZone(user.timeZone, timeZone)
  ) {
    return;
  }

  try {
    await authService.updateTimeZone(
      { timeZone, mode: TimeZoneMode.AUTO },
      { disabledToast: true },
    );
    useAuthStore.getState().updateUser({ timeZone });
    // Loaded streaks, goals and charts use the days of the previous zone.
    queryClient.invalidateQueries();
  } catch {
    // It is sent again the next time the app opens.
  }
}

export function useAuthUpdater() {
  const { isAuthenticated, setLoading } = useAuthStore();
  const isMounted = useIsMounted();
  const queryClient = useQueryClient();
  const isOnLoginPage = usePathname().includes(RouteEnum.LOGIN);

  useEffect(() => {
    const loadProfile = async () => {
      if (
        !isAuthenticated ||
        !useAuthStore.getState().accessToken ||
        isOnLoginPage
      ) {
        setLoading(false);
        return;
      }

      try {
        const res = await authService.getMe();
        if (isMounted() && res.data) {
          useAuthStore.setState({ user: res.data, isAuthenticated: true });
          sendDeviceTimeZone(res.data, queryClient);
        }
      } catch {
        // CoreService ends the session when the server rejects it.
      } finally {
        if (isMounted()) {
          setLoading(false);
        }
      }
    };

    loadProfile();
  }, [isAuthenticated, isOnLoginPage]);
}
