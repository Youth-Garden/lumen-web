import { progressKeys } from '@/services/progress';
import {
  StudyQueueMode,
  studyKeys,
  studyService,
  type RecordReviewsRequest,
  type StudyQueueParams,
  type StudySettings,
} from '@/services/study';
import { vocabularyKeys } from '@/services/vocabulary';
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import { applyWordMemoryToFolderCache } from '../utils/review-cache.utils';

export const invalidateStudyData = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: studyKeys.queue() });
  queryClient.invalidateQueries({ queryKey: studyKeys.forecast() });
  queryClient.invalidateQueries({ queryKey: vocabularyKeys.all });
  queryClient.invalidateQueries({ queryKey: progressKeys.all });
};

export const useStudyQueue = (
  params: StudyQueueParams,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: studyKeys.queue(params),
    queryFn: () => studyService.getQueue(params).then((res) => res.data),
    retry: false,
    ...options,
  });
};

export const useDueWords = (
  params?: {
    folderId?: string;
    topic?: string;
    limit?: number;
  },
  options?: { enabled?: boolean },
) => {
  return useStudyQueue(
    {
      mode: StudyQueueMode.REVIEW,
      folderId: params?.folderId,
      topic: params?.topic,
      limit: params?.limit ?? 100,
    },
    options,
  );
};

/** Loads learned words that are not currently due (backend AHEAD queue). */
export const useLearnedWords = (
  params?: {
    folderId?: string;
    topic?: string;
    limit?: number;
  },
  options?: { enabled?: boolean },
) => {
  return useStudyQueue(
    {
      mode: StudyQueueMode.AHEAD,
      folderId: params?.folderId,
      topic: params?.topic,
      limit: params?.limit ?? 200,
    },
    options,
  );
};

export const useStudyForecast = (options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: studyKeys.forecast(),
    queryFn: () => studyService.getForecast().then((res) => res.data ?? []),
    retry: false,
    ...options,
  });
};

export const useRecordReviews = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RecordReviewsRequest) =>
      studyService.recordReviews(payload),
    onSuccess: (response) => {
      for (const result of response.data?.results ?? []) {
        if (result.memory) {
          queryClient.setQueriesData<unknown>(
            { queryKey: vocabularyKeys.folders() },
            (data) =>
              applyWordMemoryToFolderCache(data, result.wordId, result.memory!),
          );
        }
      }
      invalidateStudyData(queryClient);
    },
  });
};

export const useUndoReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewId: string) => studyService.undoReview(reviewId),
    onSuccess: (response) => {
      if (response.data?.memory) {
        queryClient.setQueriesData<unknown>(
          { queryKey: vocabularyKeys.folders() },
          (data) =>
            applyWordMemoryToFolderCache(
              data,
              response.data.wordId,
              response.data.memory,
            ),
        );
      }
      invalidateStudyData(queryClient);
    },
  });
};

export const useResetWord = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (wordId: string) => studyService.resetWord(wordId),
    onSuccess: (response) => {
      if (response.data?.memory) {
        queryClient.setQueriesData<unknown>(
          { queryKey: vocabularyKeys.folders() },
          (data) =>
            applyWordMemoryToFolderCache(
              data,
              response.data.wordId,
              response.data.memory,
            ),
        );
      }
      invalidateStudyData(queryClient);
    },
  });
};

export const useStudyLimits = (options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: studyKeys.settings(),
    queryFn: () => studyService.getSettings().then((res) => res.data),
    retry: false,
    ...options,
  });
};

export const useUpdateStudyLimits = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: StudySettings) =>
      studyService.updateSettings(payload),
    onSuccess: (response) => {
      queryClient.setQueryData(studyKeys.settings(), response.data);
      queryClient.invalidateQueries({ queryKey: studyKeys.queue() });
      queryClient.invalidateQueries({ queryKey: studyKeys.forecast() });
    },
  });
};
