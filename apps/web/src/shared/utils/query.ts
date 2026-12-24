import { getHttpStatus } from '@lumen/shared-api';

const MAX_QUERY_RETRIES = 2;

/** 404, or 400 for a malformed id in the URL: the page does not exist. */
export function isMissingPageError(error: unknown): boolean {
  const status = getHttpStatus(error);
  return status === 400 || status === 404;
}

export function shouldRetryQuery(
  failureCount: number,
  error: unknown,
): boolean {
  const status = getHttpStatus(error);
  if (status !== undefined && status >= 400 && status < 500) return false;
  return failureCount < MAX_QUERY_RETRIES;
}
