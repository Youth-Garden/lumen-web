import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { UserInfo } from '@/services/auth';

import { ProfileCard } from '../profile-card';

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock('../profile-form', () => ({
  ProfileForm: () => null,
}));

describe('ProfileCard', () => {
  it('should wrap long unbroken name and email inside the card without clipping', () => {
    const longName = 'A'.repeat(255);
    const longEmail = `${'b'.repeat(240)}@example.com`;
    const user: UserInfo = {
      id: 'user-1',
      email: longEmail,
      fullName: longName,
    };

    render(<ProfileCard user={user} />);

    const nameEl = screen.getByText(longName);
    const emailEl = screen.getByText(longEmail);

    expect(nameEl).toHaveClass('break-words');
    expect(emailEl).toHaveClass('break-words');
    expect(nameEl.parentElement).toHaveClass('min-w-0');
    expect(nameEl.parentElement).toHaveClass('flex-1');
  });
});
