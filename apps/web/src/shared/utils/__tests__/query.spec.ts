import { ApiError } from '@lumen/shared-api';
import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';

import { isMissingPageError, shouldRetryQuery } from '../query';

const createAxiosError = (status: number) => {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError('failed', undefined, config, null, {
    status,
    statusText: '',
    headers: {},
    config,
    data: null,
  });
};

describe('shouldRetryQuery', () => {
  it.each([400, 401, 403, 404, 422, 429, 499])(
    'should not retry when the API returns %i',
    (status) => {
      expect(
        shouldRetryQuery(0, new ApiError('failed', null, true, status)),
      ).toBe(false);
      expect(shouldRetryQuery(0, createAxiosError(status))).toBe(false);
    },
  );

  it.each([
    ['a handled 500', new ApiError('failed', null, true, 500)],
    ['a silent 503', createAxiosError(503)],
    ['a network failure', new AxiosError('Network Error')],
  ])('should retry at most twice on %s', (_name, error) => {
    expect(shouldRetryQuery(0, error)).toBe(true);
    expect(shouldRetryQuery(1, error)).toBe(true);
    expect(shouldRetryQuery(2, error)).toBe(false);
  });
});

describe('isMissingPageError', () => {
  it.each([
    [400, true],
    [404, true],
    [403, false],
    [500, false],
    [undefined, false],
  ])('should treat status %s as missing: %s', (status, expected) => {
    const error = new ApiError('failed', null, true, status);
    expect(isMissingPageError(error)).toBe(expected);
  });
});
