import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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

const renderDialog = () =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <DailyGoalDialog isOpen onDismiss={vi.fn()} />
    </NextIntlClientProvider>,
  );

describe('DailyGoalDialog', () => {
  afterEach(cleanup);

  it('renders preset descriptions without ellipsis truncation copy', () => {
    renderDialog();

    expect(screen.getByText('Build memory reflexes')).toBeInTheDocument();
    expect(
      screen.getByText('Steady pace for busy learners'),
    ).toBeInTheDocument();
    expect(screen.getByText('Expand vocabulary quickly')).toBeInTheDocument();
    expect(screen.getByText('Conquer ambitious goals')).toBeInTheDocument();
  });

  it('exposes a labelled radio group with one roving tab stop', () => {
    renderDialog();

    expect(
      screen.getByRole('radiogroup', { name: 'Set Daily Study Goal' }),
    ).toBeInTheDocument();
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(5);

    const fifteen = screen.getByRole('radio', { name: /^15 mins/i });
    expect(fifteen).toHaveAttribute('aria-checked', 'true');
    expect(fifteen).toHaveAttribute('tabindex', '0');
    expect(
      radios.filter((radio) => radio.getAttribute('tabindex') === '0'),
    ).toEqual([fifteen]);
  });

  it('selects and focuses goals with arrow, Home and End keys', () => {
    renderDialog();
    const fifteen = screen.getByRole('radio', { name: /^15 mins/i });
    const custom = screen.getByRole('radio', { name: /^Custom/i });
    fifteen.focus();

    fireEvent.keyDown(fifteen, { key: 'ArrowRight' });
    const thirty = screen.getByRole('radio', { name: /^30 mins/i });
    expect(thirty).toHaveAttribute('aria-checked', 'true');
    expect(thirty).toHaveAttribute('tabindex', '0');
    expect(thirty).toHaveFocus();

    fireEvent.keyDown(thirty, { key: 'End' });
    expect(custom).toHaveAttribute('aria-checked', 'true');
    expect(custom).toHaveAttribute('tabindex', '0');
    expect(custom).toHaveFocus();

    fireEvent.keyDown(custom, { key: 'Home' });
    expect(fifteen).toHaveAttribute('aria-checked', 'true');
    expect(fifteen).toHaveFocus();

    fireEvent.keyDown(fifteen, { key: 'ArrowLeft' });
    expect(custom).toHaveAttribute('aria-checked', 'true');
    expect(custom).toHaveFocus();
  });

  it('selects the custom goal and keeps its minute controls usable', () => {
    renderDialog();
    const custom = screen.getByRole('radio', { name: /^Custom/i });

    fireEvent.click(custom);
    expect(custom).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Increase minutes' }));
    expect(screen.getByRole('spinbutton')).toHaveValue(16);
    expect(custom).toHaveAttribute('aria-checked', 'true');
  });
});
