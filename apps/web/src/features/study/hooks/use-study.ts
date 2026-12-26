import { progressKeys } from '@/services/progress';
import {
  studyService,
  studyKeys,
  type BatchReviewFlashcardsPayload,
  type DueWord,
  type ReviewFlashcardPayload,
} from '@/services/study';
import { vocabularyKeys } from '@/services/vocabulary';
import type { BaseResponse } from '@lumen/shared-api';
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import {
  applyProgressToFolderCache,
  getReviewedProgress,
  removeDueWord,
} from '../utils/review-cache.utils';

const invalidateReviewData = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: studyKeys.dueWords() });
  queryClient.invalidateQueries({ queryKey: vocabularyKeys.all });
  queryClient.invalidateQueries({ queryKey: progressKeys.all });
};

export const useReviewFlashcard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ReviewFlashcardPayload) =>
      studyService.reviewFlashcard(payload),
    onMutate: async (payload: ReviewFlashcardPayload) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: vocabularyKeys.folders() }),
        queryClient.cancelQueries({ queryKey: studyKeys.dueWords() }),
      ]);

      const previousQueries = [
        ...queryClient.getQueriesData({ queryKey: vocabularyKeys.folders() }),
        ...queryClient.getQueriesData({ queryKey: studyKeys.dueWords() }),
      ];
      const progress = getReviewedProgress(payload);

      if (progress) {
        queryClient.setQueriesData<unknown>(
          { queryKey: vocabularyKeys.folders() },
          (data) =>
            applyProgressToFolderCache(data, payload.flashcardId, progress),
        );
        queryClient.setQueriesData<BaseResponse<DueWord[]>>(
          { queryKey: studyKeys.dueWords() },
          (response) => removeDueWord(response, payload.flashcardId),
        );
      }

      return { previousQueries };
    },
    onError: (_error, _payload, context) => {
      context?.previousQueries.forEach(([queryKey, data]) =>
        queryClient.setQueryData(queryKey, data),
      );
    },
    onSettled: () => invalidateReviewData(queryClient),
  });
};

export const useBatchReviewFlashcards = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BatchReviewFlashcardsPayload) =>
      studyService.batchReviewFlashcards(payload),
    onSuccess: () => invalidateReviewData(queryClient),
  });
};

export const useDueWords = (
  params?: {
    folderId?: string;
    limit?: number;
    page?: number;
    includeNew?: boolean;
  },
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: studyKeys.dueWords(params),
    queryFn: () => studyService.listDueWords(params),
    retry: false,
    ...options,
  });
};
