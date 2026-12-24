import { describe, expect, it } from 'vitest';

import { toReviewRequest } from '../study.mappers';
import { FlashcardRating } from '../study.types';

const flashcardId = 'card-1';

describe('toReviewRequest', () => {
  it('should send the reset flag as an incorrect answer', () => {
    expect(
      toReviewRequest({
        flashcardId,
        quality: FlashcardRating.WRONG,
        isResetToUnlearned: true,
      }),
    ).toEqual({ flashcardId, isCorrect: false, isResetToUnlearned: true });
  });

  it.each([
    [FlashcardRating.WRONG, { isCorrect: false }],
    [FlashcardRating.CORRECT, { isCorrect: true }],
    [
      FlashcardRating.FAST_TRACK_TEMP,
      { isCorrect: true, isFastTrackTempMemory: true },
    ],
    [
      FlashcardRating.FAST_TRACK_KNOWN,
      { isCorrect: true, isFastTrackKnown: true },
    ],
  ])('should convert the rating %s', (quality, expected) => {
    expect(toReviewRequest({ flashcardId, quality })).toEqual({
      flashcardId,
      ...expected,
    });
  });

  it('should prefer explicit flags and drop false ones', () => {
    expect(
      toReviewRequest({
        flashcardId,
        isCorrect: false,
        isFastTrackKnown: false,
        isFastTrackTempMemory: false,
      }),
    ).toEqual({ flashcardId, isCorrect: false });
  });
});
