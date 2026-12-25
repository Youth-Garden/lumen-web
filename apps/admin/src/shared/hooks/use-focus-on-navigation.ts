import { useRouter } from '@tanstack/react-router';
import { useEffect } from 'react';

/** Screen readers and the keyboard continue from the title of the new page. */
export function useFocusOnNavigation() {
  const router = useRouter();

  useEffect(
    () =>
      router.subscribe('onRendered', ({ fromLocation, pathChanged }) => {
        if (fromLocation && pathChanged) {
          document.querySelector<HTMLElement>('main h1')?.focus();
        }
      }),
    [router],
  );
}
