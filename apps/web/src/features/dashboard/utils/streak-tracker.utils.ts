import { DailyGoalHistoryItem, HeatmapItem } from '@/services/progress';
import { dayKeyToDate, toDayKey } from '@/shared/utils';
import { Locale } from '@lumen/utils';
import { format, isAfter, isSameDay, subDays } from 'date-fns';

export type DayTrackerStatus =
  'completed' | 'active_today' | 'frozen' | 'missed' | 'upcoming';

export interface TrackerDayItem {
  date: Date;
  dateStr: string;
  dayLabel: string;
  isToday: boolean;
  isFuture: boolean;
  minutes: number;
  isGoalMet: boolean;
  status: DayTrackerStatus;
}

export function formatTrackerDayLabel(date: Date, locale: Locale): string {
  if (locale === Locale.VI) {
    const day = date.getDay();
    if (day === 0) return 'CN';
    return `T${day + 1}`;
  }
  return format(date, 'EEE');
}

const INITIAL_GOAL_MINUTES = 15;

interface TargetParams {
  /** Days are yyyy-MM-dd keys in the learner's time zone. */
  dayKey: string;
  todayKey: string;
  goalHistories?: DailyGoalHistoryItem[];
  currentGoal: number;
  timeZone?: string;
}

export function resolveTargetForDay({
  dayKey,
  todayKey,
  goalHistories = [],
  currentGoal,
  timeZone,
}: TargetParams): number {
  const match = goalHistories
    .map((history) => ({
      startKey: toDayKey(history.effectiveFrom, timeZone),
      effectiveFrom: new Date(history.effectiveFrom).getTime(),
      minutes: history.targetMinutes,
    }))
    .filter((history) => history.startKey <= dayKey)
    .sort((a, b) => b.effectiveFrom - a.effectiveFrom)[0];

  if (match) return Math.max(match.minutes, 1);
  const isKnownToday = goalHistories.length === 0 && dayKey >= todayKey;
  return isKnownToday ? Math.max(currentGoal, 1) : INITIAL_GOAL_MINUTES;
}

interface WeeklyTrackerParams {
  heatmapData?: HeatmapItem[];
  todayStudyMinutes: number;
  dailyGoalMinutes: number;
  locale: Locale;
  /** The learner's current day, see useToday. */
  today: Date;
  forceTodayCompleted?: boolean;
  goalHistories?: DailyGoalHistoryItem[];
  /** A moment, unlike frozenDates, which are plain days. */
  lastActivityDate?: string;
  frozenDates?: string[];
  timeZone?: string;
}

export function computeWeeklyTrackerDays({
  heatmapData,
  todayStudyMinutes,
  dailyGoalMinutes,
  locale,
  today,
  forceTodayCompleted = false,
  goalHistories,
  lastActivityDate,
  frozenDates,
  timeZone,
}: WeeklyTrackerParams): TrackerDayItem[] {
  const todayKey = format(today, 'yyyy-MM-dd');
  const historyMap = new Map<string, number>();
  heatmapData?.forEach((item) => {
    if (item?.date) {
      const dStr = String(item.date).slice(0, 10);
      historyMap.set(
        dStr,
        (historyMap.get(dStr) || 0) + (Number(item.count) || 0),
      );
    }
  });

  const rawDays: TrackerDayItem[] = [];

  for (let i = 6; i >= 0; i--) {
    const date = subDays(today, i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const isToday = isSameDay(date, today);
    const isFuture = isAfter(date, today);
    const safeGoal = resolveTargetForDay({
      dayKey: dateStr,
      todayKey,
      goalHistories,
      currentGoal: dailyGoalMinutes,
      timeZone,
    });

    let minutes = 0;
    if (isToday) {
      minutes = forceTodayCompleted ? safeGoal : todayStudyMinutes;
    } else if (!isFuture) {
      const count = historyMap.get(dateStr) || 0;
      minutes = count > 0 ? Math.max(5, count * 2) : 0;
    }

    const isGoalMet = minutes >= safeGoal;

    let status: DayTrackerStatus = 'upcoming';
    if (isToday) {
      status =
        forceTodayCompleted || isGoalMet || minutes > 0
          ? 'completed'
          : 'active_today';
    } else if (!isFuture) {
      if (isGoalMet || minutes > 0) {
        status = 'completed';
      } else {
        status = 'missed';
      }
    }

    rawDays.push({
      date,
      dateStr,
      dayLabel: formatTrackerDayLabel(date, locale),
      isToday,
      isFuture,
      minutes,
      isGoalMet: forceTodayCompleted && isToday ? true : isGoalMet,
      status,
    });
  }

  const lastActiveDay = lastActivityDate
    ? dayKeyToDate(toDayKey(lastActivityDate, timeZone))
    : null;

  const lastActiveDayStr = lastActiveDay
    ? format(lastActiveDay, 'yyyy-MM-dd')
    : null;
  const lastActiveHasMinutes = lastActiveDayStr
    ? (historyMap.get(lastActiveDayStr) || 0) > 0
    : false;
  const isLastActiveAFreezeDay =
    lastActiveDay !== null && !lastActiveHasMinutes;

  let lastActualStudyDay: Date | null = null;
  rawDays.forEach((d) => {
    if (d.status === 'completed') {
      if (!lastActualStudyDay || isAfter(d.date, lastActualStudyDay)) {
        if (
          !lastActiveDay ||
          !isAfter(d.date, lastActiveDay) ||
          lastActiveHasMinutes
        ) {
          lastActualStudyDay = d.date;
        }
      }
    }
  });

  const frozenDateSet = new Set(frozenDates || []);

  for (let i = 0; i < rawDays.length; i++) {
    const day = rawDays[i];
    if (day.status === 'missed') {
      const prevDay = i > 0 ? rawDays[i - 1] : null;
      const nextDay = i < rawDays.length - 1 ? rawDays[i + 1] : null;

      const isExplicitDbFrozen = frozenDateSet.has(day.dateStr);

      const isPastConsumedFreeze =
        isLastActiveAFreezeDay &&
        lastActiveDay !== null &&
        (!lastActualStudyDay || isAfter(day.date, lastActualStudyDay)) &&
        !isAfter(day.date, lastActiveDay);

      const isSandwichedFrozen =
        prevDay?.status === 'completed' && nextDay?.status === 'completed';

      const isFirstMissedAfterCompleted = prevDay?.status === 'completed';

      if (
        isExplicitDbFrozen ||
        isPastConsumedFreeze ||
        isSandwichedFrozen ||
        isFirstMissedAfterCompleted
      ) {
        day.status = 'frozen';
      }
    }
  }

  return rawDays;
}
