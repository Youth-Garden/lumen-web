import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createElement, type PropsWithChildren } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { progressKeys } from '@/services/progress';
import { studyKeys } from '@/services/study';
import { vocabularyKeys, vocabularyService } from '@/services/vocabulary';

import { useDeleteFolder } from '../use-vocabulary';

const foldersKey = vocabularyKeys.folders();
const detailKey = vocabularyKeys.folderDetail('b');
const queueKey = studyKeys.queue({
  mode: 'REVIEW',
  limit: 100,
});
const folders = {
  code: 'SUCCESS',
  message: '',
  data: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
};

describe('useDeleteFolder', () => {
  let queryClient: QueryClient;
  let wrapper: (props: PropsWithChildren) => React.ReactElement;

  const isStale = (queryKey: readonly unknown[]) =>
    queryClient.getQueryState(queryKey)?.isInvalidated;

  beforeEach(() => {
    vi.restoreAllMocks();
    queryClient = new QueryClient();
    queryClient.setQueryData(foldersKey, folders);
    queryClient.setQueryData(detailKey, { id: 'b' });
    queryClient.setQueryData(queueKey, { items: [], summary: {} });
    queryClient.setQueryData(vocabularyKeys.overview(), {});
    queryClient.setQueryData(progressKeys.dashboard(), {});
    wrapper = ({ children }) =>
      createElement(QueryClientProvider, { client: queryClient }, children);
  });

  it('should remove the folder before the API answers', async () => {
    vi.spyOn(vocabularyService, 'deleteFolder').mockReturnValue(
      new Promise(() => undefined),
    );
    const { result } = renderHook(() => useDeleteFolder(), { wrapper });

    act(() => result.current.mutate('b'));

    await waitFor(() =>
      expect(queryClient.getQueryData(foldersKey)).toEqual({
        ...folders,
        data: [{ id: 'a' }, { id: 'c' }],
      }),
    );
  });

  it('should put the folder back in place when the API fails', async () => {
    vi.spyOn(vocabularyService, 'deleteFolder').mockRejectedValue(new Error());
    const { result } = renderHook(() => useDeleteFolder(), { wrapper });

    act(() => result.current.mutate('b'));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(queryClient.getQueryData(foldersKey)).toEqual(folders);
    expect(isStale(foldersKey)).toBe(true);
    expect(isStale(queueKey)).toBe(false);
  });

  it('should mark every view counting the folder words as stale', async () => {
    vi.spyOn(vocabularyService, 'deleteFolder').mockResolvedValue({
      code: 'SUCCESS',
      message: '',
      data: undefined,
    });
    const { result } = renderHook(() => useDeleteFolder(), { wrapper });

    act(() => result.current.mutate('b'));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    for (const key of [
      foldersKey,
      detailKey,
      queueKey,
      vocabularyKeys.overview(),
      progressKeys.dashboard(),
    ]) {
      expect(isStale(key)).toBe(true);
    }
  });
});
