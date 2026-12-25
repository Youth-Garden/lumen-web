import { getSafeReturnPath } from '../return-path';

describe('getSafeReturnPath', () => {
  it.each(['/vocabulary?page=2&sort=-term#top', '/users/1'])(
    'should keep %s when it is inside the app',
    (path) => {
      expect(getSafeReturnPath(path)).toBe(path);
    },
  );

  it.each([
    undefined,
    '',
    'https://evil.example/x',
    '//evil.example/x',
    '/\\evil.example',
    '/.//evil.example',
    '/\t/evil.example',
    'javascript:alert(1)',
    'vocabulary',
    '/login?redirect=/users',
  ])('should open the home page when the address is %j', (path) => {
    expect(getSafeReturnPath(path)).toBe('/');
  });
});
