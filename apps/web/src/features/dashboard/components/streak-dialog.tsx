'use client';

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@lumen/uikit/components';
import type { PortalProps } from '@lumen/uikit/portal';
import { useTranslations } from 'next-intl';

import { RouteEnum } from '@/shared/constants';
import { useRouter } from '@/shared/i18n/routing';

import { useProgressDashboard } from '../hooks';

export function StreakDialog({ isOpen, onDismiss }: PortalProps) {
  const t = useTranslations('Dashboard.Streak');
  const router = useRouter();
  const { data, isLoadingError } = useProgressDashboard();

  const openSettings = () => {
    onDismiss?.();
    router.push(RouteEnum.SETTINGS);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onDismiss?.()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>
        <div className="space-y-2 text-sm">
          <p className="flex items-baseline justify-between gap-4 text-foreground">
            <span>{t('freezesLeft')}</span>
            <span className="font-bold tabular-nums">
              {data?.streakFreezes ?? '–'}
            </span>
          </p>
          <p className="text-muted-foreground">
            {isLoadingError ? t('loadFailed') : t('freezeNote')}
          </p>
        </div>
        <Button variant="secondary" onClick={openSettings}>
          {t('openSettings')}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
