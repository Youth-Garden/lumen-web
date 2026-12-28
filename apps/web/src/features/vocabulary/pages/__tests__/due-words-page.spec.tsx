import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps, ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  type StudyQueueResponse,
  type StudyWord,
  StudyQueueMode,
  studyService,
} from '@/services/study';
import { MemoryStage } from '@/services/vocabulary';
import messages from '@/shared/i18n/messages/en.json';

import { DueWordsPage } from '../due-words-page';

vi.mock('@/shared/i18n/routing', () => ({
  Link: ({ children, ...props }: ComponentProps<'a'>) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
  usePathname: () => '/en/vocabulary/due',
  useParams: () => ({}),
  useSearchParams: () => new URLSearchParams(),
}));

const studyWord = (term: string, level: number, isDue: boolean): StudyWord => ({
  wordId: `word-${term}`,
  flashcardId: `card-${term}`,
  folderId: 'folder-1',
  folderName: { en: 'QA Folder' },
  topic: null,
  term,
  phonetic: null,
  phoneticUs: null,
  phoneticUk: null,
  audioUrl: null,
  audioUsUrl: null,
  audioUkUrl: null,
  imageUrl: null,
  cefrLevel: 'B2',
  cefrLevelEstimated: false,
  definitions: [
    {
      id: `def-${term}`,
      partOfSpeech: 'noun',
      definition: { en: `Meaning of ${term}` },
      pronunciation: null,
      examples: [],
    },
  ],
  memory: {
    stage: MemoryStage.REVIEW,
    level,
    isDue,
    dueAt: isDue ? '2026-12-26T00:00:00.000Z' : '2027-01-05T00:00:00.000Z',
    lastReviewedAt: '2026-12-25T00:00:00.000Z',
    intervalDays: 3,
    recallPercent: 80,
  },
  nextIntervals: { again: 600, hard: 900, good: 86400, easy: 345600 },
});

const queue = (items: StudyWord[]): StudyQueueResponse => ({
  items,
  summary: {
    dueCount: 0,
    newCount: 0,
    newToday: 0,
    newPerDay: 10,
    reviewsToday: 0,
    reviewsPerDay: 100,
    newPausedReason: null,
    isReviewLimitReached: false,
  },
});

describe('DueWordsPage', () => {
  let queryClient: QueryClient;

  const show = (element: ReactElement) =>
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <QueryClientProvider client={queryClient}>
          {element}
        </QueryClientProvider>
      </NextIntlClientProvider>,
    );

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('shows due and non-due learned words separately using both queues', async () => {
    const dueLearned = studyWord('due-learned', 2, true);
    const dueUnlearned = studyWord('due-unlearned', 0, true);
    const upcomingLearned = studyWord('upcoming-learned', 4, false);
    const getQueue = vi
      .spyOn(studyService, 'getQueue')
      .mockImplementation(async (params) => {
        const data =
          params.mode === StudyQueueMode.AHEAD
            ? queue([upcomingLearned])
            : queue([dueLearned, dueUnlearned]);
        return { code: 'SUCCESS', message: '', data } as never;
      });

    show(<DueWordsPage />);

    await screen.findByText('due-learned');
    expect(getQueue).toHaveBeenCalledWith({
      mode: StudyQueueMode.REVIEW,
      folderId: undefined,
      topic: undefined,
      limit: 100,
    });
    expect(getQueue).toHaveBeenCalledWith({
      mode: StudyQueueMode.AHEAD,
      folderId: undefined,
      topic: undefined,
      limit: 200,
    });
    expect(
      screen.getByRole('tab', { name: /Due for review\s*\(2\)/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('tab', { name: /All learned words\s*\(2\)/ }),
    ).toBeInTheDocument();
    expect(screen.getByText('due-unlearned')).toBeInTheDocument();
    expect(screen.queryByText('upcoming-learned')).toBeNull();

    fireEvent.click(
      screen.getByRole('tab', { name: /All learned words\s*\(2\)/ }),
    );

    expect(await screen.findByText('upcoming-learned')).toBeInTheDocument();
    expect(screen.getByText('due-learned')).toBeInTheDocument();
    expect(screen.queryByText('due-unlearned')).toBeNull();
  });
});
