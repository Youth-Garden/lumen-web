import { AxiosError, type AxiosAdapter } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import { BaseApiService } from '../base-api.service';
import { ApiError } from '../types';
import { getHttpStatus } from '../utils';

class TestService extends BaseApiService {
  constructor(adapter: AxiosAdapter) {
    super({ baseURL: 'http://localhost' });
    this.axiosInstance.defaults.adapter = adapter;
  }

  fetch(disabledToast: boolean) {
    return this._get('/words', undefined, { disabledToast });
  }
}

const respondWith =
  (status: number): AxiosAdapter =>
  async (config) => {
    throw new AxiosError('failed', undefined, config, null, {
      status,
      statusText: '',
      headers: {},
      config,
      data: { code: 'X', message: 'failed' },
    });
  };

const failOffline: AxiosAdapter = async (config) => {
  throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config);
};

describe('getHttpStatus', () => {
  it.each([true, false])(
    'should read the response status when disabledToast is %s',
    async (disabledToast) => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      const error = await new TestService(respondWith(404))
        .fetch(disabledToast)
        .catch((reason: unknown) => reason);

      expect(getHttpStatus(error)).toBe(404);
    },
  );

  it('should return undefined when the request never got a response', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const error = await new TestService(failOffline)
      .fetch(false)
      .catch((reason: unknown) => reason);

    expect(getHttpStatus(error)).toBeUndefined();
  });

  it('should return undefined when the error is not an API error', () => {
    expect(getHttpStatus(new Error('boom'))).toBeUndefined();
    expect(getHttpStatus(new ApiError('failed', null))).toBeUndefined();
  });
});
