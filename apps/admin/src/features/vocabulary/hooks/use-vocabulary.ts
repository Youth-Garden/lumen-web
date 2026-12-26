import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  vocabularyKeys,
  vocabularyService,
  type AdminWordListParams,
  type AdminWordPayload,
  type BulkDeleteWordsPayload,
  type BulkWordLevelPayload,
} from '@/services/vocabulary';

export function useAdminWords(params: AdminWordListParams) {
  return useQuery({
    queryKey: vocabularyKeys.list(params),
    queryFn: () => vocabularyService.getWords(params).then((res) => res.data),
    placeholderData: (previous) => previous,
  });
}

export function useAdminWordDetail(id: string | null) {
  return useQuery({
    queryKey: vocabularyKeys.detail(id ?? ''),
    queryFn: () => vocabularyService.getWordDetail(id!).then((res) => res.data),
    enabled: Boolean(id),
  });
}

export function useAdminWordImpact(id: string | null, enabled: boolean) {
  return useQuery({
    queryKey: vocabularyKeys.impact(id ?? ''),
    queryFn: () => vocabularyService.getWordImpact(id!).then((res) => res.data),
    enabled: Boolean(id) && enabled,
  });
}

export function useCreateAdminWord() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AdminWordPayload) =>
      vocabularyService.createWord(payload).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vocabularyKeys.lists() });
    },
  });
}

export function useUpdateAdminWord(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AdminWordPayload) =>
      vocabularyService.updateWord(id, payload).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vocabularyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: vocabularyKeys.detail(id) });
    },
  });
}

export function useBulkWordLevel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BulkWordLevelPayload) =>
      vocabularyService.bulkUpdateLevel(payload).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vocabularyKeys.lists() });
    },
  });
}

export function useBulkWordImpact() {
  return useMutation({
    mutationFn: (ids: string[]) =>
      vocabularyService.getBulkImpact(ids).then((res) => res.data),
  });
}

export function useBulkDeleteWords() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BulkDeleteWordsPayload) =>
      vocabularyService.bulkDeleteWords(payload).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vocabularyKeys.lists() });
    },
  });
}
