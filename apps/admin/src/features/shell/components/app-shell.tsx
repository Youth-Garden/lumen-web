import { ErrorView } from '@/shared/components/error-view';
import { NoAccessView } from '@/shared/components/no-access-view';
import { useAccess } from '@/shared/hooks';
import { Skeleton } from '@lumen/uikit/components';
import { Outlet, useMatches } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';

import { LostAccessNotice } from './lost-access-notice';
import { NoAdminAccess } from './no-admin-access';
import { ShellFrame } from './shell-frame';

export function AppShell() {
  const t = useTranslations('Shell');
  const { data: access, isPending, refetch } = useAccess();
  const { pathname, staticData } = useMatches({
    select: (matches) => matches[matches.length - 1],
  });
  const { permission } = staticData;
  const [openedPath, setOpenedPath] = useState<string>();

  if (isPending) {
    return (
      <div
        role="status"
        aria-label={t('loading')}
        className="flex h-dvh gap-6 bg-layout p-6"
      >
        <Skeleton className="hidden w-52 md:block" />
        <Skeleton className="flex-1" />
      </div>
    );
  }
  if (!access) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background">
        <ErrorView onRetry={refetch} />
      </main>
    );
  }

  const isStaff = access.permissions.length > 0;
  const isAllowed =
    isStaff && (!permission || access.permissions.includes(permission));
  if (isAllowed && openedPath !== pathname) setOpenedPath(pathname);

  // Losing a permission must not throw away what was typed on the open page.
  const isOpen = isAllowed || openedPath === pathname;
  if (!isOpen && !isStaff) return <NoAdminAccess />;

  return (
    <ShellFrame>
      {isOpen && !isAllowed && <LostAccessNotice permission={permission} />}
      {isOpen && <Outlet />}
      {!isOpen && permission && <NoAccessView permission={permission} />}
    </ShellFrame>
  );
}
