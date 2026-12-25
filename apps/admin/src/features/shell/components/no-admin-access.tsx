import { useLogout } from '@/features/auth/hooks';
import { usePageTitle } from '@/shared/hooks';
import { Button, EmptyState } from '@lumen/uikit/components';
import { useTranslations } from 'use-intl';

export function NoAdminAccess() {
  const t = useTranslations('Shell');
  const { logout, isPending } = useLogout();
  usePageTitle(t('admin'));

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background">
      <EmptyState
        icon="lock"
        titleAs="h1"
        title={t('noAdminAccess')}
        action={
          <Button size="compact" loading={isPending} onClick={() => logout()}>
            {t('signOut')}
          </Button>
        }
      />
    </main>
  );
}
