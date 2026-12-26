import { Locale } from '@lumen/utils';

const MINUTE_SECONDS = 60;
const HOUR_SECONDS = 3600;
const DAY_SECONDS = 86400;
const MONTH_DAYS = 30.44;

const toIntlLocale = (locale: Locale): string => {
  switch (locale) {
    case Locale.VI:
      return 'vi';
    case Locale.EN:
    default:
      return 'en';
  }
};

export function formatIntervalSeconds(
  seconds: number,
  locale: Locale = Locale.EN,
): string {
  const intlLocale = toIntlLocale(locale);

  if (seconds < HOUR_SECONDS) {
    const minutes = Math.max(1, Math.round(seconds / MINUTE_SECONDS));
    return new Intl.NumberFormat(intlLocale, {
      style: 'unit',
      unit: 'minute',
      unitDisplay: 'long',
    }).format(minutes);
  }

  if (seconds < DAY_SECONDS) {
    const hours = Math.max(1, Math.round(seconds / HOUR_SECONDS));
    return new Intl.NumberFormat(intlLocale, {
      style: 'unit',
      unit: 'hour',
      unitDisplay: 'long',
    }).format(hours);
  }

  const days = seconds / DAY_SECONDS;

  if (days < 30) {
    const roundedDays = Math.max(1, Math.round(days));
    return new Intl.NumberFormat(intlLocale, {
      style: 'unit',
      unit: 'day',
      unitDisplay: 'long',
    }).format(roundedDays);
  }

  if (days < 365) {
    const months = Math.round((days / MONTH_DAYS) * 10) / 10;
    return new Intl.NumberFormat(intlLocale, {
      style: 'unit',
      unit: 'month',
      unitDisplay: 'long',
      maximumFractionDigits: 1,
    }).format(months);
  }

  return new Intl.NumberFormat(intlLocale, {
    style: 'unit',
    unit: 'year',
    unitDisplay: 'long',
  }).format(1);
}

export function formatIntervalDays(
  intervalDays: number,
  locale: Locale = Locale.EN,
): string {
  return formatIntervalSeconds(intervalDays * DAY_SECONDS, locale);
}
