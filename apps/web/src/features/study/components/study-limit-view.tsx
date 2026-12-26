'use client';

import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';

import {
  NewPausedReason,
  StudyQueueMode,
  type StudyQueueSummary,
} from '@/services/study';
import { Button } from '@lumen/uikit/components';

import {
  STUDY_MORE_NEW_LIMIT,
  STUDY_MORE_REVIEW_LIMIT,
} from '../constants/review';

export interface StudyMoreAction {
  mode: StudyQueueMode;
  limit: number;
  ignoreDailyLimits: boolean;
}

interface StudyLimitViewProps {
  summary: StudyQueueSummary;
  onDone: () => void;
  onStudyMore: (action: StudyMoreAction) => void;
  onOpenSettings: () => void;
}

export function StudyLimitView({
  summary,
  onDone,
  onStudyMore,
  onOpenSettings,
}: StudyLimitViewProps) {
  const t = useTranslations('Vocabulary.Study.Limits');
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const isNewOff = summary.newPerDay === 0 && summary.dueCount === 0;
  const isNewLimit = summary.newPausedReason === NewPausedReason.DAILY_LIMIT;
  const isReviewLimit = summary.isReviewLimitReached;
  const isBacklog =
    summary.newPausedReason === NewPausedReason.REVIEW_BACKLOG &&
    !isReviewLimit &&
    summary.dueCount > 0;
  const isBothDone = isNewLimit && isReviewLimit;

  const canStudyMore = summary.dueCount > 0 || summary.newCount > 0;
  const studyMoreAction: StudyMoreAction | null =
    summary.dueCount > 0
      ? {
          mode: StudyQueueMode.REVIEW,
          limit: STUDY_MORE_REVIEW_LIMIT,
          ignoreDailyLimits: true,
        }
      : summary.newCount > 0
        ? {
            mode: StudyQueueMode.NEW,
            limit: STUDY_MORE_NEW_LIMIT,
            ignoreDailyLimits: true,
          }
        : null;

  const studyMoreSubtext =
    summary.dueCount > 0
      ? t('studyMoreDueSubtext', {
          count: Math.min(STUDY_MORE_REVIEW_LIMIT, summary.dueCount),
        })
      : summary.newCount > 0
        ? t('studyMoreNewSubtext', {
            count: Math.min(STUDY_MORE_NEW_LIMIT, summary.newCount),
          })
        : null;

  let heading: string;
  let description: string;
  let primaryLabel: string;
  let onPrimary: () => void;
  let secondaryLabel: string | null = null;
  let secondarySubtext: string | null = null;
  let onSecondary: (() => void) | null = null;

  if (isNewOff) {
    heading = t('newOffHeading');
    description = t('newOffDesc');
    primaryLabel = t('changeLimit');
    onPrimary = onOpenSettings;
    if (canStudyMore && studyMoreAction) {
      secondaryLabel = t('studyMore');
      secondarySubtext = studyMoreSubtext;
      onSecondary = () => onStudyMore(studyMoreAction);
    }
  } else if (isBothDone) {
    heading = t('bothDoneHeading');
    description = t('bothDoneDesc');
    primaryLabel = t('done');
    onPrimary = onDone;
    if (canStudyMore && studyMoreAction) {
      secondaryLabel = t('studyMore');
      secondarySubtext = studyMoreSubtext;
      onSecondary = () => onStudyMore(studyMoreAction);
    }
  } else if (isNewLimit) {
    heading = t('newLimitHeading', { limit: summary.newPerDay });
    description = t('newLimitDesc');
    primaryLabel = t('done');
    onPrimary = onDone;
    if (canStudyMore && studyMoreAction) {
      secondaryLabel = t('studyMore');
      secondarySubtext = studyMoreSubtext;
      onSecondary = () => onStudyMore(studyMoreAction);
    }
  } else if (isReviewLimit) {
    heading = t('reviewLimitHeading', { limit: summary.reviewsPerDay });
    description =
      summary.dueCount > 0
        ? t('reviewLimitWithDueDesc', { count: summary.dueCount })
        : t('reviewLimitDesc');
    primaryLabel = t('done');
    onPrimary = onDone;
    if (canStudyMore && studyMoreAction) {
      secondaryLabel = t('studyMore');
      secondarySubtext = studyMoreSubtext;
      onSecondary = () => onStudyMore(studyMoreAction);
    }
  } else if (isBacklog) {
    heading = t('backlogHeading');
    description = t('backlogDesc', {
      due: summary.dueCount,
      limit: summary.reviewsPerDay,
    });
    primaryLabel = t('reviewDueWords');
    onPrimary = () =>
      onStudyMore({
        mode: StudyQueueMode.REVIEW,
        limit: STUDY_MORE_REVIEW_LIMIT,
        ignoreDailyLimits: false,
      });
    if (summary.newCount > 0) {
      secondaryLabel = t('studyNewAnyway');
      secondarySubtext = t('studyMoreNewSubtext', {
        count: Math.min(STUDY_MORE_NEW_LIMIT, summary.newCount),
      });
      onSecondary = () =>
        onStudyMore({
          mode: StudyQueueMode.NEW,
          limit: STUDY_MORE_NEW_LIMIT,
          ignoreDailyLimits: true,
        });
    }
  } else {
    heading = t('nothingDueHeading');
    description = t('nothingDueDesc');
    if (summary.newCount > 0) {
      primaryLabel = t('learnNewWords');
      onPrimary = () =>
        onStudyMore({
          mode: StudyQueueMode.NEW,
          limit: STUDY_MORE_NEW_LIMIT,
          ignoreDailyLimits: false,
        });
      secondaryLabel = t('reviewEarly');
      onSecondary = () =>
        onStudyMore({
          mode: StudyQueueMode.AHEAD,
          limit: STUDY_MORE_REVIEW_LIMIT,
          ignoreDailyLimits: true,
        });
    } else {
      primaryLabel = t('done');
      onPrimary = onDone;
      secondaryLabel = t('reviewEarly');
      onSecondary = () =>
        onStudyMore({
          mode: StudyQueueMode.AHEAD,
          limit: STUDY_MORE_REVIEW_LIMIT,
          ignoreDailyLimits: true,
        });
    }
  }

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center text-center px-4 py-8 space-y-5">
      <div className="space-y-2">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-xl sm:text-2xl font-bold text-foreground tracking-tight outline-none"
        >
          {heading}
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>

      <div className="w-full max-w-xs flex flex-col gap-3 pt-2">
        <Button type="button" size="lg" onClick={onPrimary} className="w-full">
          {primaryLabel}
        </Button>

        {secondaryLabel && onSecondary && (
          <div className="flex flex-col items-center gap-1">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={onSecondary}
              className="w-full"
            >
              {secondaryLabel}
            </Button>
            {secondarySubtext && (
              <span className="text-xs text-muted-foreground">
                {secondarySubtext}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
