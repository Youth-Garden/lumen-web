import { describe, expect, it } from 'vitest';

import { FlashcardRating } from '@/services/study';

import {
  applyProgressToFolderCache,
  getReviewedProgress,
} from '../review-cache.utils';

const flashcardId = 'card-1';
const createPage = () => ({
  items: [
    { id: 'card-1', flashcardId: 'card-1', term: 'a', level: 1 },
    { id: 'card-2', flashcardId: 'card-2', term: 'b', level: 1 },
  ],
  meta: { currentPage: 1, perPage: 50, totalItems: 2 },
});
const progress = { level: 5, masteryScore: 100, isWilted: false };

describe('getReviewedProgress', () => {
  it.each([
    [{ isFastTrackKnown: true }, 5],
    [{ quality: FlashcardRating.FAST_TRACK_KNOWN }, 5],
    [{ isFastTrackTempMemory: true }, 2],
    [{ isResetToUnlearned: true, isFastTrackKnown: true }, 0],
  ])('should resolve %j to level %i', (flags, level) => {
    expect(getReviewedProgress({ flashcardId, ...flags })?.level).toBe(level);
  });

  it('should clear step and score when the word is reset', () => {
    expect(
      getReviewedProgress({ flashcardId, isResetToUnlearned: true }),
    ).toEqual({ level: 0, learningStep: 0, masteryScore: 0, isWilted: false });
  });

  it('should return null when the server decides the new level', () => {
    expect(getReviewedProgress({ flashcardId, isCorrect: true })).toBeNull();
  });
});

describe('applyProgressToFolderCache', () => {
  it('should update only the reviewed card in a page', () => {
    expect(
      applyProgressToFolderCache(createPage(), flashcardId, progress),
    ).toMatchObject({ items: [{ level: 5, masteryScore: 100 }, { level: 1 }] });
  });

  it('should update the reviewed card in every infinite page', () => {
    const data = { pages: [createPage()], pageParams: [1] };

    expect(
      applyProgressToFolderCache(data, flashcardId, progress),
    ).toMatchObject({ pages: [{ items: [{ level: 5 }, { level: 1 }] }] });
  });

  it('should leave other folder data untouched', () => {
    const folders = { code: 'SUCCESS', message: '', data: [{ id: 'f1' }] };

    expect(applyProgressToFolderCache(folders, flashcardId, progress)).toBe(
      folders,
    );
    expect(
      applyProgressToFolderCache(undefined, flashcardId, progress),
    ).toBeUndefined();
  });
});
