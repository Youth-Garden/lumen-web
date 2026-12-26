import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';

import messages from '@/shared/i18n/messages/en.json';

import { DailyGoalDialog } from '../daily-goal-dialog';

vi.mock('../../hooks/use-progress-dashboard', () => ({
  useProgressDashboard: () => ({
    data: { dailyGoalMinutes: 15 },
  }),
  useUpdateProgressSettings: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}));

describe('DailyGoalDialog', () => {
  afterEach(cleanup);

  it('renders preset descriptions without ellipsis truncation copy', () => {
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <DailyGoalDialog isOpen onDismiss={vi.fn()} />
      </NextIntlClientProvider>,
    );

    expect(screen.getByText('Build memory reflexes')).toBeInTheDocument();
    expect(
      screen.getByText('Steady pace for busy learners'),
    ).toBeInTheDocument();
    expect(screen.getByText('Expand vocabulary quickly')).toBeInTheDocument();
    expect(screen.getByText('Conquer ambitious goals')).toBeInTheDocument();
  });
});
