import { createRouter } from '@tanstack/react-router';

import { homeRoute } from './routes/home';
import { loginRoute } from './routes/login';
import { mediaRoute } from './routes/media';
import { rootRoute } from './routes/root';
import { staffRoute } from './routes/staff';

const routeTree = rootRoute.addChildren([
  loginRoute,
  staffRoute.addChildren([homeRoute, mediaRoute]),
]);

export const createAppRouter = () => createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
