'use client';

import { useTranslations } from 'next-intl';

import { useLocale } from '@/shared/hooks';
import { Button, Kbd } from '@lumen/uikit/components';

import type { LastReviewState } from '../types/study.types';
import {
  formatIntervalDays,
  formatIntervalSeconds,
} from '../utils/format-interval';

interface StudyStatusLineProps {
  lastReview: LastReviewState | null;
  noticeText: string | null;
  showShortcuts: boolean;
  isUndoing?: boolean;
  onUndo?: () => void;
}

export function StudyStatusLine({
  lastReview,
  noticeText,
  showShortcuts,
  isUndoing = false,
  onUndo,
}: StudyStatusLineProps) {
  const t = useTranslations('Vocabulary.Study');
  const locale = useLocale();

  const resolvedInterval =
    lastReview?.intervalDays !== null && lastReview?.intervalDays !== undefined
      ? formatIntervalDays(lastReview.intervalDays, locale)
      : lastReview?.intervalSeconds !== null &&
          lastReview?.intervalSeconds !== undefined
        ? formatIntervalSeconds(lastReview.intervalSeconds, locale)
        : null;

  return (
    <div
      aria-live="polite"
      className="w-full max-w-[500px] min-h-11 flex items-center justify-center gap-3 px-2 text-xs sm:text-sm text-muted-foreground"
    >
      {noticeText ? (
        <span className="text-center">{noticeText}</span>
      ) : lastReview ? (
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <span>
            <span className="font-semibold text-foreground">
              {lastReview.term}
            </span>
            {': '}
            {t(lastReview.ratingLabelKey)}
            {resolvedInterval ? `, ${resolvedInterval}` : ''}
          </span>
          {lastReview.canUndo && onUndo && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={isUndoing}
              onClick={onUndo}
              className="gap-1.5 text-primary-strong"
            >
              <span>{t('undo')}</span>
              {showShortcuts && <Kbd className="hidden md:inline-flex">Z</Kbd>}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
