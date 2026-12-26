import { describe, expect, it } from 'vitest';

import { toUpdateProfilePayload } from '../profile.utils';

const values = { fullName: 'Lan', avatarUrl: '', phone: '' };

describe('toUpdateProfilePayload', () => {
  it('should send only the changed fields', () => {
    expect(toUpdateProfilePayload(values, { fullName: true })).toEqual({
      fullName: 'Lan',
    });
  });

  it('should send null when optional fields are cleared', () => {
    expect(
      toUpdateProfilePayload(values, { avatarUrl: true, phone: true }),
    ).toEqual({ avatarUrl: null, phone: null });
  });

  it('should keep filled values', () => {
    expect(
      toUpdateProfilePayload(
        {
          ...values,
          avatarUrl: 'https://example.com/a.png',
          phone: '12345678',
        },
        { avatarUrl: true, phone: true },
      ),
    ).toEqual({ avatarUrl: 'https://example.com/a.png', phone: '12345678' });
  });
});
