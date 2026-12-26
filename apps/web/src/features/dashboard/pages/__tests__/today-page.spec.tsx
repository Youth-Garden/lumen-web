import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TimeZoneMode } from '@/services/auth';
import {
  progressService,
  type DashboardProgressResponse,
} from '@/services/progress';
import { vocabularyService } from '@/services/vocabulary';
import messages from '@/shared/i18n/messages/en.json';
import { useAuthStore } from '@/store/auth.store';

import { TodayPage } from '../today-page';

vi.mock('@/shared/i18n/routing', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const text = messages.Dashboard.Today;
const respond = <T,>(data: T) => ({ success: true, data }) as never;

const progress: DashboardProgressResponse = {
  streak: 3,
  totalPoints: 0,
  dailyGoalMinutes: 10,
  todayStudyMinutes: 4,
  streakFreezes: 1,
};

const folder = {
  id: 'f1',
  name: { en: 'Common words' },
  isSystem: true,
  wordCount: 20,
  learnedCount: 5,
  dueCount: 7,
};

const overview = (dueCount: number, totalLearnedWords: number) =>
  respond({
    dueCount,
    totalLearnedWords,
    memoryLevels: [{ level: 1, count: totalLearnedWords }],
    frequentlyMissedWords: [],
  });

const show = () =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <TodayPage />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );

describe('TodayPage', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        id: 'u1',
        email: 'learner@example.com',
        fullName: null,
        avatarUrl: null,
        phone: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        timeZone: 'Asia/Ho_Chi_Minh',
        timeZoneMode: TimeZoneMode.AUTO,
      },
    });
    vi.spyOn(progressService, 'getDashboardData').mockResolvedValue(progress);
    vi.spyOn(progressService, 'getHeatmapData').mockResolvedValue([]);
    vi.spyOn(vocabularyService, 'getOverview').mockResolvedValue(
      overview(7, 12),
    );
    vi.spyOn(vocabularyService, 'listFolders').mockResolvedValue(
      respond([folder]),
    );
    vi.spyOn(vocabularyService, 'getFolderTopics').mockResolvedValue(
      respond([]),
    );
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('puts the review first and learning second', async () => {
    show();
    await screen.findByRole('button', { name: text.task.reviewAction });
    await screen.findByText(text.learnStep);
    await screen.findByText('4/10 min');
    expect(screen.getAllByText('7')).toHaveLength(1);
  });

  it('shows resolved minutes below every day of the week', async () => {
    show();
    await screen.findByText(text.weekTitle);
    expect(screen.getAllByText('0m')).toHaveLength(6);
    expect(screen.getByText('4m')).toBeInTheDocument();
  });

  it('keeps the review as the main task after the goal is met', async () => {
    vi.mocked(progressService.getDashboardData).mockResolvedValue({
      ...progress,
      todayStudyMinutes: 12,
    });
    show();
    await screen.findByText('12/10 min');
    await screen.findByRole('button', { name: text.task.reviewAction });
    expect(screen.queryByText(text.task.doneTitle)).toBeNull();
  });

  it('invites a new learner without charts or zeros', async () => {
    vi.mocked(vocabularyService.getOverview).mockResolvedValue(overview(0, 0));
    show();
    await screen.findByText('Learn your first 5 words');
    for (const title of [
      text.memoryTitle,
      text.activityTitle,
      text.weekTitle,
    ]) {
      expect(screen.queryByText(title)).toBeNull();
    }
  });

  it('says there is nothing to review and offers new words', async () => {
    vi.mocked(vocabularyService.getOverview).mockResolvedValue(overview(0, 12));
    show();
    await screen.findByText(text.task.learnTitle);
    screen.getByRole('button', { name: text.task.learnAction });
    // Only the main task offers it, not a second step.
    expect(screen.getAllByText(text.learnStep)).toHaveLength(1);
  });

  it('shows an error only in the block whose request failed', async () => {
    vi.mocked(progressService.getHeatmapData)
      .mockRejectedValueOnce(new Error('500'))
      .mockResolvedValue([]);
    show();
    await screen.findByText(text.activityFailed);
    await screen.findByRole('button', { name: text.task.reviewAction });

    fireEvent.click(screen.getAllByText(messages.Error.tryAgain)[0]);
    await screen.findByText(text.weekTitle);
    expect(screen.queryByText(text.activityFailed)).toBeNull();
  });

  it('shows one message when every request fails', async () => {
    const error = new Error('Network Error');
    vi.mocked(progressService.getDashboardData).mockRejectedValue(error);
    vi.mocked(progressService.getHeatmapData).mockRejectedValue(error);
    vi.mocked(vocabularyService.getOverview).mockRejectedValue(error);
    vi.mocked(vocabularyService.listFolders).mockRejectedValue(error);
    show();
    await screen.findByText(text.task.errorTitle);
    await vi.waitFor(() =>
      expect(screen.getAllByRole('button')).toHaveLength(1),
    );
    expect(screen.queryByText('0')).toBeNull();
  });

  it.each([
    ['Asia/Ho_Chi_Minh', 'Friday, December 25'],
    ['America/New_York', 'Thursday, December 24'],
  ])('shows the day of the account in %s', async (timeZone, day) => {
    vi.useFakeTimers({
      now: new Date('2026-12-24T18:00:00.000Z'),
      toFake: ['Date'],
    });
    const { user } = useAuthStore.getState();
    useAuthStore.setState({ user: user && { ...user, timeZone } });
    show();
    await screen.findByText(day);
  });
});
