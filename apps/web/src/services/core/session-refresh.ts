import { ApiEndpointEnum } from '@/shared/constants';
import { syncAuthFromStorage, useAuthStore } from '@/store/auth.store';
import { getHttpStatus } from '@lumen/shared-api';
import axios, { CanceledError } from 'axios';

const REFRESH_LOCK = 'lumen-session-refresh';
const REFRESH_TIMEOUT_MS = 30_000;
const UNAUTHORIZED = 401;

let pendingRenewal: Promise<string> | null = null;

export function syncSession(): void {
  syncAuthFromStorage();
  if (useAuthStore.getState().isAccountSwitched) {
    throw new CanceledError('The signed-in account changed in another tab');
  }
}

async function refreshSession(rejectedToken: string | null): Promise<string> {
  syncSession();
  const { accessToken, refreshToken, setAuth, expireSession } =
    useAuthStore.getState();

  if (accessToken && accessToken !== rejectedToken) return accessToken;
  if (!refreshToken) throw new Error('No session to refresh');

  try {
    const { data } = await axios.post(
      (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000') +
        ApiEndpointEnum.REFRESH_TOKEN,
      { refreshToken },
      {
        headers: { 'x-refresh-token': refreshToken },
        timeout: REFRESH_TIMEOUT_MS,
      },
    );
    // Signing out while the request was in flight must win over its answer.
    syncSession();
    if (useAuthStore.getState().refreshToken !== refreshToken) {
      throw new CanceledError('The session ended during the refresh');
    }

    const tokens = data.data;
    setAuth(tokens.user, tokens.accessToken, tokens.refreshToken);
    return tokens.accessToken;
  } catch (error) {
    if (
      getHttpStatus(error) === UNAUTHORIZED &&
      useAuthStore.getState().refreshToken === refreshToken
    ) {
      expireSession();
    }
    throw error;
  }
}

async function runAcrossTabs(task: () => Promise<string>): Promise<string> {
  // Web Locks only exist in secure contexts.
  return navigator.locks ? navigator.locks.request(REFRESH_LOCK, task) : task();
}

export function renewAccessToken(
  rejectedToken: string | null,
): Promise<string> {
  pendingRenewal ??= runAcrossTabs(() => refreshSession(rejectedToken)).finally(
    () => {
      pendingRenewal = null;
    },
  );
  return pendingRenewal;
}
