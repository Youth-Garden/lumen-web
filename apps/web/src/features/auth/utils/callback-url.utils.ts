import { RouteEnum } from '@/shared/constants';

const PARSE_BASE = 'http://callback.invalid';
const UNSAFE_PATH_PATTERN = /\/\/|[\\\u0000-\u001f\u007f]/;

function decodeAscii(value: string): string {
  const decoded = value.replace(/%([0-7][0-9a-f])/gi, (_match, hex: string) =>
    String.fromCharCode(parseInt(hex, 16)),
  );
  return decoded === value ? value : decodeAscii(decoded);
}

export function getSafeCallbackUrl(callbackUrl: string | null): string {
  if (!callbackUrl?.startsWith('/') || !URL.canParse(callbackUrl, PARSE_BASE)) {
    return RouteEnum.DASHBOARD;
  }

  const { origin, pathname, search, hash } = new URL(callbackUrl, PARSE_BASE);
  // Dot segments and encoded separators can still collapse into "//host".
  if (
    origin !== PARSE_BASE ||
    UNSAFE_PATH_PATTERN.test(decodeAscii(pathname))
  ) {
    return RouteEnum.DASHBOARD;
  }

  return `${pathname}${search}${hash}`;
}
