import axios, { CanceledError } from 'axios';
import { BaseApiService, type BaseApiServiceConfig } from './base-api.service';
import { ApiError } from './types';
import { getHttpStatus } from './utils';

const REFRESH_LOCK = 'lumen-session-refresh';
const REFRESH_TIMEOUT_MS = 30_000;
const SIGN_OUT_TIMEOUT_MS = 5_000;
const UNAUTHORIZED = 401;

export interface SessionTokens {
  accessToken: string | null;
  refreshToken: string | null;
}

export interface AuthenticatedApiServiceConfig<
  TSession extends SessionTokens = SessionTokens,
> extends BaseApiServiceConfig {
  refreshEndpoint: string;
  logoutEndpoint: string;
  /** Endpoints whose 401 is an answer about credentials, not an expired session. */
  authEndpoints: string[];
  /** Called before every request; throwing cancels the request. */
  getTokens: () => SessionTokens;
  onTokensRefreshed: (session: TSession) => void;
  onSessionExpired: () => void;
  /** Removes the session from this device. */
  onSignedOut: () => void;
}

/** The end of the session is reported on its own, so this failure is not. */
function toSessionEndedError(error: any): ApiError {
  return new ApiError(
    'The session has ended',
    error.response?.data,
    true,
    UNAUTHORIZED,
  );
}

// Shared by every service of the app, so that they refresh once together.
let pendingRenewal: Promise<string> | null = null;

async function runAcrossTabs<T>(
  task: () => Promise<T>,
  options: LockOptions = {},
): Promise<T> {
  // Web Locks only exist in secure contexts.
  return navigator.locks
    ? navigator.locks.request(REFRESH_LOCK, options, task)
    : task();
}

export abstract class AuthenticatedApiService<
  TSession extends SessionTokens = SessionTokens,
> extends BaseApiService {
  private readonly session: AuthenticatedApiServiceConfig<TSession>;

  constructor(config: AuthenticatedApiServiceConfig<TSession>) {
    super(config);
    this.session = config;

    this.axiosInstance.interceptors.request.use((request) => {
      const { accessToken } = config.getTokens();
      if (accessToken) {
        request.headers.Authorization = `Bearer ${accessToken}`;
      }
      return request;
    });

    this.axiosInstance.interceptors.response.use(undefined, (error) =>
      this.retryWithNewToken(error),
    );
  }

  private async retryWithNewToken(error: any) {
    const request = error.config;
    const isUnauthorized =
      error.response?.status === UNAUTHORIZED ||
      error.response?.data?.statusCode === UNAUTHORIZED;

    if (!request || !isUnauthorized || request._retry) throw error;

    const url: string = request.url || '';
    const { authEndpoints, getTokens, onSessionExpired } = this.session;
    if (authEndpoints.some((path) => url.includes(path))) throw error;

    if (!getTokens().refreshToken) {
      onSessionExpired();
      throw request.headers.Authorization ? toSessionEndedError(error) : error;
    }

    request._retry = true;
    const rejectedToken = String(request.headers.Authorization ?? '').replace(
      'Bearer ',
      '',
    );
    await this.renewAccessToken(rejectedToken);
    return this.axiosInstance(request);
  }

  /**
   * Ends the session on the server and always on this device. It takes the lock
   * of the refresh, so a running refresh cannot leave a newer session behind.
   */
  protected async endSession(): Promise<void> {
    const { getTokens, onSignedOut } = this.session;
    const controller = new AbortController();
    const { signal } = controller;
    let isSignedOut = false;
    const signOut = () => {
      if (!isSignedOut) onSignedOut();
      isSignedOut = true;
    };

    const revocation = runAcrossTabs(
      async () => {
        if (!navigator.locks) await pendingRenewal?.catch(() => undefined);
        if (signal.aborted) return;
        try {
          const { refreshToken } = getTokens();
          if (refreshToken) await this.revoke(refreshToken, signal);
        } finally {
          signOut();
        }
      },
      { signal },
    ).catch(() => undefined);
    const timeout = new Promise<void>((resolve) =>
      signal.addEventListener('abort', () => resolve()),
    );
    const timer = setTimeout(() => controller.abort(), SIGN_OUT_TIMEOUT_MS);

    await Promise.race([revocation, timeout]);
    clearTimeout(timer);
    signOut();
  }

  private async revoke(
    refreshToken: string,
    signal?: AbortSignal,
  ): Promise<void> {
    const { baseURL, logoutEndpoint } = this.session;
    await axios.post(
      baseURL + logoutEndpoint,
      { refreshToken },
      { headers: { 'x-refresh-token': refreshToken }, signal },
    );
  }

  private renewAccessToken(rejectedToken: string): Promise<string> {
    pendingRenewal ??= runAcrossTabs(() =>
      this.refreshSession(rejectedToken),
    ).finally(() => {
      pendingRenewal = null;
    });
    return pendingRenewal;
  }

  private async refreshSession(rejectedToken: string): Promise<string> {
    const {
      baseURL,
      refreshEndpoint,
      getTokens,
      onTokensRefreshed,
      onSessionExpired,
    } = this.session;
    const { accessToken, refreshToken } = getTokens();

    if (accessToken && accessToken !== rejectedToken) return accessToken;
    if (!refreshToken) throw new CanceledError('No session to refresh');

    try {
      const { data } = await axios.post<{ data: TSession }>(
        baseURL + refreshEndpoint,
        { refreshToken },
        {
          headers: { 'x-refresh-token': refreshToken },
          timeout: REFRESH_TIMEOUT_MS,
        },
      );
      // Signing out while the request was in flight must win over its answer.
      if (getTokens().refreshToken !== refreshToken) {
        this.revoke(data.data.refreshToken).catch(() => undefined);
        throw new CanceledError('The session ended during the refresh');
      }

      onTokensRefreshed(data.data);
      return data.data.accessToken;
    } catch (error) {
      if (getHttpStatus(error) !== UNAUTHORIZED) throw error;
      if (getTokens().refreshToken === refreshToken) onSessionExpired();
      throw toSessionEndedError(error);
    }
  }
}
