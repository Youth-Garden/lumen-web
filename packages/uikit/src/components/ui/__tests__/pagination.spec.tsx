import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Pagination } from '../pagination';

const labels = {
  navigation: 'Pagination',
  previous: 'Previous page',
  next: 'Next page',
  page: (page: number) => `Page ${page}`,
};

function renderPagination(page: number, totalPages: number) {
  const onPageChange = vi.fn();
  render(
    <Pagination
      page={page}
      totalPages={totalPages}
      onPageChange={onPageChange}
      labels={labels}
    />,
  );
  return onPageChange;
}

const pageNames = () =>
  screen.getAllByRole('button', { name: /^Page/ }).map((b) => b.textContent);

describe('Pagination', () => {
  it('should shorten the list when there are many pages', () => {
    renderPagination(70, 143);

    expect(screen.getByRole('navigation').textContent).toBe('1…697071…143');
    expect(screen.getByRole('button', { current: 'page' }).textContent).toBe(
      '70',
    );
  });

  it('should show a page instead of a gap when only one is skipped', () => {
    renderPagination(4, 6);

    expect(pageNames()).toEqual(['1', '2', '3', '4', '5', '6']);
  });

  it('should show one page when the list has a single page', () => {
    renderPagination(1, 1);

    expect(pageNames()).toEqual(['1']);
  });

  it('should report the chosen page when a button is pressed', () => {
    const onPageChange = renderPagination(2, 5);

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    fireEvent.click(screen.getByRole('button', { name: 'Page 5' }));

    expect(onPageChange.mock.calls).toEqual([[3], [1], [5]]);
  });

  it('should keep the focus and do nothing when there is no next page', () => {
    const onPageChange = renderPagination(5, 5);
    const next = screen.getByRole('button', { name: 'Next page' });

    next.focus();
    fireEvent.click(next);

    expect(onPageChange).not.toHaveBeenCalled();
    expect(next.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(next);
  });
});
