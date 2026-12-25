import type { Permission } from '@/shared/enums';
import { RouteEnum } from '@/shared/enums';
import { usePageTitle, usePermissionName } from '@/shared/hooks';
import { buttonVariants, EmptyState } from '@lumen/uikit/components';
import { Link } from '@tanstack/react-router';
import { useTranslations } from 'use-intl';

interface NoAccessViewProps {
  permission: Permission;
}

export function NoAccessView({ permission }: NoAccessViewProps) {
  const t = useTranslations('NoAccess');
  const getPermissionName = usePermissionName();
  usePageTitle(t('title'));

  return (
    <EmptyState
      icon="lock"
      titleAs="h1"
      title={t('title')}
      description={t('description', {
        permission: getPermissionName(permission),
      })}
      action={
        <Link
          to={RouteEnum.HOME}
          className={buttonVariants({ variant: 'secondary', size: 'compact' })}
        >
          {t('backToAdmin')}
        </Link>
      }
    />
  );
}
