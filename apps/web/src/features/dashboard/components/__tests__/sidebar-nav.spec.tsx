import { TooltipProvider } from '@lumen/uikit/components';
import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import messages from '@/shared/i18n/messages/en.json';

import { SidebarNav } from '../sidebar-nav';

const { pathname } = vi.hoisted(() => ({ pathname: { value: '/' } }));

vi.mock('@/shared/i18n/routing', () => ({
  Link: (props: ComponentProps<'a'>) => <a {...props} />,
  usePathname: () => pathname.value,
}));

describe('SidebarNav', () => {
  afterEach(cleanup);

  it.each([
    ['/', 'Today'],
    ['/overview', 'Today'],
    ['/vocabulary/due', 'Vocabulary'],
    ['/settings', 'Settings'],
  ])('marks one item at %s', (path, name) => {
    pathname.value = path;
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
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
