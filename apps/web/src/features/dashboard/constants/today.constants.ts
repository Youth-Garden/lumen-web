export const DAYS_PER_WEEK = 7;

/** About five months, the range that fits the main column without scrolling. */
export const RECENT_WEEKS = 22;

/** Smallest number of minutes of each activity level, from lightest to darkest. */
export const ACTIVITY_LEVEL_MINUTES = [1, 5, 10, 20, 30] as const;

/** One hue from light to dark, shared by the memory bar and the activity calendar. */
export const LEVEL_COLOR_CLASSES = [
  'bg-primary-strong/25',
  'bg-primary-strong/40',
  'bg-primary-strong/60',
  'bg-primary-strong/80',
  'bg-primary-strong',
] as const;

export const RECENT_PERIOD = 'recent';

/** A first session is short on purpose, whatever the session size in the settings. */
export const FIRST_SESSION_WORDS = 5;
