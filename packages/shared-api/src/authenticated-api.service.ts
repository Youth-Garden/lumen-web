import axios, { CanceledError } from 'axios';
import { BaseApiService, type BaseApiServiceConfig } from './base-api.service';
import { getHttpStatus } from './utils';

const REFRESH_LOCK = 'lumen-session-refresh';
const REFRESH_TIMEOUT_MS = 30_000;
const UNAUTHORIZED = 401;

export interface SessionTokens {
  accessToken: string | null;
  refreshToken: string | null;
}

export interface AuthenticatedApiServiceConfig<
  TSession extends SessionTokens = SessionTokens,
> extends BaseApiServiceConfig {
  refreshEndpoint: string;
  /** Endpoints whose 401 is an answer about credentials, not an expired session. */
  authEndpoints: string[];
  /** Called before every request; throwing cancels the request. */
  getTokens: () => SessionTokens;
  onTokensRefreshed: (session: TSession) => void;
  onSessionExpired: () => void;
}

// Shared by every service of the app, so that they refresh once together.
let pendingRenewal: Promise<string> | null = null;

async function runAcrossTabs(task: () => Promise<string>): Promise<string> {
  // Web Locks only exist in secure contexts.
  return navigator.locks ? navigator.locks.request(REFRESH_LOCK, task) : task();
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
    const { authEndpoints, refreshEndpoint, getTokens, onSessionExpired } =
      this.session;
    if ([...authEndpoints, refreshEndpoint].some((path) => url.includes(path)))
      throw error;

    if (!getTokens().refreshToken) {
      onSessionExpired();
      throw error;
    }

    request._retry = true;
    const rejectedToken = String(request.headers.Authorization ?? '').replace(
      'Bearer ',
      '',
    );
    await this.renewAccessToken(rejectedToken);
    return this.axiosInstance(request);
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
    if (!refreshToken) throw new Error('No session to refresh');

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
        throw new CanceledError('The session ended during the refresh');
      }

      onTokensRefreshed(data.data);
      return data.data.accessToken;
    } catch (error) {
      if (
        getHttpStatus(error) === UNAUTHORIZED &&
        getTokens().refreshToken === refreshToken
      ) {
        onSessionExpired();
      }
      throw error;
    }
  }
}
