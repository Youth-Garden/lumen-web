import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { StudySessionMode } from '@/features/study/types/study.types';
import type { VocabularyWord } from '@/services/vocabulary';

import { useStudyPool } from '../use-study-pool';

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));

const cards: VocabularyWord[] = [
  { id: 'card-1', term: 'apple', level: 0, definitions: [] },
  { id: 'card-2', term: 'budget', level: 2, definitions: [] },
];

describe('useStudyPool', () => {
  it.each(Object.values(StudySessionMode))(
    'should study cards of a topic opened by id in %s',
    (mode) => {
      const { result } = renderHook(() =>
        useStudyPool({
          cards,
          mode,
          selectedTopic: '7b0c6a52-5a0f-4a55-9d62-0f3a1e6b7c11',
          sessionQuota: { newWordsCount: 5, targetCount: 20 },
        }),
      );

      expect(result.current.poolCards.length).toBeGreaterThan(0);
    },
  );
});
