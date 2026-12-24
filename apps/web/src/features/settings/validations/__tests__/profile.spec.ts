import { describe, expect, it } from 'vitest';

import { getProfileSchema, type ProfileFormData } from '../profile';

const schema = getProfileSchema((key) => key);
const validProfile: ProfileFormData = {
  fullName: 'Lan Nguyen',
  avatarUrl: '',
  phone: '',
};

const getMessages = (overrides: Partial<ProfileFormData>) =>
  schema
    .safeParse({ ...validProfile, ...overrides })
    .error?.issues.map((issue) => issue.message) ?? [];

describe('getProfileSchema', () => {
  it('should accept empty optional fields when the name is valid', () => {
    expect(getMessages({})).toEqual([]);
  });

  it('should trim every field', () => {
    expect(
      schema.parse({
        fullName: '  Lan  ',
        avatarUrl: ' https://example.com/a.png ',
        phone: ' +84901234567 ',
      }),
    ).toEqual({
      fullName: 'Lan',
      avatarUrl: 'https://example.com/a.png',
      phone: '+84901234567',
    });
  });

  it.each([
    ['', 'fullNameRequired'],
    ['   ', 'fullNameRequired'],
    ['a'.repeat(101), 'fullNameTooLong'],
  ])('should reject the name %j', (fullName, message) => {
    expect(getMessages({ fullName })).toEqual([message]);
  });

  it('should accept a name of exactly 100 characters', () => {
    expect(getMessages({ fullName: 'a'.repeat(100) })).toEqual([]);
  });

  it.each([
    'photo.png',
    'ftp://example.com/a.png',
    'javascript:alert(1)',
    `https://example.com/${'a'.repeat(2048)}`,
  ])('should reject the avatar address %s', (avatarUrl) => {
    expect(getMessages({ avatarUrl })).toEqual(['avatarUrlInvalid']);
  });

  it.each(['1234567', '1234567890123456', '0901 234 567', '84+901234567'])(
    'should reject the phone number %s',
    (phone) => {
      expect(getMessages({ phone })).toEqual(['phoneInvalid']);
    },
  );

  it.each(['12345678', '+123456789012345'])(
    'should accept the phone number %s',
    (phone) => {
      expect(getMessages({ phone })).toEqual([]);
    },
  );
});
