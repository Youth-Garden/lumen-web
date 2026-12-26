import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { createElement, type PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { authService, TimeZoneMode, type UserInfo } from '@/services/auth';
import { useAuthStore } from '@/store/auth.store';

import { useAuthUpdater } from '../use-auth-updater';

const { pathname } = vi.hoisted(() => ({ pathname: { value: '/overview' } }));

vi.mock('next/navigation', () => ({ usePathname: () => pathname.value }));
vi.mock('@/shared/utils', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getDeviceTimeZone: () => 'America/New_York',
}));

const createUser = (
  timeZone: string,
  timeZoneMode = TimeZoneMode.AUTO,
): UserInfo => ({
  id: 'a',
  email: 'a@example.com',
  fullName: 'A',
  avatarUrl: null,
  phone: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  timeZone,
  timeZoneMode,
});

const reply = <T>(data: T) => ({ code: 'SUCCESS', message: '', data });

describe('useAuthUpdater', () => {
  const updateTimeZone = vi.spyOn(authService, 'updateTimeZone');
  const getMe = vi.spyOn(authService, 'getMe');
  let queryClient: QueryClient;

  const openApp = async (user: UserInfo) => {
    getMe.mockResolvedValue(reply(user));
    const view = renderHook(() => useAuthUpdater(), {
      wrapper: ({ children }: PropsWithChildren) =>
        createElement(QueryClientProvider, { client: queryClient }, children),
    });
    await waitFor(() => expect(useAuthStore.getState().isLoading).toBe(false));
    return view;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    pathname.value = '/overview';
    queryClient = new QueryClient();
    updateTimeZone.mockImplementation(async (payload) => reply(payload));
    useAuthStore.getState().setLoading(true);
    useAuthStore.getState().setAuth(createUser('Asia/Tokyo'), 'access', 'r');
  });

  afterEach(cleanup);

  it('should send the device zone once when it differs in automatic mode', async () => {
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

    const { rerender } = await openApp(createUser('Asia/Ho_Chi_Minh'));
    rerender();

    await waitFor(() => expect(invalidate).toHaveBeenCalled());
    expect(updateTimeZone).toHaveBeenCalledTimes(1);
    expect(updateTimeZone.mock.calls[0][0]).toEqual({
      timeZone: 'America/New_York',
      mode: TimeZoneMode.AUTO,
    });
    expect(useAuthStore.getState().user?.timeZone).toBe('America/New_York');
  });

  it.each([
    ['the mode is manual', createUser('Asia/Tokyo', TimeZoneMode.MANUAL)],
    ['the zone is the same', createUser('America/New_York')],
    ['the zone has another name', createUser('US/Eastern')],
  ])('should send nothing when %s', async (_name, user) => {
    await openApp(user);

    expect(updateTimeZone).not.toHaveBeenCalled();
  });

  it('should keep the session and the stored zone when sending fails', async () => {
    updateTimeZone.mockRejectedValue(new Error('offline'));

    await openApp(createUser('Asia/Ho_Chi_Minh'));

    expect(updateTimeZone).toHaveBeenCalledTimes(1);
    const { isAuthenticated, user } = useAuthStore.getState();
    expect(isAuthenticated).toBe(true);
    expect(user?.timeZone).toBe('Asia/Ho_Chi_Minh');
  });

  it('should send the zone when the learner leaves the sign-in page', async () => {
    pathname.value = '/en/login';
    const { rerender } = await openApp(createUser('Asia/Ho_Chi_Minh'));
    expect(getMe).not.toHaveBeenCalled();

    pathname.value = '/en/overview';
    rerender();

    await waitFor(() => expect(updateTimeZone).toHaveBeenCalledTimes(1));
  });
});
