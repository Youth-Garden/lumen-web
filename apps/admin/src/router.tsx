import { createRouter } from '@tanstack/react-router';

import { homeRoute } from './routes/home';
import { loginRoute } from './routes/login';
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
  ]),
]);

export const createAppRouter = () => createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
