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

  it('should disable speech fallback and skip autoplay without audio for heteronyms', () => {
    const heteronym: VocabularyWord = {
      id: 'object',
      term: 'object',
      audioUsUrl: undefined,
      audioUkUrl: '/audio/object-noun-uk.mp3',
      definitions: [
        {
          id: 'def-1',
          partOfSpeech: 'noun',
          definition: { en: 'a thing' },
          pronunciation: null,
          examples: [],
        },
        {
          id: 'def-2',
          partOfSpeech: 'verb',
          definition: { en: 'to oppose' },
          pronunciation: {
            phoneticUs: '/əbˈdʒɛkt/',
            phoneticUk: null,
            audioUsUrl: '/audio/object-verb-us.mp3',
            audioUkUrl: null,
          },
          examples: [],
        },
      ],
    };

    const { result } = renderHook(() =>
      useStudyAudio({
        currentCard: heteronym,
        itemId: 'item-object',
        exerciseType: StudyExerciseType.FLASHCARD,
        autoPlayAudio: true,
        accent: 'us',
        isOpen: true,
        isFinished: false,
      }),
    );

    vi.advanceTimersByTime(1000);
    expect(playPronunciation).not.toHaveBeenCalled();

    result.current.handlePlayUkAudio();
    expect(playPronunciation).toHaveBeenCalledWith(
      expect.objectContaining({
        term: 'object',
        audioUkUrl: '/audio/object-noun-uk.mp3',
        allowSpeechFallback: false,
      }),
    );
  });
});
