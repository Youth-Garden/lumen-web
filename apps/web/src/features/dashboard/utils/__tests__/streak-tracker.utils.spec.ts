import { DailyGoalHistoryItem } from '@/services/progress';
import { Locale } from '@lumen/utils';
import { format, startOfDay, subDays } from 'date-fns';
import { describe, expect, it } from 'vitest';
import {
  computeWeeklyTrackerDays,
  resolveTargetForDay,
} from '../streak-tracker.utils';

describe('streak-tracker.utils', () => {
  describe('resolveTargetForDay', () => {
    const today = startOfDay(new Date());
    const pastDate = subDays(today, 3); // 3 days ago

    it('should resolve historical target from matching goalHistories interval', () => {
      const histories: DailyGoalHistoryItem[] = [
        {
          targetMinutes: 15,
          effectiveFrom: subDays(today, 7).toISOString(),
          effectiveTo: subDays(today, 2).toISOString(),
        },
        {
          targetMinutes: 60,
          effectiveFrom: subDays(today, 1).toISOString(),
          effectiveTo: null,
        },
      ];

      // Past date (3 days ago) should match first interval (15m)
      const target = resolveTargetForDay({
        dayKey: format(pastDate, 'yyyy-MM-dd'),
        todayKey: format(today, 'yyyy-MM-dd'),
        goalHistories: histories,
        currentGoal: 60,
      });
      expect(target).toBe(15);

      // Today should match current interval (60m)
      const todayTarget = resolveTargetForDay({
        dayKey: format(today, 'yyyy-MM-dd'),
        todayKey: format(today, 'yyyy-MM-dd'),
        goalHistories: histories,
        currentGoal: 60,
      });
      expect(todayTarget).toBe(60);
    });

    it('should fallback to initial default goal (15m) for past dates before earliest history record', () => {
      const histories: DailyGoalHistoryItem[] = [
        {
          targetMinutes: 60,
          effectiveFrom: today.toISOString(),
          effectiveTo: null,
        },
      ];

      // Past date (3 days ago) before today's new history record should resolve to initial default (15m)
      const target = resolveTargetForDay({
        dayKey: format(pastDate, 'yyyy-MM-dd'),
        todayKey: format(today, 'yyyy-MM-dd'),
        goalHistories: histories,
        currentGoal: 60,
      });
      expect(target).toBe(15);
    });

    it('should return fallbackGoal for today and future dates when no history exists', () => {
      const todayTarget = resolveTargetForDay({
        dayKey: format(today, 'yyyy-MM-dd'),
        todayKey: format(today, 'yyyy-MM-dd'),
        goalHistories: undefined,
        currentGoal: 45,
      });
      expect(todayTarget).toBe(45);
    });
  });

  describe('computeWeeklyTrackerDays', () => {
    it('should correctly calculate goals met status for past days using historical target', () => {
      const today = startOfDay(new Date());
      const histories: DailyGoalHistoryItem[] = [
        {
          targetMinutes: 60,
          effectiveFrom: today.toISOString(),
          effectiveTo: null,
        },
      ];

      // 3 days ago user studied 30 minutes. Under 15m historical target, 30m >= 15m is completed.
      const heatmapData = [
        {
          date: format(subDays(today, 3), 'yyyy-MM-dd'),
          count: 15, // 15 * 2 = 30 mins
        },
      ];

      const days = computeWeeklyTrackerDays({
        heatmapData,
        todayStudyMinutes: 0,
        dailyGoalMinutes: 60,
        locale: Locale.EN,
        today,
        goalHistories: histories,
      });

      const pastDayItem = days.find(
        (d) => d.dateStr === format(subDays(today, 3), 'yyyy-MM-dd'),
      );

      expect(pastDayItem).toBeDefined();
      expect(pastDayItem?.isGoalMet).toBe(true);
      expect(pastDayItem?.status).toBe('completed');
    });

    it('should mark the 1st missed day after a completed study day as frozen and subsequent missed days as missed', () => {
      const today = startOfDay(new Date());

      // User studied 4 days ago (Tue), but missed 3 days ago (Wed), 2 days ago (Thu), 1 day ago (Fri)
      const heatmapData = [
        {
          date: format(subDays(today, 4), 'yyyy-MM-dd'),
          count: 20,
        },
      ];

      const days = computeWeeklyTrackerDays({
        heatmapData,
        todayStudyMinutes: 0,
        dailyGoalMinutes: 15,
        locale: Locale.EN,
        today,
      });

      // 3 days ago (Wed - 1st missed day after Tue) should be frozen by Tue's earned freeze
      const firstMissedDay = days.find(
        (d) => d.dateStr === format(subDays(today, 3), 'yyyy-MM-dd'),
      );
      expect(firstMissedDay?.status).toBe('frozen');

      // 2 days ago (Thu - 2nd missed day) should be missed
      const secondMissedDay = days.find(
        (d) => d.dateStr === format(subDays(today, 2), 'yyyy-MM-dd'),
      );
      expect(secondMissedDay?.status).toBe('missed');
    });

    it('should mark sandwiched missed days as frozen', () => {
      const today = startOfDay(new Date());

      // User studied 4 days ago and 2 days ago, but missed 3 days ago
      const heatmapData = [
        {
          date: format(subDays(today, 4), 'yyyy-MM-dd'),
          count: 20,
        },
        {
          date: format(subDays(today, 2), 'yyyy-MM-dd'),
          count: 20,
        },
      ];

      const days = computeWeeklyTrackerDays({
        heatmapData,
        todayStudyMinutes: 0,
        dailyGoalMinutes: 15,
        locale: Locale.EN,
        today,
      });

      const sandwichedDay = days.find(
        (d) => d.dateStr === format(subDays(today, 3), 'yyyy-MM-dd'),
      );

      expect(sandwichedDay?.status).toBe('frozen');
    });

    it('reads the last active day in the time zone of the account', () => {
      // Midnight of 24 December in Ho Chi Minh City, still the 23rd in New York.
      const lastActivityDate = '2026-12-23T17:00:00.000Z';
      const statusOn24 = (timeZone: string) =>
        computeWeeklyTrackerDays({
          todayStudyMinutes: 0,
          dailyGoalMinutes: 15,
          locale: Locale.EN,
          today: new Date(2026, 11, 26),
          lastActivityDate,
          timeZone,
        }).find((day) => day.dateStr === '2026-12-24')?.status;

      expect(statusOn24('Asia/Ho_Chi_Minh')).toBe('frozen');
      expect(statusOn24('America/New_York')).toBe('missed');
    });
  });
});
