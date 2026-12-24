import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { StudyExerciseType } from '@/features/study/types/study.types';
import type { VocabularyWord } from '@/services/vocabulary';

import { useStudyAudio } from '../use-study-audio';

const { playPronunciation, stopPronunciation } = vi.hoisted(() => ({
  playPronunciation: vi.fn(),
  stopPronunciation: vi.fn(),
}));

vi.mock('@/shared/hooks', () => ({
  usePronunciation: () => ({ playPronunciation, stopPronunciation }),
}));

const card = (term: string): VocabularyWord => ({
  id: term,
  term,
  definitions: [],
});

describe('useStudyAudio', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    playPronunciation.mockReset();
    stopPronunciation.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should play each card of the same exercise type once', () => {
    const { rerender } = renderHook(
      ({ term }) =>
        useStudyAudio({
          currentCard: card(term),
          itemId: `item-${term}`,
          exerciseType: StudyExerciseType.FLASHCARD,
          autoPlayAudio: true,
          accent: 'us',
          isOpen: true,
          isFinished: false,
        }),
      { initialProps: { term: 'apple' } },
    );
    vi.advanceTimersByTime(1000);
    rerender({ term: 'apple' });
    vi.advanceTimersByTime(1000);
    rerender({ term: 'budget' });
    vi.advanceTimersByTime(1000);

    expect(playPronunciation.mock.calls.map(([{ term }]) => term)).toEqual([
      'apple',
      'budget',
    ]);
    // Only the card change stopped the audio, not the plain re-render.
    expect(stopPronunciation).toHaveBeenCalledOnce();
  });
});
