import { AppShell } from '@/features/shell/components/app-shell';
import { RouteEnum } from '@/shared/enums';
import { useSessionStore } from '@/store';
import { createRoute, redirect } from '@tanstack/react-router';

import { rootRoute } from './root';

/** Parent of every screen that needs a signed-in person. */
export const staffRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'staff',
  beforeLoad: ({ location }) => {
    if (useSessionStore.getState().accessToken) return;
    throw redirect({
      to: RouteEnum.LOGIN,
      search:
        location.href === RouteEnum.HOME ? {} : { redirect: location.href },
    });
  },
  component: AppShell,
});
