import { createRouter } from '@tanstack/react-router';

import { auditRoute, rolesRoute, staffListRoute } from './routes/access';
import { homeRoute } from './routes/home';
import { loginRoute } from './routes/login';
import { materialDetailRoute, materialsRoute } from './routes/materials';
import { mediaRoute } from './routes/media';
import { rootRoute } from './routes/root';
import { staffRoute } from './routes/staff';
import {
  vocabularyDetailRoute,
  vocabularyNewRoute,
  vocabularyRoute,
} from './routes/vocabulary';

const routeTree = rootRoute.addChildren([
  loginRoute,
  staffRoute.addChildren([
    homeRoute,
    vocabularyRoute,
    vocabularyNewRoute,
    vocabularyDetailRoute,
    mediaRoute,
    materialsRoute,
    materialDetailRoute,
    rolesRoute,
    staffListRoute,
    auditRoute,
  ]),
]);

export const createAppRouter = () => createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
