import { LoginPage } from '@/features/auth/pages/login-page';
import { RouteEnum } from '@/shared/enums';
import { getSafeReturnPath } from '@/shared/utils';
import { useSessionStore } from '@/store';
import { createRoute, redirect } from '@tanstack/react-router';

import { rootRoute } from './root';

interface LoginSearch {
  /** Address to open after signing in. */
  redirect?: string;
}

export const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: RouteEnum.LOGIN,
  validateSearch: (search): LoginSearch =>
    typeof search.redirect === 'string' ? { redirect: search.redirect } : {},
  beforeLoad: ({ search }) => {
    if (useSessionStore.getState().accessToken) {
      throw redirect({ href: getSafeReturnPath(search.redirect) });
    }
  },
  component: LoginPage,
});
