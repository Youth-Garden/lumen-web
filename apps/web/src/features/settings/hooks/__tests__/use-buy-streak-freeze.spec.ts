import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createElement, type PropsWithChildren } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { progressKeys, progressService } from '@/services/progress';

import { useBuyStreakFreeze } from '../use-buy-streak-freeze';

const dashboardKey = progressKeys.dashboard();
const dashboard = { totalPoints: 700, streakFreezes: 2, streak: 3 };

describe('useBuyStreakFreeze', () => {
  let queryClient: QueryClient;
  let wrapper: (props: PropsWithChildren) => React.ReactElement;

  beforeEach(() => {
    vi.restoreAllMocks();
    queryClient = new QueryClient();
    queryClient.setQueryData(dashboardKey, dashboard);
    wrapper = ({ children }) =>
      createElement(QueryClientProvider, { client: queryClient }, children);
  });

  it('should spend the XP and add a freeze when the purchase succeeds', async () => {
    vi.spyOn(progressService, 'buyStreakFreeze').mockResolvedValue();
    const { result } = renderHook(() => useBuyStreakFreeze(), { wrapper });

    act(() => result.current.mutate());

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryData(dashboardKey)).toEqual({
      ...dashboard,
      totalPoints: 200,
      streakFreezes: 3,
    });
    expect(queryClient.getQueryState(dashboardKey)?.isInvalidated).toBe(true);
  });

  it('should keep the balance and reload it when the purchase fails', async () => {
    vi.spyOn(progressService, 'buyStreakFreeze').mockRejectedValue(new Error());
    const { result } = renderHook(() => useBuyStreakFreeze(), { wrapper });

    act(() => result.current.mutate());

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(queryClient.getQueryData(dashboardKey)).toEqual(dashboard);
    expect(queryClient.getQueryState(dashboardKey)?.isInvalidated).toBe(true);
  });
});
