import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';

import en from '@/shared/i18n/messages/en.json';
import viMessages from '@/shared/i18n/messages/vi.json';

import { NotificationDropdown } from '../notification-dropdown';

const mockNotifications = vi.fn();

vi.mock('../../hooks/use-notification', () => ({
  useNotifications: () => ({ data: mockNotifications() }),
  useMarkAsRead: () => ({ mutate: vi.fn() }),
  useMarkAllAsRead: () => ({ mutate: vi.fn(), isPending: false }),
}));

describe('NotificationDropdown', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('should announce notifications with zero unread in English', () => {
    mockNotifications.mockReturnValue([]);

    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <NotificationDropdown />
      </NextIntlClientProvider>,
    );

    expect(
      screen.getByRole('button', { name: 'Notifications, no unread' }),
    ).toBeDefined();
  });

  it('should announce notifications with unread count in Vietnamese', () => {
    mockNotifications.mockReturnValue([
      {
        id: 'n1',
        title: 'Reminder',
        description: 'Time to review',
        isRead: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'n2',
        title: 'Reminder 2',
        description: 'Done',
        isRead: true,
        createdAt: new Date().toISOString(),
      },
    ]);

    render(
      <NextIntlClientProvider locale="vi" messages={viMessages}>
        <NotificationDropdown />
      </NextIntlClientProvider>,
    );

    expect(
      screen.getByRole('button', { name: 'Thông báo, 1 tin chưa đọc' }),
    ).toBeDefined();
  });
});
