'use client';

import { cn } from '@lumen/uikit/utils';
import { useTranslations } from 'next-intl';

import type { VocabularyOverview } from '@/services/vocabulary';

import { LEVEL_COLOR_CLASSES } from '../../constants';

type MemorySummaryProps = Pick<
  VocabularyOverview,
  'totalLearnedWords' | 'memoryLevels'
>;

const LEVELS = [1, 2, 3, 4, 5] as const;

export function MemorySummary({
  totalLearnedWords,
  memoryLevels,
}: MemorySummaryProps) {
  const t = useTranslations('Dashboard.Today');
  const tMastery = useTranslations('Vocabulary.Mastery');

  const rows = LEVELS.map((level, index) => ({
    level,
    label: tMastery(`stageLevel${level}`),
    colorClass: LEVEL_COLOR_CLASSES[index],
    count: memoryLevels
      .filter((item) => Math.min(item.level, LEVELS.length) === level)
      .reduce((sum, item) => sum + item.count, 0),
  }));

  return (
    <section aria-label={t('memoryTitle')}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-bold text-foreground">
          {t('memoryTitle')}
        </h2>
        <span className="text-xs text-muted-foreground tabular-nums">
          {t('learnedWords', { count: totalLearnedWords })}
        </span>
      </div>
      <div
        aria-hidden
        className="mb-3 flex h-3 gap-0.5 overflow-hidden rounded-full"
      >
        {rows
          .filter((row) => row.count > 0)
          .map((row) => (
            <span
              key={row.level}
              className={cn('min-w-1 rounded-xs', row.colorClass)}
              style={{ flexGrow: row.count }}
            />
          ))}
      </div>
      <ul className="grid gap-1.5 text-sm text-foreground">
        {rows.map((row) => (
          <li key={row.level} className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn('size-2.5 rounded-xs', row.colorClass)}
            />
            <span className="flex-1">{row.label}</span>
            <span className="font-bold tabular-nums">{row.count}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
