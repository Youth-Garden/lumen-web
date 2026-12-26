'use client';

import {
  useCallback,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from 'react';
import {
  IntroAnswer,
  ReviewKind,
  SelfRating,
  type StudyReviewItem,
} from '@/services/study';
import type { NextIntervals, VocabularyWord } from '@/services/vocabulary';
import type {
  LastReviewState,
  MissedWordStat,
  StudyQueueItem,
  StudyUndoSnapshot,
} from '@/features/study/types/study.types';
import {
  getCardWordId,
  isNewWord,
  processIntroAction,
  processSelfRatingStep,
  updateMasteredWordIds,
} from '@/features/study/utils/study-session.utils';
import { createReviewId } from '../utils/offline-review-queue';

const RATING_LABEL_KEYS: Record<SelfRating, LastReviewState['ratingLabelKey']> =
  {
    [SelfRating.AGAIN]: 'ratingAgain',
    [SelfRating.HARD]: 'ratingHard',
    [SelfRating.GOOD]: 'ratingGood',
    [SelfRating.EASY]: 'ratingEasy',
  };

const getIntervalForRating = (
  intervals: NextIntervals | null,
  rating: SelfRating,
): number | null => {
  if (!intervals) return null;
  switch (rating) {
    case SelfRating.AGAIN:
      return intervals.again;
    case SelfRating.HARD:
      return intervals.hard;
    case SelfRating.GOOD:
      return intervals.good;
    case SelfRating.EASY:
      return intervals.easy;
  }
};

export interface UseStudyFlashcardActionsProps {
  currentCard: VocabularyWord | null;
  currentNextIntervals: NextIntervals | null;
  canFlipRef: RefObject<boolean>;
  poolCards: VocabularyWord[];
  activeQueue: StudyQueueItem[];
  masteredIds: string[];
  missedWordsMap: Record<string, MissedWordStat>;
  earnedPoints: number;
  cards: VocabularyWord[];
  globalCards: VocabularyWord[];
  submitReview: (payload: StudyReviewItem, term: string) => void;
  onWordGraded: (
    snapshot: StudyUndoSnapshot,
    banner: LastReviewState,
    wasNewWord: boolean,
  ) => void;
  transitionQueue: (nextQueue: StudyQueueItem[]) => void;
  setMasteredIds: Dispatch<SetStateAction<string[]>>;
  setEarnedPoints: Dispatch<SetStateAction<number>>;
  recordMissedWord: (card: VocabularyWord) => void;
}

export function useStudyFlashcardActions({
  currentCard,
  currentNextIntervals,
  canFlipRef,
  poolCards,
  activeQueue,
  masteredIds,
  missedWordsMap,
  earnedPoints,
  cards,
  globalCards,
  submitReview,
  onWordGraded,
  transitionQueue,
  setMasteredIds,
  setEarnedPoints,
  recordMissedWord,
}: UseStudyFlashcardActionsProps) {
  const handleIntroAction = useCallback(
    (answer: IntroAnswer) => {
      if (!currentCard || !canFlipRef.current) return;
      const wordId = getCardWordId(currentCard);
      const reviewId = createReviewId();
      const wasNew = isNewWord(currentCard);

      const snapshot: StudyUndoSnapshot = {
        reviewId,
        wordId,
        term: currentCard.term,
        queue: activeQueue,
        masteredIds,
        missedWordsMap,
        earnedPoints,
        restoreFlipped: true,
        wasNewWord: wasNew,
      };

      const res = processIntroAction(
        answer,
        currentCard,
        poolCards,
        activeQueue,
        cards,
        globalCards,
      );

      if (res.isMastered) {
        setMasteredIds((prev) => updateMasteredWordIds(prev, currentCard.id));
      }
      setEarnedPoints((prev) => prev + res.earnedPointsDelta);

      const rating =
        answer === IntroAnswer.KNOWN ? SelfRating.EASY : SelfRating.AGAIN;

      submitReview(
        {
          id: reviewId,
          wordId,
          reviewedAt: new Date().toISOString(),
          kind: ReviewKind.INTRO,
          answer,
        },
        currentCard.term,
      );

      onWordGraded(
        snapshot,
        {
          reviewId,
          wordId,
          term: currentCard.term,
          ratingLabelKey: RATING_LABEL_KEYS[rating],
          rating,
          intervalSeconds: getIntervalForRating(currentNextIntervals, rating),
          intervalDays: null,
          canUndo: true,
        },
        wasNew,
      );
      transitionQueue(res.nextQueue);
    },
    [
      currentCard,
      currentNextIntervals,
      canFlipRef,
      poolCards,
      activeQueue,
      masteredIds,
      missedWordsMap,
      earnedPoints,
      cards,
      globalCards,
      submitReview,
      onWordGraded,
      transitionQueue,
    ],
  );

  const handleRateFlashcard = useCallback(
    (rating: SelfRating) => {
      if (!currentCard || !canFlipRef.current) return;
      const wordId = getCardWordId(currentCard);
      const reviewId = createReviewId();
      const wasNew = isNewWord(currentCard);

      const snapshot: StudyUndoSnapshot = {
        reviewId,
        wordId,
        term: currentCard.term,
        queue: activeQueue,
        masteredIds,
        missedWordsMap,
        earnedPoints,
        restoreFlipped: true,
        wasNewWord: wasNew,
      };

      const res = processSelfRatingStep(currentCard, rating, activeQueue);

      if (res.isMastered) {
        setMasteredIds((prev) => updateMasteredWordIds(prev, currentCard.id));
      } else {
        recordMissedWord(currentCard);
      }
      setEarnedPoints((prev) => prev + res.earnedPointsDelta);

      submitReview(
        {
          id: reviewId,
          wordId,
          reviewedAt: new Date().toISOString(),
          kind: ReviewKind.SELF_RATING,
          rating,
        },
        currentCard.term,
      );

      onWordGraded(
        snapshot,
        {
          reviewId,
          wordId,
          term: currentCard.term,
          ratingLabelKey: RATING_LABEL_KEYS[rating],
          rating,
          intervalSeconds: getIntervalForRating(currentNextIntervals, rating),
          intervalDays: null,
          canUndo: true,
        },
        wasNew,
      );
      transitionQueue(res.nextQueue);
    },
    [
      currentCard,
      currentNextIntervals,
      canFlipRef,
      activeQueue,
      masteredIds,
      missedWordsMap,
      earnedPoints,
      submitReview,
      onWordGraded,
      recordMissedWord,
      transitionQueue,
    ],
  );

  const handleIntroKnown = useCallback(
    () => handleIntroAction(IntroAnswer.KNOWN),
    [handleIntroAction],
  );

  const handleIntroLearn = useCallback(
    () => handleIntroAction(IntroAnswer.LEARN),
    [handleIntroAction],
  );

  return {
    handleRateFlashcard,
    handleIntroKnown,
    handleIntroLearn,
  };
}
