'use client';

import { Button } from '@lumen/uikit/components';
import React from 'react';

export type StudyRatingSentiment = 'positive' | 'neutral' | 'negative';

export interface StudyRatingButtonProps extends Omit<
  React.ComponentProps<typeof Button>,
  'variant'
> {
  sentiment: StudyRatingSentiment;
  shortcut?: string;
}

const SENTIMENT_VARIANTS = {
  positive: 'success-soft',
  neutral: 'warning-soft',
  negative: 'destructive-soft',
} as const;

export function StudyRatingButton({
  sentiment,
  shortcut,
  children,
  ...props
}: StudyRatingButtonProps) {
  return (
    <Button variant={SENTIMENT_VARIANTS[sentiment]} {...props}>
      {typeof children === 'string' ? <span>{children}</span> : children}
      {shortcut && (
        <span className="hidden sm:inline text-xs font-normal ml-1">
          - {shortcut}
        </span>
      )}
    </Button>
  );
}
