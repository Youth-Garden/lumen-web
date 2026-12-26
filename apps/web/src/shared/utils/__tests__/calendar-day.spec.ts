import { expect, it } from 'vitest';

import { dayKeyToDate, toDayKey } from '../calendar-day';

it('gives the day of the zone, not of the browser', () => {
  const moment = '2026-12-24T17:30:00.000Z';
  expect(toDayKey(moment, 'Asia/Ho_Chi_Minh')).toBe('2026-12-25');
  expect(toDayKey(moment, 'America/New_York')).toBe('2026-12-24');
});

it('falls back to the browser zone when it does not know the name', () => {
  const now = new Date();
  expect(toDayKey(now, 'Mars/Olympus')).toBe(toDayKey(now));
});

it('keeps the day of a key', () => {
  expect(dayKeyToDate('2026-12-24').getDate()).toBe(24);
});
