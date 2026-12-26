import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createElement, type PropsWithChildren } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { studyKeys, studyService } from '@/services/study';
import { vocabularyKeys } from '@/services/vocabulary';

import { useBatchReviewFlashcards, useReviewFlashcard } from '../use-study';

const wordsKey = vocabularyKeys.folderWordsInfinite('folder-1');
const dueKey = studyKeys.dueWords({ limit: 100 });
const words = {
  pages: [{ items: [{ id: 'card-1', flashcardId: 'card-1', level: 1 }] }],
  pageParams: [1],
};
const dueWords = {
  code: 'SUCCESS',
  message: '',
  data: [{ flashcardId: 'card-1' }, { flashcardId: 'card-2' }],
};
const knownReview = { flashcardId: 'card-1', isFastTrackKnown: true };

describe('review hooks', () => {
  let queryClient: QueryClient;
  let wrapper: (props: PropsWithChildren) => React.ReactElement;

  beforeEach(() => {
    vi.restoreAllMocks();
    queryClient = new QueryClient();
    queryClient.setQueryData(wordsKey, words);
    queryClient.setQueryData(dueKey, dueWords);
    wrapper = ({ children }) =>
      createElement(QueryClientProvider, { client: queryClient }, children);
  });

  it('should show the new level before the API answers', async () => {
    vi.spyOn(studyService, 'reviewFlashcard').mockReturnValue(
      new Promise(() => undefined),
    );
    const { result } = renderHook(() => useReviewFlashcard(), { wrapper });

    act(() => result.current.mutate(knownReview));

    await waitFor(() =>
      expect(queryClient.getQueryData(wordsKey)).toMatchObject({
        pages: [{ items: [{ level: 5 }] }],
      }),
    );
    expect(queryClient.getQueryData(dueKey)).toMatchObject({
      data: [{ flashcardId: 'card-2' }],
    });
  });

  it('should restore cached data when the API fails', async () => {
    vi.spyOn(studyService, 'reviewFlashcard').mockRejectedValue(new Error());
    const { result } = renderHook(() => useReviewFlashcard(), { wrapper });

    act(() => result.current.mutate(knownReview));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(queryClient.getQueryData(wordsKey)).toEqual(words);
    expect(queryClient.getQueryData(dueKey)).toEqual(dueWords);
  });

  it('should mark parameterized due lists as stale after a batch', async () => {
    vi.spyOn(studyService, 'batchReviewFlashcards').mockResolvedValue({
      code: 'SUCCESS',
      message: '',
      data: undefined,
    });
    const { result } = renderHook(() => useBatchReviewFlashcards(), {
      wrapper,
    });

    act(() => result.current.mutate({ reviews: [knownReview] }));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryState(dueKey)?.isInvalidated).toBe(true);
  });
});
