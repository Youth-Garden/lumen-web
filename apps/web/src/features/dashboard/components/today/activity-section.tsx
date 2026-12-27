'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@lumen/uikit/components';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { useAuthStore } from '@/store/auth.store';

import { RECENT_PERIOD } from '../../constants';
import { useAccountTimeZone, useActivityHistory } from '../../hooks';
import type { ActivityPeriod } from '../../types';
import { buildActivityCalendar, getActivityYears } from '../../utils';
import { ActivityGrid } from './activity-grid';
import { BlockError } from './block-error';
import { ACTIVITY_CLASSES, ActivityGridSkeleton } from './today-skeleton';

export function ActivitySection({ today }: { today: Date }) {
  const t = useTranslations('Dashboard.Today');
  const createdAt = useAuthStore((state) => state.user?.createdAt);
  const timeZone = useAccountTimeZone();
  const [period, setPeriod] = useState<ActivityPeriod>(RECENT_PERIOD);
  const history = useActivityHistory(period, today);

  const options = [
    { value: RECENT_PERIOD, label: t('recentMonths') },
    ...getActivityYears(createdAt, today, timeZone).map((year) => ({
      value: String(year),
      label: String(year),
    })),
  ];

  const calendar = useMemo(
    () =>
      history.minutesByDate &&
      buildActivityCalendar(history.minutesByDate, period, today),
    [history.minutesByDate, period, today],
  );

  const handlePeriodChange = (value: string | null) =>
    setPeriod(value && value !== RECENT_PERIOD ? Number(value) : RECENT_PERIOD);

  return (
    <section aria-label={t('activityTitle')} className={ACTIVITY_CLASSES}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-foreground">
          {t('activityTitle')}
        </h2>
        <Select
          items={options}
          value={String(period)}
          onValueChange={handlePeriodChange}
        >
          <SelectTrigger aria-label={t('period')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" alignItemWithTrigger={false}>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {calendar ? (
        <ActivityGrid
          calendar={calendar}
          isFullYear={period !== RECENT_PERIOD}
        />
      ) : history.isError ? (
        <BlockError
          message={t('activityFailed')}
          onRetry={history.refetch}
          isRetrying={history.isFetching}
        />
      ) : (
        <ActivityGridSkeleton />
      )}
    </section>
  );
}
