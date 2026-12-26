import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { createElement, type PropsWithChildren } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  StudyQueueMode,
  studyKeys,
  studyService,
} from '@/services/study';

import { useStudyQueue } from '../use-study';

describe('useStudyQueue', () => {
  let queryClient: QueryClient;
  let wrapper: (props: PropsWithChildren) => React.ReactElement;

  beforeEach(() => {
    vi.restoreAllMocks();
    queryClient = new QueryClient();
    wrapper = ({ children }) =>
      createElement(QueryClientProvider, { client: queryClient }, children);
  });

  it('requests review cards with the backend queue contract', async () => {
    const getQueue = vi.spyOn(studyService, 'getQueue').mockResolvedValue({
      code: 'SUCCESS',
      message: '',
      data: { items: [], summary: {} },
    } as never);
    const params = {
      mode: StudyQueueMode.REVIEW,
      folderId: '6767aad1-15f3-4219-8ca0-ac257553f916',
      topic: '453a2133-efe8-46ac-9703-41d121152043',
      limit: 100,
    };
    const key = studyKeys.queue(params);

    const { result } = renderHook(() => useStudyQueue(params), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getQueue).toHaveBeenCalledWith(params);
    expect(queryClient.getQueryData(key)).toEqual({ items: [], summary: {} });
  });
});
