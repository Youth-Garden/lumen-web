'use client';

import {
  AUTH_STORAGE_KEY,
  syncAuthFromStorage,
  useAuthStore,
} from '@/store/auth.store';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

export function useAuthTabSync() {
  const queryClient = useQueryClient();
  const isAccountSwitched = useAuthStore((state) => state.isAccountSwitched);
  const userId = useAuthStore((state) => state.user?.id);
  const lastUserId = useRef(userId);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === AUTH_STORAGE_KEY) syncAuthFromStorage();
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    // Cached data and unsaved study results still belong to the other account.
    if (isAccountSwitched) window.location.reload();
  }, [isAccountSwitched]);

  useEffect(() => {
    if (!userId) return;
    if (lastUserId.current && lastUserId.current !== userId) {
      queryClient.clear();
    }
    lastUserId.current = userId;
  }, [userId]);
}
