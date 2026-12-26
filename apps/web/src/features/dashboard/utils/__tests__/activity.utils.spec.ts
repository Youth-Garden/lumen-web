import { describe, expect, it } from 'vitest';

import { RECENT_PERIOD, RECENT_WEEKS } from '../../constants';
import {
  buildActivityCalendar,
  buildWeek,
  getActivityLevel,
  getActivityYears,
  toMinutesByDate,
} from '../activity.utils';

// A Thursday.
const today = new Date(2026, 11, 24);

describe('buildWeek', () => {
  const week = (overrides = {}) =>
    buildWeek({
      minutesByDate: toMinutesByDate([
        { date: '2026-12-21', count: 12 },
        { date: '2026-12-22', count: 9 },
      ]),
      todayMinutes: 4,
      dailyGoalMinutes: 10,
      goalHistories: [
        { targetMinutes: 10, effectiveFrom: '2020-01-01T00:00:00.000Z' },
      ],
      frozenDates: ['2026-12-23'],
      today,
      ...overrides,
    }).map((day) => day.status);

  it('includes resolved minutes for each day', () => {
    const days = buildWeek({
      minutesByDate: toMinutesByDate([
        { date: '2026-12-21', count: 12 },
        { date: '2026-12-22', count: 9 },
      ]),
      todayMinutes: 4,
      dailyGoalMinutes: 10,
      goalHistories: [
        { targetMinutes: 10, effectiveFrom: '2020-01-01T00:00:00.000Z' },
      ],
      frozenDates: ['2026-12-23'],
      today,
    });

    expect(days.map((day) => day.minutes)).toEqual([12, 9, 0, 4, 0, 0, 0]);
  });

  it('runs from Monday to Sunday and never blames future days', () => {
    expect(week()).toEqual([
      'met',
      'open',
      'frozen',
      'today',
      'upcoming',
      'upcoming',
      'upcoming',
    ]);
  });

  it('ticks today once the goal is reached', () => {
    expect(week({ todayMinutes: 10 })[3]).toBe('met');
  });

  it('applies a new goal from its day in the time zone of the account', () => {
    // The goal rose to 20 at midnight of the 22nd in Ho Chi Minh City.
    const params = {
      minutesByDate: toMinutesByDate([{ date: '2026-12-21', count: 12 }]),
      goalHistories: [
        { targetMinutes: 10, effectiveFrom: '2020-01-01T00:00:00.000Z' },
        { targetMinutes: 20, effectiveFrom: '2026-12-21T17:00:00.000Z' },
      ],
    };
    expect(week({ ...params, timeZone: 'Asia/Ho_Chi_Minh' })[0]).toBe('met');
    expect(week({ ...params, timeZone: 'America/New_York' })[0]).toBe('open');
  });
});

describe('buildActivityCalendar', () => {
  const minutes = toMinutesByDate([
    { date: '2026-12-24', count: 8 },
    { date: '2026-12-24', count: 2 },
    { date: '2025-03-01', count: 5 },
  ]);

  it('ends the recent period today', () => {
    const calendar = buildActivityCalendar(minutes, RECENT_PERIOD, today);
    const lastWeek = calendar.weeks[calendar.weeks.length - 1];
    expect(calendar.weeks).toHaveLength(RECENT_WEEKS);
    expect(lastWeek[3]).toMatchObject({ dateStr: '2026-12-24', minutes: 10 });
    expect(lastWeek.slice(4)).toEqual([null, null, null]);
    expect(calendar).toMatchObject({ activeDays: 1, totalMinutes: 10 });
  });

  it('covers every day of a past year', () => {
    const calendar = buildActivityCalendar(minutes, 2025, today);
    expect(calendar.weeks.flat().filter(Boolean)).toHaveLength(365);
    expect(calendar.months).toHaveLength(12);
    expect(calendar.totalMinutes).toBe(5);
  });
});

it('grades minutes into five levels and none', () => {
  expect([0, 1, 5, 10, 20, 500].map(getActivityLevel)).toEqual([
    0, 1, 2, 3, 4, 5,
  ]);
});

it('offers every year since the account was created', () => {
  expect(getActivityYears('2024-05-01T00:00:00Z', today)).toEqual([
    2026, 2025, 2024,
  ]);
  expect(getActivityYears(undefined, today)).toEqual([2026]);
});
