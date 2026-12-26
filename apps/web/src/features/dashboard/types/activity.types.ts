import type { RECENT_PERIOD } from '../constants';

export type ActivityPeriod = typeof RECENT_PERIOD | number;

export interface ActivityDay {
  date: Date;
  dateStr: string;
  minutes: number;
  /** 0 for no study, then 1 to 5. */
  level: number;
}

/** Seven slots from Monday to Sunday; null is a day outside the period or in the future. */
export type ActivityWeek = (ActivityDay | null)[];

export interface ActivityMonth {
  weekIndex: number;
  date: Date;
}

export interface ActivityCalendarData {
  weeks: ActivityWeek[];
  months: ActivityMonth[];
  activeDays: number;
  totalMinutes: number;
}

export type WeekDayStatus = 'met' | 'frozen' | 'today' | 'open' | 'upcoming';

export interface WeekDay {
  date: Date;
  dateStr: string;
  isToday: boolean;
  status: WeekDayStatus;
  minutes: number;
}
