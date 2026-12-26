import { parseISO } from 'date-fns';

const createDayFormat = (timeZone?: string): Intl.DateTimeFormat => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    // The server can know a zone that this browser does not.
    return createDayFormat();
  }
};

/** The calendar day of a moment as yyyy-MM-dd, in the given zone or else the browser's. */
export const toDayKey = (moment: Date | string, timeZone?: string): string => {
  const parts = createDayFormat(timeZone).formatToParts(new Date(moment));
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';

  return `${read('year')}-${read('month')}-${read('day')}`;
};

/** A date for calendar math and labels only: local midnight of that day, never a moment. */
export const dayKeyToDate = (dayKey: string): Date => parseISO(dayKey);
