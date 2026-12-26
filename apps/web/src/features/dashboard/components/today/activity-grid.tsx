'use client';

import { cn } from '@lumen/uikit/utils';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import { useLocale } from '@/shared/hooks';

import { LEVEL_COLOR_CLASSES } from '../../constants';
import type { ActivityCalendarData, ActivityDay } from '../../types';

interface ActivityGridProps {
  calendar: ActivityCalendarData;
  /** A full year is wider than the column and scrolls in its own area. */
  isFullYear: boolean;
}

export function ActivityGrid({ calendar, isFullYear }: ActivityGridProps) {
  const t = useTranslations('Dashboard.Today');
  const locale = useLocale();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { weeks, months, activeDays, totalMinutes } = calendar;
  const columns = `repeat(${weeks.length}, minmax(0, 1fr))`;

  useEffect(() => {
    const area = scrollRef.current;
    if (area) area.scrollLeft = area.scrollWidth;
  }, [calendar]);

  const dayFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'short' });
  const describe = (day: ActivityDay) =>
    t('dayMinutes', { date: dayFormat.format(day.date), minutes: day.minutes });

  return (
    <div
      ref={scrollRef}
      role="group"
      aria-label={t('activityTitle')}
      tabIndex={isFullYear ? 0 : undefined}
      className="overflow-x-auto p-0.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className={cn(isFullYear && 'min-w-155')}>
        <div
          role="img"
          aria-label={t('activitySummary', {
            days: activeDays,
            minutes: totalMinutes,
          })}
          className="grid gap-0.75"
          style={{ gridTemplateColumns: columns }}
        >
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid gap-0.75">
              {week.map((day, dayIndex) => (
                <span
                  key={dayIndex}
                  title={day ? describe(day) : undefined}
                  className={cn(
                    'aspect-square rounded-xs',
                    day &&
                      (day.level > 0
                        ? LEVEL_COLOR_CLASSES[day.level - 1]
                        : 'bg-muted/60'),
                  )}
                />
              ))}
            </div>
          ))}
        </div>
        <div
          aria-hidden
          className="mt-1.5 grid text-xs whitespace-nowrap text-muted-foreground"
          style={{ gridTemplateColumns: columns }}
        >
          {months
            // A label needs about three weeks of room before the next one.
            .filter(
              (month, index) =>
                (months[index + 1]?.weekIndex ?? weeks.length) -
                  month.weekIndex >=
                3,
            )
            .map((month) => (
              <span
                key={month.weekIndex}
                className="w-0"
                style={{ gridColumnStart: month.weekIndex + 1 }}
              >
                {monthFormat.format(month.date)}
              </span>
            ))}
        </div>
      </div>
    </div>
  );
}
