import { ErrorView } from '@/shared/components/error-view';
import { NotFoundView } from '@/shared/components/not-found-view';
import { useApiErrorToasts, useFocusOnNavigation } from '@/shared/hooks';
import type { Permission } from '@/shared/enums';
import { getAccountId, useSessionStore } from '@/store';
import { Toaster } from '@lumen/uikit/components';
import { PortalRenderer } from '@lumen/uikit/portal';
import { createRootRoute, Outlet } from '@tanstack/react-router';
import { Fragment } from 'react';

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    /** What the person needs to open the screen. */
    permission?: Permission;
  }
}

function Root() {
  const accountId = useSessionStore((state) => getAccountId(state.accessToken));
  useApiErrorToasts();
  useFocusOnNavigation();

  return (
    <>
      {/* Text typed under one account must not be sent by another. */}
      <Fragment key={accountId}>
        <Outlet />
        <PortalRenderer />
      </Fragment>
      <Toaster />
    </>
  );
}

export const rootRoute = createRootRoute({
  component: Root,
  notFoundComponent: NotFoundView,
  errorComponent: ({ reset }) => <ErrorView onRetry={reset} />,
});
