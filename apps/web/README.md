# Lumen Web (Learner-Facing App)

`apps/web` is the primary learner-facing application. It is a Next.js 16 project using the App Router, built with React 19 and Tailwind CSS v4.

## Overview

- Server-side rendering for public pages and client-side rendering for the authenticated dashboard.
- Internationalized with `next-intl` (locales: English `en`, Vietnamese `vi`).
- Installable as a Progressive Web App (PWA) via `src/app/manifest.ts` with no service worker.
- Theming via `next-themes` (light/dark) using CSS variables from `@lumen/uikit`.

## Authentication Flow (Passwordless)

The login page (`src/features/auth/pages/login-page.tsx`) supports two methods:

1. Google: `@react-oauth/google` `useGoogleLogin` sends the access token to `POST /api/iam/google-login`.
2. Email OTP: the user enters an email, the app calls `POST /api/iam/email-otp/send`, then enters the 6-digit code and calls `POST /api/iam/login`. The account is created automatically on first verification.

Tokens are returned in the response body and sent in the `Authorization: Bearer` header. On success, `useAuthStore` (Zustand) persists the session and the app redirects.

## Feature Areas

- Today (`/`, `/overview`): daily review task, daily goal, streak, and recent activity.
- Vocabulary (`/vocabulary`, `/vocabulary/folders`, `/vocabulary/due`): word folders, topics, due words, and spaced-repetition flashcard study sessions (FSRS).
- Settings (`/settings`): profile management, daily goal, streak freezes, language, and theme preferences.

## Project Structure

```
src/
  app/
    [locale]/
      (auth)/login/            # login page (email OTP + Google)
      (dashboard)/             # authenticated areas: overview, vocabulary, settings
      layout.tsx, page.tsx     # root locale layout + today page
    manifest.ts                # PWA manifest
  features/                    # feature modules: auth, dashboard, notification, settings, study, vocabulary
  services/                    # API service layer (auth, core, notification, progress, study, vocabulary)
  shared/                      # constants (routes, api endpoints), i18n messages, hooks, utils
  store/                       # Zustand stores (auth, preferences, ui)
  proxy.ts                     # locale negotiation + route protection
```

## Internationalization

Translation catalogs live in `src/shared/i18n/messages/{en,vi}.json`.

## Getting Started

From the `frontend/` workspace root:

```bash
pnpm install --frozen-lockfile
pnpm --filter @lumen/shared-api build
cp apps/web/.env.example apps/web/.env.local
pnpm --filter web dev
```

`NEXT_PUBLIC_API_URL` defaults to `http://localhost:8080` in `.env.example`, and the web dev server runs on port `3000`.

## Scripts (in `apps/web`)

- `pnpm dev` - Next.js dev server.
- `pnpm build` - production build.
- `pnpm start` - serve the production build.
- `pnpm lint` - ESLint.
- `pnpm test` - Vitest unit and component tests.
