import { AxiosError, type AxiosAdapter } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BaseApiService } from '../base-api.service';

const EMAIL = 'learner@example.com';
const OTP = '482913';
const TOKEN = 'secret-token';

class TestService extends BaseApiService {
  constructor(adapter: AxiosAdapter) {
    super({ baseURL: 'http://localhost' });
    this.axiosInstance.defaults.adapter = adapter;
  }

  login() {
    return this._post(
      '/api/iam/login',
      { email: EMAIL, otp: OTP },
      { headers: { Authorization: `Bearer ${TOKEN}` } },
    );
  }

  search() {
    return this._get(`/api/words/:id?email=${EMAIL}`, { otp: OTP });
  }
}

const reject =
  (data: unknown): AxiosAdapter =>
  async (config) => {
    throw new AxiosError('failed', undefined, config, null, {
      status: 401,
      statusText: '',
      headers: {},
      config,
      data,
    });
  };

const failOffline: AxiosAdapter = async (config) => {
  throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config);
};

describe('API error logging', () => {
  const log = vi.spyOn(console, 'error');

  beforeEach(() => {
    log.mockReset().mockImplementation(() => undefined);
  });

  afterEach(() => {
    const output = JSON.stringify(log.mock.calls);
    [EMAIL, OTP, TOKEN].forEach((secret) =>
      expect(output).not.toContain(secret),
    );
  });

  it('should log only method, path, status, code and message when the API rejects', async () => {
    const service = new TestService(
      reject({
        code: 'AUTH_OTP_INVALID',
        message: 'Invalid code',
        data: { email: EMAIL, accessToken: TOKEN },
        errors: [{ field: 'otp', message: `${OTP} is wrong` }],
      }),
    );

    await expect(service.login()).rejects.toThrow('Invalid code');

    expect(log.mock.calls).toEqual([
      ['API Error: POST /api/iam/login 401 AUTH_OTP_INVALID: Invalid code'],
    ]);
  });

  it('should drop query parameters when they are part of the url', async () => {
    const service = new TestService(reject({ code: 'X', message: 'failed' }));

    await expect(service.search()).rejects.toThrow('failed');

    expect(log.mock.calls).toEqual([
      ['API Error: GET /api/words/:id 401 X: failed'],
    ]);
  });

  it('should log only method, path and message when the network fails', async () => {
    await expect(new TestService(failOffline).login()).rejects.toThrow(
      'Network Error',
    );

    expect(log.mock.calls).toEqual([
      ['Network Error: POST /api/iam/login: Network Error'],
    ]);
  });
});
