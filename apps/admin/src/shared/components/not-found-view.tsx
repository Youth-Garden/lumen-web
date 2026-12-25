import { RouteEnum } from '@/shared/enums';
import { usePageTitle } from '@/shared/hooks';
import { buttonVariants, EmptyState } from '@lumen/uikit/components';
import { Link } from '@tanstack/react-router';
import { useTranslations } from 'use-intl';

export function NotFoundView() {
  const t = useTranslations('NotFound');
  usePageTitle(t('title'));

  return (
    <EmptyState
      icon="search"
      titleAs="h1"
      title={t('title')}
      description={t('subtitle')}
      action={
        <Link
          to={RouteEnum.HOME}
          className={buttonVariants({ variant: 'secondary', size: 'compact' })}
        >
          {t('backHome')}
        </Link>
      }
    />
  );
}
