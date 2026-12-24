import { RouteEnum } from '@/shared/constants';
import { describe, expect, it } from 'vitest';
import { Locale } from '../../types/i18n';
import {
  getLocalizedCallbackUrl,
  getLoginUrl,
  getSafeCallbackUrl,
} from '../callback-url';

describe('getSafeCallbackUrl', () => {
  it.each([
    '/vocabulary/due',
    '/vi/vocabulary/due',
    '/en/vocabulary/folders?sort=name&page=2',
    '/vocabulary/due?next=https%3A%2F%2Fexample.com&q=100%25',
    '/vocabulary/folders/1/topics/Food%20%2F%20Drink',
    '/vocabulary/folders/1/topics/%C4%90%E1%BB%93%20%C4%83n',
    '/settings#audio',
    '/login-help',
  ])('should keep %s when it is a path inside the app', (callbackUrl) => {
    expect(getSafeCallbackUrl(callbackUrl)).toBe(callbackUrl);
  });

  it.each([
    null,
    '',
    'https://evil.com',
    'evil.com',
    '//evil.com',
    '///evil.com',
    '/\\evil.com',
    '/\\\\evil.com',
    '\\\\evil.com',
    '/\t/evil.com',
    '/\n/evil.com',
    ' //evil.com',
    '/.//evil.com',
    '/a/..//evil.com',
    '/vi//evil.com',
    '/en/\\evil.com',
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    'java\nscript:alert(1)',
    'data:text/html,x',
    'https%3A%2F%2Fevil.com',
    '%2F%2Fevil.com',
    'javascript%3Aalert(1)',
    '/%2Fevil.com',
    '/%2fevil.com',
    '/%5Cevil.com',
    '/%252Fevil.com',
    '/%25252Fevil.com',
    '/%09/evil.com',
    '/%252Fevil.com%',
    '/vi/%2Fevil.com',
    '/%2e%2F%2Fevil.com',
    '/login',
    '/en/login?callbackUrl=/settings',
    '/vi/welcome',
    '/%6Cogin',
  ])('should fall back to the dashboard when given %j', (callbackUrl) => {
    expect(getSafeCallbackUrl(callbackUrl)).toBe(RouteEnum.DASHBOARD);
  });
});

describe('getLocalizedCallbackUrl', () => {
  it.each([
    ['/vi/vocabulary/due?x=1', Locale.EN, '/en/vocabulary/due?x=1'],
    ['/vocabulary/due?x=1', Locale.EN, '/en/vocabulary/due?x=1'],
    ['/en/settings#audio', Locale.VI, '/vi/settings#audio'],
    ['/vietnam', Locale.VI, '/vi/vietnam'],
    ['//evil.com', Locale.EN, '/en/'],
  ])('should turn %s into the %s page', (callbackUrl, locale, expected) => {
    expect(getLocalizedCallbackUrl(callbackUrl, locale)).toBe(expected);
  });
});

describe('getLoginUrl', () => {
  it('should escape the query of the return address', () => {
    expect(getLoginUrl('/vocabulary/due?x=1&y=2')).toBe(
      '/login?callbackUrl=%2Fvocabulary%2Fdue%3Fx%3D1%26y%3D2',
    );
  });
});
