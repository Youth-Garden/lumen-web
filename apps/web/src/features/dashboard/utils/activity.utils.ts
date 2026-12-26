import {
  addDays,
  eachDayOfInterval,
  endOfYear,
  format,
  isAfter,
  startOfWeek,
  startOfYear,
  subWeeks,
} from 'date-fns';

import type { DailyGoalHistoryItem, HeatmapItem } from '@/services/progress';
import { toDayKey } from '@/shared/utils';

import {
  ACTIVITY_LEVEL_MINUTES,
  DAYS_PER_WEEK,
  RECENT_PERIOD,
  RECENT_WEEKS,
} from '../constants';
import type {
  ActivityCalendarData,
  ActivityMonth,
  ActivityPeriod,
  ActivityWeek,
  WeekDay,
  WeekDayStatus,
} from '../types';
import { resolveTargetForDay } from './streak-tracker.utils';

const formatDayKey = (date: Date): string => format(date, 'yyyy-MM-dd');

const startOfStudyWeek = (date: Date): Date =>
  startOfWeek(date, { weekStartsOn: 1 });

/** One recorded activity stands for one minute, the same as in today's total. */
export const toMinutesByDate = (
  items: HeatmapItem[],
): ReadonlyMap<string, number> => {
  const minutes = new Map<string, number>();
  for (const item of items) {
    const key = item.date.slice(0, 10);
    minutes.set(key, (minutes.get(key) ?? 0) + item.count);
  }
  return minutes;
};

export const getActivityLevel = (minutes: number): number =>
  ACTIVITY_LEVEL_MINUTES.filter((minimum) => minutes >= minimum).length;

export const getRecentStart = (today: Date): Date =>
  subWeeks(startOfStudyWeek(today), RECENT_WEEKS - 1);

const getPeriodRange = (period: ActivityPeriod, today: Date) => {
  if (period === RECENT_PERIOD) {
    return { start: getRecentStart(today), end: today };
  }
  const start = startOfYear(new Date(period, 0, 1));
  const end = endOfYear(start);
  return { start, end: isAfter(end, today) ? today : end };
};

export const buildActivityCalendar = (
  minutesByDate: ReadonlyMap<string, number>,
  period: ActivityPeriod,
  today: Date,
): ActivityCalendarData => {
  const { start, end } = getPeriodRange(period, today);
  const weeks: ActivityWeek[] = [];
  const months: ActivityMonth[] = [];
  let activeDays = 0;
  let totalMinutes = 0;

  for (const date of eachDayOfInterval({ start, end })) {
    const slot = (date.getDay() + 6) % DAYS_PER_WEEK;
    if (slot === 0 || weeks.length === 0) {
      weeks.push(Array<null>(DAYS_PER_WEEK).fill(null));
    }
    if (date.getDate() === 1 || date.getTime() === start.getTime()) {
      months.push({ weekIndex: weeks.length - 1, date });
    }

    const dateStr = formatDayKey(date);
    const minutes = minutesByDate.get(dateStr) ?? 0;
    if (minutes > 0) activeDays += 1;
    totalMinutes += minutes;
    weeks[weeks.length - 1][slot] = {
      date,
      dateStr,
      minutes,
      level: getActivityLevel(minutes),
    };
  }

  return { weeks, months, activeDays, totalMinutes };
};

interface BuildWeekParams {
  minutesByDate: ReadonlyMap<string, number>;
  todayMinutes: number;
  dailyGoalMinutes: number;
  goalHistories?: DailyGoalHistoryItem[];
  frozenDates?: string[];
  /** The learner's current day, see useToday. */
  today: Date;
  timeZone?: string;
}

/** Monday to Sunday of the current week. */
export const buildWeek = ({
  minutesByDate,
  todayMinutes,
  dailyGoalMinutes,
  goalHistories,
  frozenDates = [],
  today,
  timeZone,
}: BuildWeekParams): WeekDay[] => {
  const monday = startOfStudyWeek(today);
  const todayKey = formatDayKey(today);

  return Array.from({ length: DAYS_PER_WEEK }, (_, index) => {
    const date = addDays(monday, index);
    const dateStr = formatDayKey(date);
    const isToday = dateStr === todayKey;
    const goal = resolveTargetForDay({
      dayKey: dateStr,
      todayKey,
      goalHistories,
      currentGoal: dailyGoalMinutes,
      timeZone,
    });
    const minutes = isToday ? todayMinutes : (minutesByDate.get(dateStr) ?? 0);

    let status: WeekDayStatus = isToday ? 'today' : 'open';
    if (dateStr > todayKey) status = 'upcoming';
    else if (minutes >= goal) status = 'met';
    else if (frozenDates.some((frozen) => frozen.slice(0, 10) === dateStr)) {
      status = 'frozen';
    }
    return { date, dateStr, isToday, status, minutes };
  });
};

/** Newest first; the account year is the oldest year that can have history. */
export const getActivityYears = (
  createdAt: string | undefined,
  today: Date,
  timeZone?: string,
): number[] => {
  const currentYear = today.getFullYear();
  const createdYear = createdAt
    ? Number(toDayKey(createdAt, timeZone).slice(0, 4))
    : NaN;
  const firstYear = createdYear <= currentYear ? createdYear : currentYear;
  return Array.from(
    { length: currentYear - firstYear + 1 },
    (_, index) => currentYear - index,
  );
};
