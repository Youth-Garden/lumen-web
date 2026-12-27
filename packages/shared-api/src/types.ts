import { AxiosRequestConfig } from 'axios';

export type MapperScope = 'items' | 'payload';

export interface RequestConfig<T = any> extends AxiosRequestConfig {
  disabledToast?: boolean;
  /** Error codes that the caller shows itself, so `onError` is not called. */
  callerHandledCodes?: string[];
  mapperKey?: string;
  mapper?: ResponseMapper<T>;
  /** Whether the mapper transforms each list item or the whole payload. Defaults to `items`. */
  mapperScope?: MapperScope;
  pathParams?: Record<string, string | number>;
  isFileUpload?: boolean;
}

export interface ErrorItem {
  field?: string;
  message: string;
}

export interface BaseResponse<T> {
  code: string;
  message: string;
  data: T;
  errors?: ErrorItem[];
}

export interface Paging<T> {
  items: T[];
  meta: {
    currentPage: number;
    perPage: number;
    totalItems: number;
    totalPages?: number;
  };
}

export type ResponseMapper<T = any> = (data: any) => T;
export type MapperRegistry = Record<string, ResponseMapper<any>>;

export enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
  PATCH = 'PATCH',
}

export class ApiError extends Error {
  public response: { data: any };
  public isHandled: boolean;
  public status?: number;
  /** Path that was called, without host, parameters or query. */
  public endpoint?: string;

  constructor(
    message: string,
    data: any,
    isHandled: boolean = false,
    status?: number,
    endpoint?: string,
  ) {
    super(message);
    this.name = 'ApiError';
    this.response = { data };
    this.isHandled = isHandled;
    this.status = status;
    this.endpoint = endpoint;
  }
}
