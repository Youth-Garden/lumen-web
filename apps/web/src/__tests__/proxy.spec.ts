// @vitest-environment node
import { NextRequest, NextResponse } from 'next/server';
import { describe, expect, it, vi } from 'vitest';
import proxy from '../proxy';

vi.mock('next-intl/middleware', () => ({
  default: () => () => NextResponse.next(),
}));

vi.mock('next-intl/navigation', () => ({ createNavigation: () => ({}) }));

function visit(path: string, cookies: Record<string, string> = {}) {
  const cookie = Object.entries(cookies)
    .map(([name, value]) => `${name}=${value}`)
    .join('; ');
  const response = proxy(
    new NextRequest(`http://localhost:3000${path}`, { headers: { cookie } }),
  );
  const location = response.headers.get('location');
  if (!location) return null;
  const { origin, pathname, searchParams } = new URL(location);
  return {
    origin,
    pathname,
    callbackUrl: searchParams.get('callbackUrl'),
  };
}

const origin = 'http://localhost:3000';
const chosenLanguage = { lumen_native_language: 'vi' };

describe('proxy', () => {
  it('should send guests to login with the full path and query when the page is private', () => {
    expect(
      visit('/vi/vocabulary/due?mode=quiz&page=2', chosenLanguage),
    ).toEqual({
      origin,
      pathname: '/login',
      callbackUrl: '/vi/vocabulary/due?mode=quiz&page=2',
    });
  });

  it('should keep the target through the welcome page when no language is chosen', () => {
    expect(visit('/vi/vocabulary/due?page=2')).toEqual({
      origin,
      pathname: '/welcome',
      callbackUrl: '/vi/vocabulary/due?page=2',
    });
    expect(visit('/login?callbackUrl=%2Fen%2Fsettings')).toEqual({
      origin,
      pathname: '/welcome',
      callbackUrl: '/en/settings',
    });
  });

  it.each(['/', '/vi', '/en'])(
    'should not add a callback when a guest opens %s',
    (path) => {
      expect(visit(path, chosenLanguage)).toEqual({
        origin,
        pathname: '/login',
        callbackUrl: null,
      });
    },
  );

  it('should send signed-in users to the dashboard when they open login', () => {
    expect(
      visit('/login?callbackUrl=//evil.com', {
        ...chosenLanguage,
        jwta: 'true',
      }),
    ).toEqual({ origin, pathname: '/', callbackUrl: null });
  });

  it('should not redirect when the page is public or the user is signed in', () => {
    expect(visit('/en/login', chosenLanguage)).toBeNull();
    expect(visit('/settings', { ...chosenLanguage, jwta: 'true' })).toBeNull();
  });
});
