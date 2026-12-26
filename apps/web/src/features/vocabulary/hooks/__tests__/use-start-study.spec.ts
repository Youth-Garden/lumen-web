import { renderHook } from '@testing-library/react';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { StudySessionMode } from '@/features/study/types/study.types';
import { EMPTY_PAGING } from '@/services/core';
import { studyService, type DueWord } from '@/services/study';
import { vocabularyService, type VocabularyWord } from '@/services/vocabulary';

import { useStartStudy } from '../use-start-study';

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));

const topicId = '7b0c6a52-5a0f-4a55-9d62-0f3a1e6b7c11';
const options = {
  folderId: 'folder-1',
  topic: topicId,
  title: 'Food',
  wordCount: 2,
};
const ok = { code: 'SUCCESS', message: '' };
const dueWord = { flashcardId: 'card-1', term: 'apple' } as DueWord;
const word = { id: 'card-1', term: 'apple' } as VocabularyWord;

describe('useStartStudy', () => {
  const present = vi.fn();
  const start = (mode: StudySessionMode, overrides = {}) =>
    renderHook(() => useStartStudy(present)).result.current({
      ...options,
      mode,
      ...overrides,
    });

  beforeEach(() => {
    vi.restoreAllMocks();
    present.mockReset();
    vi.spyOn(toast, 'info').mockReturnValue('');
  });

  it.each([
    [StudySessionMode.LEARN_NEW, true],
    [StudySessionMode.PRACTICE, false],
  ])('should let the API filter a topic id in %s', async (mode, includeNew) => {
    const list = vi
      .spyOn(studyService, 'listDueWords')
      .mockResolvedValue({ ...ok, data: [dueWord] });

    await start(mode);

    expect(list).toHaveBeenCalledWith(
      expect.objectContaining({
        folderId: 'folder-1',
        topic: topicId,
        includeNew,
      }),
    );
    expect(present).toHaveBeenCalledWith(
      expect.objectContaining({
        mode,
        cards: [expect.objectContaining({ term: 'apple' })],
      }),
    );
  });

  it('should load flashcards of the topic', async () => {
    const getWords = vi
      .spyOn(vocabularyService, 'getFolderWords')
      .mockResolvedValue({ ...ok, data: { ...EMPTY_PAGING, items: [word] } });

    await start(StudySessionMode.FLASHCARD);

    expect(getWords.mock.calls[0].slice(0, 2)).toEqual(['folder-1', topicId]);
    expect(present).toHaveBeenCalledWith(
      expect.objectContaining({ cards: [word] }),
    );
  });

  it.each([
    [StudySessionMode.LEARN_NEW, {}, 'allWordsLearnedInTopic'],
    [
      StudySessionMode.LEARN_NEW,
      { topic: undefined },
      'allWordsLearnedInFolder',
    ],
    [StudySessionMode.LEARN_NEW, { wordCount: 0 }, 'noWordsToStudy'],
    [StudySessionMode.PRACTICE, {}, 'noWordsToReview'],
  ])(
    'should explain an empty %s session %o instead of opening it',
    async (mode, overrides, message) => {
      vi.spyOn(studyService, 'listDueWords').mockResolvedValue({
        ...ok,
        data: [],
      });

      await start(mode, overrides);

      expect(present).not.toHaveBeenCalled();
      expect(toast.info).toHaveBeenCalledExactlyOnceWith(message);
    },
  );

  it('should not open a session when the API fails', async () => {
    vi.spyOn(studyService, 'listDueWords').mockRejectedValue(new Error());

    await start(StudySessionMode.PRACTICE);

    expect(present).not.toHaveBeenCalled();
    expect(toast.info).not.toHaveBeenCalled();
  });
});
