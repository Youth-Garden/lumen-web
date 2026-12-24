'use client';

import {
  useAuthTabSync,
  useAuthUpdater,
  useCommandPaletteListener,
  useSessionExpiredListener,
} from './hooks';

export function Updater() {
  useAuthTabSync();
  useAuthUpdater();
  useCommandPaletteListener();
  useSessionExpiredListener();

  return null;
}
