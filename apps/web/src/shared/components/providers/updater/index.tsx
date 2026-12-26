'use client';

import {
  useApiErrorListener,
  useAuthTabSync,
  useAuthUpdater,
  useCommandPaletteListener,
  usePendingReviewsSync,
  useSessionExpiredListener,
} from './hooks';

export function Updater() {
  useApiErrorListener();
  useAuthTabSync();
  useAuthUpdater();
  useCommandPaletteListener();
  usePendingReviewsSync();
  useSessionExpiredListener();

  return null;
}
