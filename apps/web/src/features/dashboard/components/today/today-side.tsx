'use client';

import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { useVocabularyOverview } from '@/features/vocabulary/hooks';

import { RECENT_PERIOD } from '../../constants';
import {
  useAccountTimeZone,
  useActivityHistory,
  useProgressDashboard,
} from '../../hooks';
import { buildWeek } from '../../utils';
import { BlockError } from './block-error';
import { MemorySummary } from './memory-summary';
import { MemorySkeleton, SIDE_CLASSES, WeekSkeleton } from './today-skeleton';
import { WeekProgress } from './week-progress';

export function TodaySide({ today }: { today: Date }) {
  const t = useTranslations('Dashboard.Today');
  const timeZone = useAccountTimeZone();
  const progress = useProgressDashboard();
  const history = useActivityHistory(RECENT_PERIOD, today);
  const overview = useVocabularyOverview();
  const memory = overview.data?.data;

  const week = useMemo(
    () =>
      progress.data &&
      history.minutesByDate &&
      buildWeek({
        minutesByDate: history.minutesByDate,
        todayMinutes: progress.data.todayStudyMinutes,
        dailyGoalMinutes: progress.data.dailyGoalMinutes,
        goalHistories: progress.data.goalHistories,
        frozenDates: progress.data.frozenDates,
        today,
        timeZone,
      }),
    [progress.data, history.minutesByDate, today, timeZone],
  );

  const retryWeek = () => {
    if (!progress.data) void progress.refetch();
    if (!history.minutesByDate) history.refetch();
  };

  return (
    <div className={SIDE_CLASSES}>
      {week ? (
        <WeekProgress days={week} />
      ) : progress.isLoadingError || history.isError ? (
        <BlockError
          message={t('weekFailed')}
          onRetry={retryWeek}
          isRetrying={progress.isFetching || history.isFetching}
        />
      ) : (
        <WeekSkeleton />
      )}
      {memory ? (
        <MemorySummary
          totalLearnedWords={memory.totalLearnedWords}
          memoryLevels={memory.memoryLevels}
        />
      ) : overview.isLoadingError ? (
        <BlockError
          message={t('memoryFailed')}
          onRetry={() => void overview.refetch()}
          isRetrying={overview.isFetching}
        />
      ) : (
        <MemorySkeleton />
      )}
    </div>
  );
}
