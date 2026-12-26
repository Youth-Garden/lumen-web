import { ApiError } from '@lumen/shared-api';

import { getApiErrorTextKey } from '../api-error';

const createError = (status: number, code = `HTTP_ERROR_${status}`) =>
  new ApiError('English text of the API', { code }, true, status);

describe('getApiErrorTextKey', () => {
  it.each([
    ['AUTH_INVALID_CREDENTIALS', 401, 'wrongSignInCode'],
    ['AUTH_EMAIL_SEND_FAILED', 502, 'emailSendFailed'],
    ['AUTH_ACCOUNT_LOCKED', 403, 'accountLocked'],
    ['ANYTHING_ELSE', 403, 'forbidden'],
    ['ANYTHING_ELSE', 429, 'tooManyRequests'],
    ['ANYTHING_ELSE', 500, 'unknown'],
  ])(
    'should pick the text by code first when it is %s',
    (code, status, key) => {
      expect(getApiErrorTextKey(createError(status, code))).toBe(key);
    },
  );

  it('should not mention a code when Google sign-in is refused', () => {
    const data = { code: 'AUTH_INVALID_CREDENTIALS' };

    expect(
      getApiErrorTextKey(
        new ApiError('failed', data, true, 401, '/api/iam/google-login'),
      ),
    ).toBe('googleSignInRefused');
  });

  it('should use the connection text when no answer came back', () => {
    expect(getApiErrorTextKey(null)).toBe('networkError');
  });
});
