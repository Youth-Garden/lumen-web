'use client';

import { Button, Skeleton } from '@lumen/uikit/components';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { toast } from 'sonner';

import { useProgressDashboard } from '@/features/dashboard/hooks/use-progress-dashboard';

import { MAX_STREAK_FREEZES, STREAK_FREEZE_COST } from '../constants';
import { useBuyStreakFreeze } from '../hooks';
import { getStreakFreezeBlockReason } from '../utils/streak-freeze.utils';

export function StreakFreezePurchase() {
  const t = useTranslations('Settings.streakFreeze');
  const hintId = useId();
  const { data, isError, isFetching, refetch } = useProgressDashboard();
  const { mutate: buyStreakFreeze, isPending } = useBuyStreakFreeze();

  if (!data && isError) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{t('loadFailed')}</p>
        <Button
          variant="outline"
          size="sm"
          loading={isFetching}
          onClick={() => void refetch()}
        >
          {t('retry')}
        </Button>
      </div>
    );
  }

  if (!data) return <Skeleton className="h-10 w-full" />;

  const blockReason = getStreakFreezeBlockReason(data);

  const handleBuy = () =>
    buyStreakFreeze(undefined, {
      onSuccess: () => toast.success(t('buySuccess')),
    });

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-0.5">
        <p className="text-sm font-medium text-foreground">
          {t('balance', { points: data.totalPoints })}
        </p>
        <p id={hintId} className="text-xs text-muted-foreground">
          {blockReason
            ? t(blockReason, {
                max: MAX_STREAK_FREEZES,
                missing: STREAK_FREEZE_COST - data.totalPoints,
              })
            : t('buyHint')}
        </p>
      </div>
      <Button
        size="sm"
        disabled={blockReason !== null}
        loading={isPending}
        aria-describedby={hintId}
        onClick={handleBuy}
      >
        {t('buy', { cost: STREAK_FREEZE_COST })}
      </Button>
    </div>
  );
}
