import { describe, expect, it } from 'vitest';

import { StudySessionMode } from '@/features/study/types/study.types';
import { MemoryStage, type VocabularyWord } from '@/services/vocabulary';

import {
  getCardWordId,
  resolveStudyPool,
  updateMasteredWordIds,
} from '../study-session.utils';

const createCard = (
  id: string,
  wordId: string,
  stage: MemoryStage,
): VocabularyWord => ({
  id,
  wordId,
  term: `word-${id}`,
  memory: {
    stage,
    level: stage === MemoryStage.NEW ? 0 : 3,
    isDue: stage !== MemoryStage.NEW,
    dueAt: null,
    lastReviewedAt: null,
    intervalDays: null,
    recallPercent: null,
  },
  definitions: [],
});

describe('study session utilities', () => {
  it('uses wordId instead of flashcard id for review payloads', () => {
    const card = createCard('flashcard-1', 'word-1', MemoryStage.LEARNING);

    expect(getCardWordId(card)).toBe('word-1');
  });

  it('prioritizes due cards in practice mode', () => {
    const cards = [
      createCard('new-card', 'new-word', MemoryStage.NEW),
      createCard('due-card', 'due-word', MemoryStage.REVIEW),
    ];

    expect(
      resolveStudyPool(cards, StudySessionMode.PRACTICE, 5, 20).map(
        ({ id }) => id,
      ),
    ).toEqual(['due-card']);
  });

  it('adds unique mastered card ids', () => {
    expect(updateMasteredWordIds(['card-1'], 'card-1')).toEqual(['card-1']);
  });
});
