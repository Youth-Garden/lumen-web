import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from '@/store/auth.store';

import { useSessionExpiredListener } from '../use-session-expired-listener';

const { replace, router, translate } = vi.hoisted(() => {
  const replace = vi.fn();
  return { replace, router: { replace }, translate: (key: string) => key };
});

vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('next-intl', () => ({ useTranslations: () => translate }));

describe('useSessionExpiredListener', () => {
  beforeEach(() => replace.mockReset());

  it('should send the learner to login with the current page when the session expires', () => {
    window.history.replaceState(null, '', '/en/vocabulary/folders/1?page=2');
    renderHook(() => useSessionExpiredListener());

    act(() => useAuthStore.getState().expireSession());

    expect(replace.mock.calls).toEqual([
      ['/login?callbackUrl=%2Fen%2Fvocabulary%2Ffolders%2F1%3Fpage%3D2'],
    ]);
    expect(useAuthStore.getState().isSessionExpired).toBe(false);
  });

  it('should keep the return address when the session expires again on login', () => {
    window.history.replaceState(null, '', '/en/login?callbackUrl=%2Fsettings');
    renderHook(() => useSessionExpiredListener());

    act(() => useAuthStore.getState().expireSession());

    expect(replace).not.toHaveBeenCalled();
  });
});
