'use client';

import { Button } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { usePortal } from '@lumen/uikit/portal';
import { cn } from '@lumen/uikit/utils';
import { useTranslations } from 'next-intl';

import { DailyGoalDialog } from '../daily-goal-dialog';

interface GoalProgressProps {
  minutes: number;
  goalMinutes: number;
}

export function GoalProgress({ minutes, goalMinutes }: GoalProgressProps) {
  const t = useTranslations('Dashboard.Today');
  const [presentDailyGoalDialog] = usePortal(DailyGoalDialog);
  const isMet = minutes >= goalMinutes;
  const percent = Math.min(100, (minutes / goalMinutes) * 100);

  return (
    <section aria-label={t('goalTitle')}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-foreground">{t('goalTitle')}</h2>
        <Button
          variant="ghost"
          aria-label={t('changeGoal', { minutes, goal: goalMinutes })}
          onClick={() => presentDailyGoalDialog()}
        >
          <span className="tabular-nums">
            {t('goalMinutes', { minutes, goal: goalMinutes })}
          </span>
          <Icons name="edit" className="size-4 text-muted-foreground" />
        </Button>
      </div>
      <div
        role="progressbar"
        aria-label={t('goalTitle')}
        aria-valuemin={0}
        aria-valuemax={goalMinutes}
        aria-valuenow={Math.min(minutes, goalMinutes)}
        className="mt-1 h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            'h-full rounded-full',
            isMet ? 'bg-success' : 'bg-primary-strong',
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </section>
  );
}
