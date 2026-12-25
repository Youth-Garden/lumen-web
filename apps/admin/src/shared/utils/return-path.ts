import { RouteEnum } from '@/shared/enums';

/** Only an address inside this app may be opened after signing in. */
export function getSafeReturnPath(value: string | undefined): string {
  const { origin } = window.location;
  if (!value?.startsWith('/') || !URL.canParse(value, origin)) {
    return RouteEnum.HOME;
  }

  const url = new URL(value, origin);
  const isInsideApp =
    url.origin === origin &&
    !url.pathname.startsWith('//') &&
    url.pathname !== RouteEnum.LOGIN;
  return isInsideApp
    ? `${url.pathname}${url.search}${url.hash}`
    : RouteEnum.HOME;
}
