import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import {
  CALLBACK_URL_PARAM,
  JWT_ACCESS_TOKEN_KEY,
  NATIVE_LANGUAGE_STORAGE_KEY,
  PUBLIC_ROUTES,
  RouteEnum,
} from './shared/constants';
import { routing } from './shared/i18n/routing';

const intlMiddleware = createMiddleware(routing);

export default function proxy(req: NextRequest) {
  const token = req.cookies.get(JWT_ACCESS_TOKEN_KEY)?.value;
  const nativeLanguage = req.cookies.get(NATIVE_LANGUAGE_STORAGE_KEY)?.value;
  const path = req.nextUrl.pathname;

  let normalizedPath = path;
  for (const locale of routing.locales) {
    if (path.startsWith(`/${locale}/`) || path === `/${locale}`) {
      normalizedPath = path.substring(locale.length + 1) || '/';
      break;
    }
  }

  const isPublic = PUBLIC_ROUTES.some((route) =>
    normalizedPath.startsWith(route),
  );
  const callbackUrl = isPublic
    ? req.nextUrl.searchParams.get(CALLBACK_URL_PARAM)
    : `${path}${req.nextUrl.search}`;
  const redirectWithCallback = (route: RouteEnum) => {
    const target = new URL(route, req.url);
    if (callbackUrl && normalizedPath !== RouteEnum.DASHBOARD) {
      target.searchParams.set(CALLBACK_URL_PARAM, callbackUrl);
    }
    return NextResponse.redirect(target);
  };

  const isOnboarding = normalizedPath === RouteEnum.WELCOME;

  if (!token && !nativeLanguage && !isOnboarding) {
    return redirectWithCallback(RouteEnum.WELCOME);
  }

  if (token && (isOnboarding || normalizedPath.startsWith(RouteEnum.LOGIN))) {
    return NextResponse.redirect(new URL(RouteEnum.DASHBOARD, req.url));
  }

  if (!isPublic && !token) {
    return redirectWithCallback(RouteEnum.LOGIN);
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
