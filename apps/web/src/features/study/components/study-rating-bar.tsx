'use client';

import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';

import { SelfRating } from '@/services/study';
import type { NextIntervals } from '@/services/vocabulary';
import { useLocale } from '@/shared/hooks';
import { Button, Kbd } from '@lumen/uikit/components';

import { StudySessionMode } from '../types/study.types';
import { formatIntervalSeconds } from '../utils/format-interval';
import { StudyRatingButton } from './study-rating-button';

interface StudyRatingBarProps {
  mode: StudySessionMode;
  isFlipped: boolean;
  isGuardActive: boolean;
  showShortcuts: boolean;
  nextIntervals: NextIntervals | null;
  itemKey: string;
  onShowAnswer: () => void;
  onRate: (rating: SelfRating) => void;
  onIntroKnown: () => void;
  onIntroLearn: () => void;
}

export function StudyRatingBar({
  mode,
  isFlipped,
  isGuardActive,
  showShortcuts,
  nextIntervals,
  itemKey,
  onShowAnswer,
  onRate,
  onIntroKnown,
  onIntroLearn,
}: StudyRatingBarProps) {
  const t = useTranslations('Vocabulary.Study');
  const locale = useLocale();
  const showAnswerRef = useRef<HTMLButtonElement>(null);
  const firstActionRef = useRef<HTMLButtonElement>(null);
  const prevFlippedRef = useRef(isFlipped);
  const prevItemKeyRef = useRef(itemKey);

  useEffect(() => {
    if (isFlipped && !prevFlippedRef.current) {
      firstActionRef.current?.focus();
    } else if (!isFlipped && prevItemKeyRef.current !== itemKey) {
      showAnswerRef.current?.focus();
    }
    prevFlippedRef.current = isFlipped;
    prevItemKeyRef.current = itemKey;
  }, [isFlipped, itemKey]);

  if (!isFlipped) {
    return (
      <div className="w-full max-w-[500px] mt-4 min-h-[76px] flex items-center justify-center">
        <Button
          ref={showAnswerRef}
          type="button"
          size="lg"
          onClick={onShowAnswer}
          className="w-full max-w-xs gap-2"
        >
          <span>{t('showAnswer')}</span>
          {showShortcuts && (
            <Kbd className="hidden md:inline-flex">{t('spaceKey')}</Kbd>
          )}
        </Button>
      </div>
    );
  }

  if (mode === StudySessionMode.FLASHCARD) {
    const ratings = [
      {
        rating: SelfRating.AGAIN,
        key: '1',
        label: t('ratingAgain'),
        sentiment: 'negative' as const,
        seconds: nextIntervals?.again ?? null,
      },
      {
        rating: SelfRating.HARD,
        key: '2',
        label: t('ratingHard'),
        sentiment: 'neutral' as const,
        seconds: nextIntervals?.hard ?? null,
      },
      {
        rating: SelfRating.GOOD,
        key: '3',
        label: t('ratingGood'),
        sentiment: 'positive' as const,
        seconds: nextIntervals?.good ?? null,
      },
      {
        rating: SelfRating.EASY,
        key: '4',
        label: t('ratingEasy'),
        sentiment: 'info' as const,
        seconds: nextIntervals?.easy ?? null,
      },
    ];

    return (
      <div
        role="group"
        aria-label={t('ratingGroupLabel')}
        className="w-full max-w-[500px] mt-4 min-h-[76px] grid grid-cols-4 gap-2"
      >
        {ratings.map((item, index) => (
          <StudyRatingButton
            key={item.rating}
            ref={index === 0 ? firstActionRef : undefined}
            sentiment={item.sentiment}
            shortcutKey={showShortcuts ? item.key : undefined}
            intervalText={
              item.seconds !== null
                ? formatIntervalSeconds(item.seconds, locale)
                : null
            }
            reserveIntervalSpace
            onClick={() => {
              if (!isGuardActive) onRate(item.rating);
            }}
          >
            {item.label}
          </StudyRatingButton>
        ))}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={t('introGroupLabel')}
      className="w-full max-w-[500px] mt-4 min-h-[76px] grid grid-cols-2 gap-3"
    >
      <StudyRatingButton
        ref={firstActionRef}
        sentiment="positive"
        shortcutKey={showShortcuts ? '1' : undefined}
        onClick={() => {
          if (!isGuardActive) onIntroKnown();
        }}
      >
        {t('alreadyKnownBtn')}
      </StudyRatingButton>
      <StudyRatingButton
        sentiment="info"
        shortcutKey={showShortcuts ? '2' : undefined}
        onClick={() => {
          if (!isGuardActive) onIntroLearn();
        }}
      >
        {t('learnWordBtn')}
      </StudyRatingButton>
    </div>
  );
}
