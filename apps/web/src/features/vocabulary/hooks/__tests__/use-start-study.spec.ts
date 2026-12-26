import { renderHook } from '@testing-library/react';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { StudySessionMode } from '@/features/study/types/study.types';
import { StudyQueueMode, studyService, type StudyWord } from '@/services/study';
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
const dueWord = {
  flashcardId: 'card-1',
  wordId: 'word-1',
  term: 'apple',
  memory: {
    stage: 'NEW',
    level: 0,
    isDue: false,
    dueAt: null,
    lastReviewedAt: null,
    intervalDays: null,
    recallPercent: null,
  },
  nextIntervals: {
    again: 600,
    hard: 900,
    good: 86400,
    easy: 345600,
  },
} as StudyWord;
const queueSummary = {
  dueCount: 1,
  newCount: 0,
  newToday: 0,
  newPerDay: 10,
  reviewsToday: 0,
  reviewsPerDay: 100,
  newPausedReason: null,
  isReviewLimitReached: false,
};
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
      .spyOn(studyService, 'getQueue')
      .mockResolvedValue({
        ...ok,
        data: { items: [dueWord], summary: queueSummary },
      } as never);

    await start(mode);

    expect(list).toHaveBeenCalledWith(
      expect.objectContaining({
        folderId: 'folder-1',
        topic: topicId,
        mode: includeNew
          ? StudyQueueMode.LEARN
          : StudyQueueMode.REVIEW,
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
    vi.spyOn(studyService, 'getQueue').mockResolvedValue({
      ...ok,
      data: {
        items: [dueWord],
        summary: queueSummary,
      },
    } as never);

    await start(StudySessionMode.FLASHCARD);

    expect(present).toHaveBeenCalledWith(
      expect.objectContaining({
        cards: [expect.objectContaining({ term: 'apple', wordId: 'word-1' })],
      }),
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
      vi.spyOn(studyService, 'getQueue').mockResolvedValue({
        ...ok,
        data: { items: [], summary: {} },
      } as never);

      await start(mode, overrides);

      expect(present).not.toHaveBeenCalled();
      expect(toast.info).toHaveBeenCalledExactlyOnceWith(message);
    },
  );

  it('should not open a session when the API fails', async () => {
    vi.spyOn(studyService, 'getQueue').mockRejectedValue(new Error());

    await start(StudySessionMode.PRACTICE);

    expect(present).not.toHaveBeenCalled();
    expect(toast.info).not.toHaveBeenCalled();
  });
});
