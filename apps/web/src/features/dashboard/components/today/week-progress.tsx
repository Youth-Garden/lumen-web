'use client';

import { Icons } from '@lumen/uikit/icons';
import { cn } from '@lumen/uikit/utils';
import { useTranslations } from 'next-intl';

import { useLocale } from '@/shared/hooks';

import type { WeekDay, WeekDayStatus } from '../../types';
import { formatTrackerDayLabel } from '../../utils';

const STATUS_CLASSES: Record<WeekDayStatus, string> = {
  met: 'border-primary-strong bg-primary-strong text-background',
  frozen: 'border-info text-info',
  today: 'border-primary-strong',
  open: 'border-muted',
  upcoming: 'border-muted',
};

export function WeekProgress({ days }: { days: WeekDay[] }) {
  const t = useTranslations('Dashboard.Today');
  const locale = useLocale();
  const metDays = days.filter((day) => day.status === 'met').length;

  return (
    <section aria-label={t('weekTitle')}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-bold text-foreground">{t('weekTitle')}</h2>
        <span className="text-xs text-muted-foreground">
          {t('weekMet', { count: metDays })}
        </span>
      </div>
      <ul className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
        {days.map((day) => (
          <li
            key={day.dateStr}
            className={cn(
              'grid justify-items-center gap-1.5',
              day.status === 'upcoming' && 'opacity-45',
            )}
          >
            <span
              aria-hidden
              className={cn(
                'grid size-8 place-items-center rounded-full border-2',
                STATUS_CLASSES[day.status],
                day.isToday &&
                  'ring-2 ring-primary/30 ring-offset-2 ring-offset-background',
              )}
            >
              {day.status === 'met' && (
                <Icons name="check" className="size-4" />
              )}
              {day.status === 'frozen' && (
                <Icons name="snowflake" className="size-4" />
              )}
            </span>
            <span
              className={cn(
                'font-medium',
                day.isToday && 'font-bold text-foreground',
              )}
              aria-current={day.isToday ? 'date' : undefined}
            >
              {formatTrackerDayLabel(day.date, locale)}
            </span>
            <span
              className={cn(
                'whitespace-nowrap text-[11px] tabular-nums',
                day.status === 'met'
                  ? 'font-bold text-primary-strong'
                  : day.isToday
                    ? 'font-bold text-foreground'
                    : 'text-muted-foreground',
              )}
              title={t(`weekStatus.${day.status}`)}
            >
              {t('weekMinutes', { minutes: day.minutes })}
            </span>
            <span className="sr-only">{t(`weekStatus.${day.status}`)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
