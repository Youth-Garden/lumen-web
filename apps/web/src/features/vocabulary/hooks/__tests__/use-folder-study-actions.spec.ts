import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { MemoryStage, type WordMemory } from '@/services/vocabulary';
import type { VocabularyWord } from '@/services/vocabulary';
import type { StudyWord } from '@/services/study';

import { useFolderStudyActions } from '../use-folder-study-actions';

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => 'en',
}));

const halfLearned: VocabularyWord = {
  id: 'card-1',
  term: 'apple',
  level: 0,
  learningStep: 5,
  definitions: [],
};

describe('useFolderStudyActions', () => {
  it('should learn half-learned words again', () => {
    const present = vi.fn();
    const { result } = renderHook(() =>
      useFolderStudyActions({
        activeFolder: null,
        flashcards: [halfLearned],
        presentStudyView: present,
      }),
    );

    act(() => result.current.handleLearnNew());

    expect(present).toHaveBeenCalledWith(
      expect.objectContaining({ cards: [halfLearned] }),
    );
  });

  it('should use only the review date to decide what is due', () => {
    const due = (flashcardId: string, dueAt?: string) =>
      ({
        flashcardId,
        wordId: flashcardId,
        term: flashcardId,
        memory: {
          stage: MemoryStage.REVIEW,
          level: 1,
          isDue: Boolean(dueAt),
          dueAt: dueAt ?? null,
          lastReviewedAt: null,
          intervalDays: 1,
          recallPercent: 100,
        } satisfies WordMemory,
      }) as StudyWord;
    const card = (id: string) => ({ ...halfLearned, id, term: id });
    const { result } = renderHook(() =>
      useFolderStudyActions({
        activeFolder: null,
        flashcards: [card('past'), card('future'), card('none')],
        dueWordsData: [
          due('past', '2020-01-01T00:00:00Z'),
          due('future', '2999-01-01T00:00:00Z'),
          due('none'),
        ],
        presentStudyView: vi.fn(),
      }),
    );

    expect(result.current.dueCardsList.map(({ id }) => id)).toEqual(['past']);
  });
});
