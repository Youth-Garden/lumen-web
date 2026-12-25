import { HomePage } from '@/features/shell/pages/home-page';
import { RouteEnum } from '@/shared/enums';
import { createRoute } from '@tanstack/react-router';

import { staffRoute } from './staff';

export const homeRoute = createRoute({
  getParentRoute: () => staffRoute,
  path: RouteEnum.HOME,
  component: HomePage,
});
