'use client';

import {
  useApiErrorListener,
  useAuthTabSync,
  useAuthUpdater,
  useCommandPaletteListener,
  useSessionExpiredListener,
} from './hooks';

export function Updater() {
  useApiErrorListener();
  useAuthTabSync();
  useAuthUpdater();
  useCommandPaletteListener();
  useSessionExpiredListener();

  return null;
}
