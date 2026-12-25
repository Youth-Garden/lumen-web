import { ApiEndpointEnum } from '@/shared/enums';
import { getAccountId, syncSessionFromStorage, useSessionStore } from '@/store';
import {
  ApiErrorChannel,
  AuthenticatedApiService,
  type MapperRegistry,
  type SessionTokens,
} from '@lumen/shared-api';
import { CanceledError } from 'axios';

export const apiErrorChannel = new ApiErrorChannel();

function getTokens(): SessionTokens {
  const previousAccountId = getAccountId(
    useSessionStore.getState().accessToken,
  );
  syncSessionFromStorage();
  const { accessToken, refreshToken } = useSessionStore.getState();
  const accountId = getAccountId(accessToken);
  if (previousAccountId && accountId && previousAccountId !== accountId) {
    throw new CanceledError('The signed-in account changed in another tab');
  }
  return { accessToken, refreshToken };
}

export abstract class CoreService extends AuthenticatedApiService {
  constructor(mappers?: MapperRegistry) {
    super({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
      mappers,
      refreshEndpoint: ApiEndpointEnum.REFRESH_TOKEN,
      logoutEndpoint: ApiEndpointEnum.LOGOUT,
      authEndpoints: [ApiEndpointEnum.LOGIN, ApiEndpointEnum.GOOGLE_LOGIN],
      getTokens,
      onTokensRefreshed: (tokens) => useSessionStore.getState().signIn(tokens),
      onSessionExpired: () => {
        const { accessToken, expire } = useSessionStore.getState();
        if (accessToken) expire();
      },
      onSignedOut: () => useSessionStore.getState().signOut(),
      onError: (error) => apiErrorChannel.report(error),
      onNetworkError: () => apiErrorChannel.report(null),
    });
  }
}
