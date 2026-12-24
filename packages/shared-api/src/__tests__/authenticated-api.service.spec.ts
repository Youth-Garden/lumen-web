import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  AuthenticatedApiService,
  type SessionTokens,
} from '../authenticated-api.service';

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
}

describe('AuthenticatedApiService', () => {
  const defaultAdapter = axios.defaults.adapter;
  const onSessionExpired = vi.fn();
  let tokens: SessionTokens;
  let refreshStatus: number;
  let refreshCalls: number;
  let sentTokens: unknown[];

  const createService = () =>
    new TestService({
      baseURL: 'http://api.test',
      refreshEndpoint: '/refresh',
      authEndpoints: ['/login'],
      getTokens: () => tokens,
      onTokensRefreshed: (session) => {
        tokens = session;
      },
      onSessionExpired,
    });

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    onSessionExpired.mockClear();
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

  it('should keep the session when the refresh fails for another reason', async () => {
    refreshStatus = 503;

    await expect(createService().load()).rejects.toThrow();

    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it('should not refresh when a sign-in request is rejected', async () => {
    await expect(createService().load('/login')).rejects.toThrow();

    expect(refreshCalls).toBe(0);
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it('should end the session without a refresh when there is no refresh token', async () => {
    tokens = { accessToken: 'old', refreshToken: null };

    await expect(createService().load()).rejects.toThrow();

    expect(refreshCalls).toBe(0);
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });
});
