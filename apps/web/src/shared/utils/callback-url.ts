import { CALLBACK_URL_PARAM, PUBLIC_ROUTES, RouteEnum } from '../constants';
import { Locale } from '../types/i18n';

const PARSE_BASE = 'http://callback.invalid';
const UNSAFE_PATH_PATTERN = /\/\/|[\\\u0000-\u001f\u007f]/;
const LOCALE_PREFIX_PATTERN = new RegExp(
  `^/(?:${Object.values(Locale).join('|')})(?=/|$)`,
);

function decodeAscii(value: string): string {
  const decoded = value.replace(/%([0-7][0-9a-f])/gi, (_match, hex: string) =>
    String.fromCharCode(parseInt(hex, 16)),
  );
  return decoded === value ? value : decodeAscii(decoded);
}

export function stripLocale(pathname: string): string {
  return pathname.replace(LOCALE_PREFIX_PATTERN, '') || '/';
}

export function isPublicPath(pathname: string): boolean {
  const path = stripLocale(pathname);
  return PUBLIC_ROUTES.some(
    (route) => path === route || path.startsWith(`${route}/`),
  );
}

export function getSafeCallbackUrl(callbackUrl: string | null): string {
  if (!callbackUrl?.startsWith('/') || !URL.canParse(callbackUrl, PARSE_BASE)) {
    return RouteEnum.DASHBOARD;
  }

  const { origin, pathname, search, hash } = new URL(callbackUrl, PARSE_BASE);
  const decodedPath = decodeAscii(pathname);
  // Dot segments and encoded separators can still collapse into "//host".
  if (
    origin !== PARSE_BASE ||
    UNSAFE_PATH_PATTERN.test(decodedPath) ||
    isPublicPath(decodedPath)
  ) {
    return RouteEnum.DASHBOARD;
  }

  return `${pathname}${search}${hash}`;
}

export function getLocalizedCallbackUrl(
  callbackUrl: string | null,
  locale: Locale,
): string {
  const { pathname, search, hash } = new URL(
    getSafeCallbackUrl(callbackUrl),
    PARSE_BASE,
  );
  return `/${locale}${stripLocale(pathname)}${search}${hash}`;
}

export function getLoginUrl(callbackUrl: string): string {
  return `${RouteEnum.LOGIN}?${new URLSearchParams({ [CALLBACK_URL_PARAM]: callbackUrl })}`;
}
