import type { UserInfo } from '@/services/auth';
import { ApiEndpointEnum } from '@/shared/constants';
import { syncAuthFromStorage, useAuthStore } from '@/store/auth.store';
import {
  AuthenticatedApiService,
  type MapperRegistry,
  type SessionTokens,
} from '@lumen/shared-api';
import { CanceledError } from 'axios';
import { toast } from 'sonner';

interface RefreshedSession extends SessionTokens {
  user: UserInfo;
}

function getTokens(): SessionTokens {
  syncAuthFromStorage();
  const { accessToken, refreshToken, isAccountSwitched } =
    useAuthStore.getState();
  if (isAccountSwitched) {
    throw new CanceledError('The signed-in account changed in another tab');
  }
  return { accessToken, refreshToken };
}

export abstract class CoreService extends AuthenticatedApiService<RefreshedSession> {
  constructor(mappers?: MapperRegistry) {
    super({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
      mappers,
      refreshEndpoint: ApiEndpointEnum.REFRESH_TOKEN,
      logoutEndpoint: ApiEndpointEnum.LOGOUT,
      authEndpoints: [ApiEndpointEnum.LOGIN, ApiEndpointEnum.GOOGLE_LOGIN],
      getTokens,
      onTokensRefreshed: ({ user, accessToken, refreshToken }) =>
        useAuthStore.getState().setAuth(user, accessToken, refreshToken),
      onSessionExpired: () => {
        const { accessToken, isSessionExpired, expireSession, clearAuth } =
          useAuthStore.getState();
        if (accessToken) expireSession();
        else if (!isSessionExpired) clearAuth();
      },
      onSignedOut: () => useAuthStore.getState().clearAuth(),
      onError: (_errors, message) => {
        toast.error(message, { id: message });
      },
      onNetworkError: (message) => {
        toast.error(message, { id: 'network-error' });
      },
    });
  }
}
