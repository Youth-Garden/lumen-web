import type { ApiError } from './types';

/** `null` means that no answer came back. */
export type ApiErrorListener = (error: ApiError | null) => void;

/** Carries failed requests from the services to the UI, which owns the texts. */
export class ApiErrorChannel {
  private readonly listeners = new Set<ApiErrorListener>();

  report(error: ApiError | null): void {
    this.listeners.forEach((listener) => listener(error));
  }

  subscribe(listener: ApiErrorListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}
