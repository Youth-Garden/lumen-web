import { TooltipProvider } from '@lumen/uikit/components';
import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import enMessages from '@/shared/i18n/messages/en.json';
import viMessages from '@/shared/i18n/messages/vi.json';

import { SidebarNav } from '../sidebar-nav';

const { pathname } = vi.hoisted(() => ({ pathname: { value: '/' } }));

vi.mock('@/shared/i18n/routing', () => ({
  Link: (props: ComponentProps<'a'>) => <a {...props} />,
  usePathname: () => pathname.value,
}));

describe('SidebarNav', () => {
  afterEach(cleanup);

  it.each([
    ['en', enMessages, '/', 'Today'],
    ['en', enMessages, '/overview', 'Today'],
    ['en', enMessages, '/vocabulary/due', 'Vocabulary'],
    ['en', enMessages, '/settings', 'Settings'],
    ['vi', viMessages, '/', 'Hôm nay'],
    ['vi', viMessages, '/overview', 'Hôm nay'],
    ['vi', viMessages, '/vocabulary/due', 'Từ vựng'],
    ['vi', viMessages, '/settings', 'Cài đặt'],
  ])('marks one item in %s at %s', (locale, messages, path, name) => {
    pathname.value = path;
    render(
      <NextIntlClientProvider locale={locale} messages={messages}>
        <TooltipProvider>
          <SidebarNav />
        </TooltipProvider>
      </NextIntlClientProvider>,
    );
    const marked = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page');
    expect(marked.map((link) => link.textContent)).toEqual([name]);
  });
});
