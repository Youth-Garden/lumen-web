import { RouteEnum } from '@/shared/constants';
import { describe, expect, it } from 'vitest';
import { getSafeCallbackUrl } from '../callback-url.utils';

describe('getSafeCallbackUrl', () => {
  it.each([
    '/vocabulary/due',
    '/vi/vocabulary/due',
    '/en/vocabulary/folders?sort=name&page=2',
    '/vocabulary/due?next=https%3A%2F%2Fexample.com&q=100%25',
    '/vocabulary/folders/1/topics/Food%20%2F%20Drink',
    '/vocabulary/folders/1/topics/%C4%90%E1%BB%93%20%C4%83n',
    '/settings#audio',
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
  ])('should fall back to the dashboard when given %j', (callbackUrl) => {
    expect(getSafeCallbackUrl(callbackUrl)).toBe(RouteEnum.DASHBOARD);
  });
});
