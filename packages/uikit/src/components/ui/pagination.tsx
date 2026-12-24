import * as React from 'react';

import { Icons } from '@lumen/uikit/icons';
import { cn } from '@lumen/uikit/utils';
import { Button, IconButton } from './button';

const GAP = 'gap';

export interface PaginationLabels {
  navigation: string;
  previous: string;
  next: string;
  page: (page: number) => string;
}

export interface PaginationProps extends React.ComponentProps<'nav'> {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  labels: PaginationLabels;
}

/** First page, last page and the neighbours of the current one. */
function getPageItems(page: number, totalPages: number) {
  const pages = [1, page - 1, page, page + 1, totalPages].filter(
    (item, index, all) =>
      item >= 1 && item <= totalPages && all.indexOf(item) === index,
  );

  return pages.flatMap((item, index) => {
    const skipped = item - (pages[index - 1] ?? 0) - 1;
    if (skipped === 1) return [item - 1, item];
    return skipped > 1 ? [GAP, item] : [item];
  });
}

function Pagination({
  page,
  totalPages,
  onPageChange,
  labels,
  className,
  ...props
}: PaginationProps) {
  const renderStep = (
    target: number,
    label: string,
    icon: 'chevron-left' | 'chevron-right',
  ) => {
    const isUnavailable = target < 1 || target > totalPages;

    // `disabled` would drop the keyboard focus on reaching the last page.
    return (
      <IconButton
        type="button"
        size="icon-compact"
        aria-label={label}
        aria-disabled={isUnavailable}
        className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        onClick={() => !isUnavailable && onPageChange(target)}
      >
        <Icons name={icon} className="size-4" />
      </IconButton>
    );
  };

  return (
    <nav
      data-slot="pagination"
      aria-label={labels.navigation}
      className={cn('flex items-center gap-0.5', className)}
      {...props}
    >
      {renderStep(page - 1, labels.previous, 'chevron-left')}
      {getPageItems(page, totalPages).map((item, index) =>
        typeof item === 'number' ? (
          <Button
            key={item}
            type="button"
            variant={item === page ? 'default' : 'ghost'}
            size="compact"
            aria-label={labels.page(item)}
            aria-current={item === page ? 'page' : undefined}
            className="hidden tabular-nums md:inline-flex"
            onClick={() => item !== page && onPageChange(item)}
          >
            {item}
          </Button>
        ) : (
          <span
            key={`${GAP}-${index}`}
            aria-hidden="true"
            className="hidden px-1 text-muted-foreground md:inline"
          >
            …
          </span>
        ),
      )}
      {renderStep(page + 1, labels.next, 'chevron-right')}
    </nav>
  );
}

export { Pagination };
