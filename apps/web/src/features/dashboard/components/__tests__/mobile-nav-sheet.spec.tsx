import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { MobileNavSheet } from '../mobile-nav-sheet';

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
vi.mock('@/shared/i18n/routing', () => ({
  Link: ({ onClick, ...props }: ComponentProps<'a'>) => (
    <a
      {...props}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
    />
  ),
  usePathname: () => '/vocabulary/folders/1',
}));

const renderSheet = () => {
  const opener = document.createElement('button');
  document.body.append(opener);
  opener.focus();
  const onDismiss = vi.fn();
  const view = render(
    <MobileNavSheet isOpen onDismiss={onDismiss} data={{ opener }} />,
  );
  return { ...view, opener, onDismiss };
};

describe('MobileNavSheet', () => {
  it('should mark only the current section', () => {
    renderSheet();

    const current = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current.map((link) => link.textContent)).toEqual(['vocabulary']);
  });

  it('should move focus into the menu and give it back on close', () => {
    const { opener, unmount } = renderSheet();

    expect(document.activeElement?.tagName).toBe('A');
    unmount();
    expect(document.activeElement).toBe(opener);
  });

  it('should close after choosing an item', () => {
    const { onDismiss } = renderSheet();

    fireEvent.click(screen.getByRole('link', { name: 'settings' }));

    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
