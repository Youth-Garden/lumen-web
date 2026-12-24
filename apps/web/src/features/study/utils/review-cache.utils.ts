import type { BaseResponse } from '@lumen/shared-api';
import type { InfiniteData } from '@tanstack/react-query';

import {
  FAST_TRACK_KNOWN_PROGRESS,
  FAST_TRACK_TEMP_PROGRESS,
  UNLEARNED_PROGRESS,
} from '@/features/study/constants';
import type { ReviewedProgress } from '@/features/study/types/study.types';
import {
  toReviewRequest,
  type DueWord,
  type ReviewFlashcardPayload,
} from '@/services/study';
import type { FolderWordsPage } from '@/services/vocabulary';

export function getReviewedProgress(
  payload: ReviewFlashcardPayload,
): ReviewedProgress | null {
  const request = toReviewRequest(payload);
  if (request.isResetToUnlearned) {
    return { ...UNLEARNED_PROGRESS, isWilted: false };
  }
  if (request.isFastTrackKnown) {
    return { ...FAST_TRACK_KNOWN_PROGRESS, isWilted: false };
  }
  if (request.isFastTrackTempMemory) {
    return { ...FAST_TRACK_TEMP_PROGRESS, isWilted: false };
  }
  return null;
}

function isWordsPage(data: unknown): data is FolderWordsPage {
  return typeof data === 'object' && data !== null && 'items' in data;
}

function isInfiniteWords(
  data: unknown,
): data is InfiniteData<FolderWordsPage, number> {
  return typeof data === 'object' && data !== null && 'pages' in data;
}

function updateWordsPage(
  page: FolderWordsPage,
  flashcardId: string,
  progress: ReviewedProgress,
): FolderWordsPage {
  return {
    ...page,
    items: page.items.map((word) =>
      word.flashcardId === flashcardId ? { ...word, ...progress } : word,
    ),
  };
}

export function applyProgressToFolderCache(
  data: unknown,
  flashcardId: string,
  progress: ReviewedProgress,
): unknown {
  if (isWordsPage(data)) return updateWordsPage(data, flashcardId, progress);
  if (isInfiniteWords(data)) {
    return {
      ...data,
      pages: data.pages.map((page) =>
        updateWordsPage(page, flashcardId, progress),
      ),
    };
  }
  return data;
}

export function removeDueWord(
  response: BaseResponse<DueWord[]> | undefined,
  flashcardId: string,
): BaseResponse<DueWord[]> | undefined {
  if (!response) return response;
  return {
    ...response,
    data: response.data.filter((word) => word.flashcardId !== flashcardId),
  };
}
