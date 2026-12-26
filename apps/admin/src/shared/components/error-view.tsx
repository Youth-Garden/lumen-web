import { usePageTitle } from '@/shared/hooks';
import { Button, EmptyState } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { useTranslations } from 'use-intl';

interface ErrorViewProps {
  onRetry: () => void;
}

export function ErrorView({ onRetry }: ErrorViewProps) {
  const t = useTranslations('Error');
  usePageTitle(t('loadFailedTitle'));

  return (
    <EmptyState
      role="alert"
      icon="alert-triangle"
      titleAs="h1"
      title={t('loadFailedTitle')}
      description={t('loadFailedDescription')}
      action={
        <Button variant="secondary" size="compact" onClick={onRetry}>
          <Icons name="refresh-cw" className="size-4" />
          {t('tryAgain')}
        </Button>
      }
    />
  );
}
