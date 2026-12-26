'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import {
  useStudyLimits,
  useUpdateStudyLimits,
} from '@/features/study/hooks/use-study';
import { authService, TimeZoneMode } from '@/services/auth';
import { useAuthStore } from '@/store/auth.store';
import { Button, Input, Switch } from '@lumen/uikit/components';

import {
  NEW_PER_DAY_MAX,
  NEW_PER_DAY_MIN,
  REVIEWS_PER_DAY_MAX,
  REVIEWS_PER_DAY_MIN,
} from '../constants/review';

const getSupportedTimeZones = (): string[] => {
  try {
    if (
      typeof Intl !== 'undefined' &&
      'supportedValuesOf' in Intl &&
      typeof Intl.supportedValuesOf === 'function'
    ) {
      return Intl.supportedValuesOf('timeZone');
    }
  } catch {
    // Fallback list below.
  }
  return [
    'Asia/Ho_Chi_Minh',
    'Asia/Bangkok',
    'Asia/Tokyo',
    'Asia/Singapore',
    'Europe/London',
    'America/New_York',
    'America/Los_Angeles',
    'UTC',
  ];
};

const getDeviceTimeZone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Ho_Chi_Minh';
  } catch {
    return 'Asia/Ho_Chi_Minh';
  }
};

export function StudyLimitsSection() {
  const t = useTranslations('Vocabulary.Study.SettingsLimits');
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const { data: limits } = useStudyLimits();
  const updateLimits = useUpdateStudyLimits();

  const [newPerDay, setNewPerDay] = useState('10');
  const [reviewsPerDay, setReviewsPerDay] = useState('100');
  const [newError, setNewError] = useState<string | null>(null);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [autoTimeZone, setAutoTimeZone] = useState(
    (user?.timeZoneMode ?? TimeZoneMode.AUTO) === TimeZoneMode.AUTO,
  );
  const [selectedTimeZone, setSelectedTimeZone] = useState(
    user?.timeZone || getDeviceTimeZone(),
  );
  const [tzQuery, setTzQuery] = useState('');

  const newInputRef = useRef<HTMLInputElement>(null);
  const reviewsInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (limits) {
      setNewPerDay(String(limits.newPerDay));
      setReviewsPerDay(String(limits.reviewsPerDay));
    }
  }, [limits]);

  useEffect(() => {
    if (user?.timeZone) setSelectedTimeZone(user.timeZone);
    if (user?.timeZoneMode) {
      setAutoTimeZone(user.timeZoneMode === TimeZoneMode.AUTO);
    }
  }, [user?.timeZone, user?.timeZoneMode]);

  const allTimeZones = useMemo(() => getSupportedTimeZones(), []);
  const filteredTimeZones = useMemo(() => {
    const query = tzQuery.trim().toLowerCase();
    if (!query) return allTimeZones.slice(0, 50);
    return allTimeZones
      .filter((zone) => zone.toLowerCase().includes(query))
      .slice(0, 50);
  }, [allTimeZones, tzQuery]);

  const activeZone = autoTimeZone ? getDeviceTimeZone() : selectedTimeZone;

  const handleSave = async () => {
    setNewError(null);
    setReviewsError(null);
    setSaveError(null);

    const parsedNew = Number(newPerDay);
    const parsedReviews = Number(reviewsPerDay);

    if (
      !Number.isInteger(parsedNew) ||
      parsedNew < NEW_PER_DAY_MIN ||
      parsedNew > NEW_PER_DAY_MAX
    ) {
      setNewError(
        t('rangeError', { min: NEW_PER_DAY_MIN, max: NEW_PER_DAY_MAX }),
      );
      newInputRef.current?.focus();
      return;
    }

    if (
      !Number.isInteger(parsedReviews) ||
      parsedReviews < REVIEWS_PER_DAY_MIN ||
      parsedReviews > REVIEWS_PER_DAY_MAX
    ) {
      setReviewsError(
        t('rangeError', { min: REVIEWS_PER_DAY_MIN, max: REVIEWS_PER_DAY_MAX }),
      );
      reviewsInputRef.current?.focus();
      return;
    }

    setIsSaving(true);
    let limitsFailed = false;
    let timeZoneFailed = false;

    try {
      await updateLimits.mutateAsync({
        newPerDay: parsedNew,
        reviewsPerDay: parsedReviews,
      });
    } catch {
      limitsFailed = true;
    }

    try {
      const mode = autoTimeZone ? TimeZoneMode.AUTO : TimeZoneMode.MANUAL;
      const response = await authService.updateTimeZone({
        timeZone: activeZone,
        mode,
      });
      if (response.data) {
        updateUser({
          timeZone: response.data.timeZone,
          timeZoneMode: response.data.mode,
        });
      }
    } catch {
      timeZoneFailed = true;
    } finally {
      setIsSaving(false);
    }

    if (limitsFailed && timeZoneFailed) {
      setSaveError(t('bothSaveFailed'));
    } else if (limitsFailed) {
      setSaveError(t('limitsSaveFailed'));
    } else if (timeZoneFailed) {
      setSaveError(t('timeZoneSaveFailed'));
    } else {
      toast.success(t('savedSuccess'));
    }
  };

  return (
    <div className="space-y-4 pt-3 border-t border-border/50">
      <h3 className="text-sm font-semibold text-foreground">{t('title')}</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label
            htmlFor="study-new-per-day"
            className="text-xs font-medium text-foreground block"
          >
            {t('newPerDayLabel')}
          </label>
          <Input
            ref={newInputRef}
            id="study-new-per-day"
            type="number"
            min={NEW_PER_DAY_MIN}
            max={NEW_PER_DAY_MAX}
            value={newPerDay}
            aria-invalid={Boolean(newError)}
            aria-describedby="study-new-per-day-help"
            onChange={(event) => {
              setNewPerDay(event.target.value);
              setNewError(null);
            }}
          />
          <p
            id="study-new-per-day-help"
            className={
              newError
                ? 'text-xs text-destructive'
                : 'text-xs text-muted-foreground'
            }
          >
            {newError ??
              t('rangeHint', { min: NEW_PER_DAY_MIN, max: NEW_PER_DAY_MAX })}
          </p>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="study-reviews-per-day"
            className="text-xs font-medium text-foreground block"
          >
            {t('reviewsPerDayLabel')}
          </label>
          <Input
            ref={reviewsInputRef}
            id="study-reviews-per-day"
            type="number"
            min={REVIEWS_PER_DAY_MIN}
            max={REVIEWS_PER_DAY_MAX}
            value={reviewsPerDay}
            aria-invalid={Boolean(reviewsError)}
            aria-describedby="study-reviews-per-day-help"
            onChange={(event) => {
              setReviewsPerDay(event.target.value);
              setReviewsError(null);
            }}
          />
          <p
            id="study-reviews-per-day-help"
            className={
              reviewsError
                ? 'text-xs text-destructive'
                : 'text-xs text-muted-foreground'
            }
          >
            {reviewsError ??
              t('rangeHint', {
                min: REVIEWS_PER_DAY_MIN,
                max: REVIEWS_PER_DAY_MAX,
              })}
          </p>
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-foreground">
              {t('useDeviceTimeZone')}
            </p>
            <p className="text-xs text-muted-foreground">
              {t('activeTimeZone', { timeZone: activeZone })} ·{' '}
              {t('studyDayStartsAtMidnight')}
            </p>
          </div>
          <Switch
            checked={autoTimeZone}
            onCheckedChange={(checked) => setAutoTimeZone(Boolean(checked))}
            aria-label={t('useDeviceTimeZone')}
          />
        </div>

        {!autoTimeZone && (
          <div className="space-y-2 pt-1">
            <Input
              type="search"
              value={tzQuery}
              onChange={(event) => setTzQuery(event.target.value)}
              placeholder={t('searchTimeZonePlaceholder')}
              aria-label={t('searchTimeZonePlaceholder')}
            />
            <div
              role="listbox"
              aria-label={t('timeZoneListLabel')}
              className="max-h-32 overflow-y-auto rounded-xl border border-border/60 p-1 space-y-0.5"
            >
              {filteredTimeZones.map((zone) => (
                <button
                  key={zone}
                  type="button"
                  role="option"
                  aria-selected={selectedTimeZone === zone}
                  onClick={() => setSelectedTimeZone(zone)}
                  className={
                    selectedTimeZone === zone
                      ? 'w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-primary/10 text-primary-strong'
                      : 'w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-foreground hover:bg-muted/50'
                  }
                >
                  {zone}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {saveError && (
        <p role="alert" className="text-xs text-destructive">
          {saveError}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="button" size="sm" loading={isSaving} onClick={handleSave}>
          {t('save')}
        </Button>
      </div>
    </div>
  );
}
