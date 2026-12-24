'use client';

import { Button } from '@lumen/uikit/components';
import { useTranslations } from 'next-intl';

import { useVocabularyOverview } from '@/features/vocabulary/hooks';
import { useLocale } from '@/shared/hooks';

import { ActivitySection } from '../components/today/activity-section';
import { BlockError } from '../components/today/block-error';
import { GoalStep } from '../components/today/goal-step';
import { NextStep } from '../components/today/next-step';
import { PathStep } from '../components/today/path-step';
import { StarterPath } from '../components/today/starter-path';
import { TaskCard } from '../components/today/task-card';
import { TodaySide } from '../components/today/today-side';
import {
  ActivitySkeleton,
  RowSkeleton,
  SideSkeleton,
  TaskSkeleton,
} from '../components/today/today-skeleton';
import { TodayTask } from '../components/today/today-task';
import { useLearnNew, useProgressDashboard, useToday } from '../hooks';
import { resolveTodayTask } from '../utils';

export function TodayPage() {
  const t = useTranslations('Dashboard.Today');
  const locale = useLocale();
  const today = useToday();
  const overview = useVocabularyOverview();
  const progress = useProgressDashboard();
  const learnNew = useLearnNew();

  const stats = overview.data?.data;
  const dueCount = stats?.dueCount ?? 0;
  // With words due, the task does not depend on the folders.
  const isTaskReady =
    stats && (dueCount > 0 || learnNew.isLoaded || learnNew.isError);
  const kind = isTaskReady
    ? resolveTodayTask({
        dueCount,
        learnedCount: stats.totalLearnedWords,
        folder: learnNew.folder,
      })
    : undefined;
  const isEverythingDown =
    overview.isLoadingError && progress.isLoadingError && learnNew.isError;

  const retryAll = () => {
    void overview.refetch();
    void progress.refetch();
    learnNew.refetch();
  };

  const renderTask = () => {
    if (overview.isLoadingError) {
      return (
        <TaskCard
          isAlert
          title={t('task.errorTitle')}
          note={t('task.errorNote')}
          action={
            <Button
              size="lg"
              className="w-full md:w-auto"
              loading={overview.isFetching}
              onClick={
                isEverythingDown ? retryAll : () => void overview.refetch()
              }
            >
              {t('task.retry')}
            </Button>
          }
        />
      );
    }
    if (!kind) return <TaskSkeleton />;
    return (
      <TodayTask
        kind={kind}
        dueCount={dueCount}
        folder={learnNew.folder}
        place={learnNew.place}
        onLearn={learnNew.learn}
      />
    );
  };

  const renderNextStep = () => {
    if (learnNew.isError) {
      return (
        <BlockError
          message={t('foldersFailed')}
          onRetry={learnNew.refetch}
          isRetrying={learnNew.isFetching}
        />
      );
    }
    if (!learnNew.isLoaded) return <RowSkeleton />;
    return (
      <NextStep
        folder={learnNew.folder}
        topic={learnNew.topic}
        place={learnNew.place}
        onLearn={() => learnNew.learn()}
      />
    );
  };

  // Learning is already the main task when nothing is due.
  const hasNextStep = !kind || kind === 'review';

  const renderContent = () => {
    if (isEverythingDown) return renderTask();
    if (kind === 'start') return <StarterPath task={renderTask()} />;
    return (
      <div className="grid gap-7 md:gap-9 xl:grid-cols-[minmax(0,1fr)_300px] xl:grid-rows-[auto_1fr] xl:gap-x-14 xl:gap-y-5">
        <ol className="min-w-0">
          <PathStep
            number={1}
            isCurrent={kind !== 'done'}
            isDone={kind === 'done'}
          >
            {renderTask()}
          </PathStep>
          {hasNextStep && <PathStep number={2}>{renderNextStep()}</PathStep>}
          <GoalStep number={hasNextStep ? 3 : 2} />
        </ol>
        {today ? <TodaySide today={today} /> : <SideSkeleton />}
        {today ? <ActivitySection today={today} /> : <ActivitySkeleton />}
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-270 pb-8">
      <header className="mb-4 min-h-12">
        <h1 className="text-xl font-bold text-foreground">{t('title')}</h1>
        {today && (
          <p className="text-sm text-muted-foreground first-letter:uppercase">
            {new Intl.DateTimeFormat(locale, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            }).format(today)}
          </p>
        )}
      </header>
      {renderContent()}
    </div>
  );
}
