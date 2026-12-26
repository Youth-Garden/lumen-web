'use client';

import { Button, Kbd } from '@lumen/uikit/components';
import { cn } from '@lumen/uikit/utils';
import React from 'react';

export type StudyRatingSentiment = 'positive' | 'neutral' | 'negative' | 'info';

export interface StudyRatingButtonProps extends Omit<
  React.ComponentProps<typeof Button>,
  'variant'
> {
  sentiment: StudyRatingSentiment;
  shortcutKey?: string;
  intervalText?: string | null;
  reserveIntervalSpace?: boolean;
}

const SENTIMENT_VARIANTS = {
  positive: 'success-soft',
  neutral: 'warning-soft',
  negative: 'destructive-soft',
  info: 'info-soft',
} as const;

export const StudyRatingButton = React.forwardRef<
  HTMLButtonElement,
  StudyRatingButtonProps
>(function StudyRatingButton(
  {
    sentiment,
    shortcutKey,
    intervalText,
    reserveIntervalSpace = false,
    className,
    children,
    ...props
  },
  ref,
) {
  return (
    <Button
      ref={ref}
      type="button"
      variant={SENTIMENT_VARIANTS[sentiment]}
      className={cn(
        'flex-col gap-0.5 min-h-14 py-2 px-2 sm:px-3',
        className,
      )}
      {...props}
    >
      <span className="inline-flex items-center justify-center gap-1.5 text-sm sm:text-base font-semibold leading-tight">
        {shortcutKey && (
          <Kbd className="hidden md:inline-flex">{shortcutKey}</Kbd>
        )}
        <span>{children}</span>
      </span>
      {(intervalText || reserveIntervalSpace) && (
        <span className="text-xs font-normal leading-tight min-h-4">
          {intervalText ?? '\u00A0'}
        </span>
      )}
    </Button>
  );
});
