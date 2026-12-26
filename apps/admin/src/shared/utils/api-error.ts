import { ApiEndpointEnum } from '@/shared/enums';
import { getApiErrorCode, type ApiError } from '@lumen/shared-api';

const UNAUTHORIZED = 401;

const TEXT_KEY_BY_CODE = {
  AUTH_ACCOUNT_LOCKED: 'accountLocked',
  AUTH_EMAIL_SEND_FAILED: 'emailSendFailed',
  AUTH_INVALID_CREDENTIALS: 'wrongSignInCode',
} as const;

const TEXT_KEY_BY_STATUS = {
  400: 'validationFailed',
  401: 'sessionExpired',
  403: 'forbidden',
  404: 'notFound',
  429: 'tooManyRequests',
} as const;

type ValueOf<T> = T[keyof T];

export type ApiErrorTextKey =
  | ValueOf<typeof TEXT_KEY_BY_CODE>
  | ValueOf<typeof TEXT_KEY_BY_STATUS>
  | 'googleSignInRefused'
  | 'networkError'
  | 'unknown';

const byCode: Partial<Record<string, ApiErrorTextKey>> = TEXT_KEY_BY_CODE;
const byStatus: Partial<Record<number, ApiErrorTextKey>> = TEXT_KEY_BY_STATUS;

/** The texts of the API are English and for developers, so they are never shown. */
export function getApiErrorTextKey(error: ApiError | null): ApiErrorTextKey {
  if (!error) return 'networkError';
  if (
    error.status === UNAUTHORIZED &&
    error.endpoint === ApiEndpointEnum.GOOGLE_LOGIN
  ) {
    return 'googleSignInRefused';
  }

  return (
    byCode[getApiErrorCode(error) ?? ''] ??
    byStatus[error.status ?? 0] ??
    'unknown'
  );
}
