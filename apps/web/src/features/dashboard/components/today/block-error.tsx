'use client';

import { Button } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { useTranslations } from 'next-intl';

interface BlockErrorProps {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
}

export function BlockError({ message, onRetry, isRetrying }: BlockErrorProps) {
  const t = useTranslations('Error');

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground"
    >
      <p>{message}</p>
      <Button variant="secondary" loading={isRetrying} onClick={onRetry}>
        <Icons name="refresh-cw" className="size-4" />
        <span>{t('tryAgain')}</span>
      </Button>
    </div>
  );
}
