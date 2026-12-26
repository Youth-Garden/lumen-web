import type { AdminWordListParams } from './vocabulary.types';

export const vocabularyKeys = {
  all: ['admin', 'vocabulary'] as const,
  lists: () => [...vocabularyKeys.all, 'list'] as const,
  list: (params: AdminWordListParams) =>
    [...vocabularyKeys.lists(), params] as const,
  details: () => [...vocabularyKeys.all, 'detail'] as const,
  detail: (id: string) => [...vocabularyKeys.details(), id] as const,
  impact: (id: string) => [...vocabularyKeys.all, 'impact', id] as const,
};
