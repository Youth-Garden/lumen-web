import axios, {
  AxiosError,
  type AxiosAdapter,
  type InternalAxiosRequestConfig,
} from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  AuthenticatedApiService,
  type SessionTokens,
} from '../authenticated-api.service';
import { getHttpStatus } from '../utils';

const respond = (
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown = {},
) => {
  const response = { config, status, data, statusText: '', headers: {} };
  if (status >= 400) {
    throw new AxiosError('failed', undefined, config, null, response);
  }
  return response;
};

class TestService extends AuthenticatedApiService {
  load(url = '/words') {
    return this._get(url);
  }

  signOut() {
    return this.endSession();
  }
}

describe('AuthenticatedApiService', () => {
  const defaultAdapter = axios.defaults.adapter;
  const onSessionExpired = vi.fn();
  const onError = vi.fn();
  const onNetworkError = vi.fn();
  const onSignedOut = vi.fn(() => {
    tokens = { accessToken: null, refreshToken: null };
  });
  let logout: () => Promise<number>;
  let revokedTokens: string[];
  let tokens: SessionTokens;
  let refreshStatus: number;
  let refreshCalls: number;
  let sentTokens: unknown[];

  const createService = () =>
    new TestService({
      baseURL: 'http://api.test',
      refreshEndpoint: '/refresh',
      logoutEndpoint: '/logout',
      authEndpoints: ['/login'],
      getTokens: () => tokens,
      onTokensRefreshed: (session) => {
        tokens = session;
      },
      onSessionExpired,
      onSignedOut,
      onError,
      onNetworkError,
    });

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    onSessionExpired.mockClear();
    onSignedOut.mockClear();
    onError.mockClear();
    onNetworkError.mockClear();
    logout = async () => 201;
    revokedTokens = [];
    tokens = { accessToken: 'old', refreshToken: 'refresh-1' };
    refreshStatus = 201;
    refreshCalls = 0;
    sentTokens = [];
    axios.defaults.adapter = async (config) => {
      await Promise.resolve();
      if (config.url?.endsWith('/refresh')) {
        refreshCalls += 1;
        return respond(config, refreshStatus, {
          data: { accessToken: 'new', refreshToken: 'refresh-2' },
        });
      }
      if (config.url?.endsWith('/logout')) {
        revokedTokens.push(JSON.parse(config.data).refreshToken);
        return respond(config, await logout());
      }
      sentTokens.push(config.headers.Authorization);
      const isValid = config.headers.Authorization === 'Bearer new';
      return respond(config, isValid ? 200 : 401);
    };
  });

  afterEach(() => {
    axios.defaults.adapter = defaultAdapter;
    vi.restoreAllMocks();
  });

  it('should refresh once and complete every request when several services meet an expired token', async () => {
    const [first, second] = [createService(), createService()];

    await Promise.all([first.load(), first.load(), second.load()]);

    expect(refreshCalls).toBe(1);
    expect(sentTokens.slice(-3)).toEqual(Array(3).fill('Bearer new'));
    expect(tokens.refreshToken).toBe('refresh-2');
  });

  it('should end the session when the refresh token is rejected', async () => {
    refreshStatus = 401;

    await expect(createService().load()).rejects.toThrow();

    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });

  it('should report only the end of the session when several requests meet a rejected refresh', async () => {
    refreshStatus = 401;
    onSessionExpired.mockImplementationOnce(() => {
      tokens = { accessToken: null, refreshToken: null };
    });
    const service = createService();

    const results = await Promise.allSettled([
      service.load(),
      service.load(),
      createService().load(),
    ]);

    expect(
      results.map(
        (result) =>
          result.status === 'rejected' && getHttpStatus(result.reason),
      ),
    ).toEqual([401, 401, 401]);
    expect(refreshCalls).toBe(1);
    expect(onError).not.toHaveBeenCalled();
    expect(onNetworkError).not.toHaveBeenCalled();
  });

  it('should report the connection and keep the session when the refresh gets no answer', async () => {
    const answer = axios.defaults.adapter as AxiosAdapter;
    axios.defaults.adapter = async (config) => {
      if (config.url?.endsWith('/refresh')) {
        throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config);
      }
      return answer(config);
    };

    await expect(createService().load()).rejects.toThrow('Network Error');

    expect(onNetworkError).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it('should keep the session when the refresh fails for another reason', async () => {
    refreshStatus = 503;

    await expect(createService().load()).rejects.toThrow();

    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it('should not refresh when a sign-in request is rejected', async () => {
    await expect(createService().load('/login')).rejects.toThrow();

    expect(refreshCalls).toBe(0);
    expect(onSessionExpired).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('should end the session without a refresh when there is no refresh token', async () => {
    tokens = { accessToken: 'old', refreshToken: null };

    await expect(createService().load()).rejects.toThrow();

    expect(refreshCalls).toBe(0);
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });

  describe('endSession', () => {
    it('should end the session on the server and on the device', async () => {
      await createService().signOut();

      expect(revokedTokens).toEqual(['refresh-1']);
      expect(onSignedOut).toHaveBeenCalledTimes(1);
    });

    it('should end the newest session when a refresh is running', async () => {
      const service = createService();
      const request = service.load();
      await vi.waitFor(() => expect(refreshCalls).toBe(1));

      await service.signOut();
      await request.catch(() => undefined);

      expect(revokedTokens).toEqual(['refresh-2']);
      expect(tokens.refreshToken).toBeNull();
    });

    it('should sign out on the device when the server answers an error', async () => {
      logout = async () => 500;

      await createService().signOut();

      expect(onSignedOut).toHaveBeenCalledTimes(1);
      expect(console.error).not.toHaveBeenCalled();
    });

    it('should sign out on the device after 5 seconds when nothing answers', async () => {
      vi.useFakeTimers();
      logout = () => new Promise(() => undefined);

      const signOut = createService().signOut();
      await vi.advanceTimersByTimeAsync(4_900);
      expect(onSignedOut).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(100);
      await signOut;

      expect(onSignedOut).toHaveBeenCalledTimes(1);
      vi.useRealTimers();
    });
  });
});
