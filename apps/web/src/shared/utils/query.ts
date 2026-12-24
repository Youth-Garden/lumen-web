import { getHttpStatus } from '@lumen/shared-api';

const MAX_QUERY_RETRIES = 2;

export function shouldRetryQuery(
  failureCount: number,
  error: unknown,
): boolean {
  const status = getHttpStatus(error);
  if (status !== undefined && status >= 400 && status < 500) return false;
  return failureCount < MAX_QUERY_RETRIES;
}
