'use client';

import { useTranslations } from 'next-intl';

import { useProgressDashboard } from '../../hooks';
import { BlockError } from './block-error';
import { GoalProgress } from './goal-progress';
import { PathStep } from './path-step';
import { GoalSkeleton } from './today-skeleton';

export function GoalStep({ number }: { number: number }) {
  const t = useTranslations('Dashboard.Today');
  const { data, isLoadingError, isFetching, refetch } = useProgressDashboard();
  const isMet = Boolean(
    data && data.todayStudyMinutes >= data.dailyGoalMinutes,
  );

  return (
    <PathStep number={number} isDone={isMet}>
      {data ? (
        <GoalProgress
          minutes={data.todayStudyMinutes}
          goalMinutes={data.dailyGoalMinutes}
        />
      ) : isLoadingError ? (
        <BlockError
          message={t('goalFailed')}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : (
        <GoalSkeleton />
      )}
    </PathStep>
  );
}
