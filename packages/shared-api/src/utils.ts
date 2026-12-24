import { isAxiosError } from 'axios';
import { ApiError, BaseResponse, HttpMethod } from './types';

export function getHttpStatus(error: unknown): number | undefined {
  if (error instanceof ApiError) return error.status;
  if (isAxiosError(error)) return error.response?.status;
  return undefined;
}

export function getApiErrorCode(error: unknown): string | undefined {
  return error instanceof ApiError ? error.response.data?.code : undefined;
}

export function getInvalidFields(error: unknown): string[] {
  if (!(error instanceof ApiError)) return [];
  const { errors }: Partial<BaseResponse<unknown>> = error.response.data ?? {};
  return (errors ?? []).flatMap((item) => (item.field ? [item.field] : []));
}

export function registryKey(method: HttpMethod, endpoint: string): string {
  return `${method}:${endpoint}`;
}

export function formatUrl(
  url: string,
  pathParams?: Record<string, string | number>,
  queryParams?: Record<string, string | number | boolean | undefined | null>,
): string {
  let formattedUrl = url;

  if (pathParams) {
    for (const [key, value] of Object.entries(pathParams)) {
      formattedUrl = formattedUrl.replace(`:${key}`, String(value));
    }
  }

  if (queryParams) {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    }
    const queryString = searchParams.toString();
    if (queryString) {
      formattedUrl += (formattedUrl.includes('?') ? '&' : '?') + queryString;
    }
  }

  return formattedUrl;
}
