# Lumen Frontend Monorepo

The Lumen frontend is a monorepo managed by Turborepo and pnpm workspaces. It houses the learner web application, the admin application, and shared internal packages for the Lumen vocabulary platform.

## Workspace Layout

### Applications (`apps/`)

- `web` - The primary learner-facing web platform & PWA (Next.js 16, App Router, React 19). See `apps/web/README.md`.
- `admin` - The internal staff administration app (Vite, React 19, TanStack Router).

### Packages (`packages/`)

- `uikit` - Custom design system and shared UI components (Tailwind CSS v4, Base UI).
- `shared-api` - Centralized API bindings, Axios clients, and BaseResponse schemas.
- `hooks` - Shared React hooks library (`useKeyPress`, `useBreakpoint`, `useNetworkState`, `useLongPress`, `useCountdown`, `useContinuousRetry`, `useDocumentTitle`, `useFavicon`, `usePreferredLanguage`, etc.).
- `utils` - Generic helpers (timing, string formatting, i18n, date utilities).
- `eslint-config` - Centralized ESLint configuration.
- `typescript-config` - Shared `tsconfig.json` base configurations.

## Tooling & Testing

- Turborepo - build caching, task pipelines, and parallel execution.
- Vitest - Unit and React Hook testing (`pnpm test`) with `@testing-library/react` and `jsdom`. Test files live in dedicated `__tests__/` subfolders.
- pnpm workspaces - dependency and package linking (`workspace:*`).
- Prettier & ESLint - formatting and static analysis (`pnpm format:check` / `pnpm lint`).

## Getting Started

1. Install dependencies from the `frontend/` root (on Windows with deep paths, set `npm_config_virtual_store_dir_max_length=40` first):

```bash
pnpm install --frozen-lockfile
```

2. Build `@lumen/shared-api` before running type checks, tests, or dev servers:

```bash
pnpm --filter @lumen/shared-api build
```

3. Create the local environment files from the examples:

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/admin/.env.example apps/admin/.env.local
```

4. Run development, tests, lint, or builds:

```bash
pnpm run dev           # runs apps/web in development on port 3000
pnpm test              # runs all Vitest tests across web, admin, and packages
pnpm run build         # builds shared-api, web, and admin
pnpm run lint          # lints web and admin
pnpm run format:check  # checks Prettier formatting
```

Run app-specific commands directly:

```bash
pnpm --filter web dev
pnpm --filter @lumen/admin dev
pnpm --filter web exec tsc --noEmit
pnpm --filter @lumen/admin exec tsc --noEmit
```

## Notes

- The web and admin apps connect to the NestJS backend via `NEXT_PUBLIC_API_URL` / `VITE_API_URL` (default: `http://localhost:8080`).
- Authentication uses Bearer tokens returned in the response body (no auth cookies from the backend).
- Supports PWA installation (manifest only, no service worker), dark/light themes, and keyboard navigation shortcuts.
