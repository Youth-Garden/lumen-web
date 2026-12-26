import { PageHeader } from '@/shared/components/page-header';
import { NAVIGATION } from '@/shared/constants';
import { useAccess } from '@/shared/hooks';
import { getVisibleNavigation } from '@/shared/utils';
import { Navigate } from '@tanstack/react-router';
import { useTranslations } from 'use-intl';

export function HomePage() {
  const t = useTranslations('Shell');
  const { data: access } = useAccess();
  const [firstGroup] = getVisibleNavigation(
    NAVIGATION,
    access?.permissions ?? [],
  );

  if (firstGroup) return <Navigate to={firstGroup.items[0].path} replace />;
  return <PageHeader title={t('admin')} />;
}
