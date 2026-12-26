'use client';

import { useTranslations } from 'next-intl';

import { cn } from '@lumen/uikit/utils';
import { Button } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

interface LoadErrorStateProps {
  onRetry: () => void;
  className?: string;
}

/** Shown in place of a list that could not be loaded; for a whole page use ErrorView. */
export function LoadErrorState({ onRetry, className }: LoadErrorStateProps) {
  const t = useTranslations('Error');

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-4 px-4 py-12 text-center',
        className,
      )}
    >
      <div className="space-y-1">
        <p className="font-semibold text-foreground">{t('loadFailedTitle')}</p>
        <p className="text-sm text-muted-foreground">
          {t('loadFailedDescription')}
        </p>
      </div>
      <Button variant="outline" onClick={onRetry}>
        <Icons name="refresh-cw" />
        <span>{t('tryAgain')}</span>
      </Button>
    </div>
  );
}
