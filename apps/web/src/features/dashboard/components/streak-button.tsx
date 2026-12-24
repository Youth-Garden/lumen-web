'use client';

import { Button, Skeleton } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { usePortal } from '@lumen/uikit/portal';
import { useTranslations } from 'next-intl';

import { useLocale } from '@/shared/hooks';

import { useProgressDashboard } from '../hooks';
import { StreakDialog } from './streak-dialog';

export function StreakButton() {
  const t = useTranslations('Dashboard.Streak');
  const locale = useLocale();
  const [presentStreakDialog] = usePortal(StreakDialog);
  const { data, isLoadingError } = useProgressDashboard();

  // An account that has never studied has no streak to show.
  if (data && !data.streak && !data.lastActivityDate) return null;

  const label = data
    ? t('open', { count: data.streak })
    : t(isLoadingError ? 'openFailed' : 'loading');

  return (
    <Button
      variant="ghost"
      aria-label={label}
      onClick={() => presentStreakDialog()}
    >
      <Icons name="flame" className="text-warning" />
      {data || isLoadingError ? (
        <span className="font-bold tabular-nums">
          {data ? new Intl.NumberFormat(locale).format(data.streak) : '–'}
        </span>
      ) : (
        <Skeleton className="h-4 w-3" />
      )}
    </Button>
  );
}
