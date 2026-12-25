import { Permission } from '@/shared/enums';

import en from '../messages/en.json';
import vi from '../messages/vi.json';

const listKeys = (messages: object, prefix = ''): string[] =>
  Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [prefix + key]
      : listKeys(value, `${prefix}${key}.`),
  );

const listArguments = (text: string) => text.match(/\{\w+/g) ?? [];

describe('messages', () => {
  it('should have the same keys in both languages', () => {
    expect(listKeys(vi)).toEqual(listKeys(en));
  });

  it('should have a name for every permission', () => {
    const { areas, actions } = en.Permissions;
    const missing = Object.values(Permission).filter((permission) => {
      const [area, action] = permission.split('.');
      return !(area in areas) || !(action in actions);
    });

    expect(missing).toEqual([]);
  });

  it('should use the same arguments in both languages', () => {
    expect(listArguments(JSON.stringify(vi))).toEqual(
      listArguments(JSON.stringify(en)),
    );
  });
});
