'use client';

import { useEffect, useRef } from 'react';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect';

/**
 * Runs `callback` once after `delay`. A new callback alone does not restart the
 * timer; a new `delay` or `restartKey` does.
 */
export function useTimeout(
  callback: () => void,
  delay: number | null,
  restartKey?: unknown,
): void {
  const savedCallback = useRef(callback);

  useIsomorphicLayoutEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null || delay < 0) return;

    const id = setTimeout(() => {
      savedCallback.current();
    }, delay);

    return () => clearTimeout(id);
  }, [delay, restartKey]);
}
