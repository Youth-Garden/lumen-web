'use client';

import { useEffect } from 'react';
import { useReviewSync } from '@/features/study/hooks/use-review-sync';
import { useAuthStore } from '@/store/auth.store';

export function usePendingReviewsSync() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const userId = useAuthStore((state) => state.user?.id);
  const { flushQueue } = useReviewSync();

  useEffect(() => {
    if (isAuthenticated && userId) {
      void flushQueue();
    }
  }, [isAuthenticated, userId, flushQueue]);
}
