'use client';

import {
  useState,
  useCallback,
  useRef,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { usePortalWithoutBackdrop } from '@lumen/uikit/portal';
import {
  StudyFeedbackDrawer,
  type StudyFeedbackDrawerData,
} from '@/features/study/components/study-feedback-drawer';
import {
  StudyExerciseType,
  type LastReviewState,
  type MissedWordStat,
  type StudyFeedbackState,
  type StudyQueueItem,
  type StudyUndoSnapshot,
} from '@/features/study/types/study.types';
import {
  buildFeedbackState,
  getCardWordId,
  getNextQueueAfterFeedback,
  isNewWord,
  toApiExerciseType,
  updateMasteredWordIds,
} from '@/features/study/utils/study-session.utils';
import {
  ExerciseResult,
  ExerciseType,
  ReviewKind,
  SelfRating,
  type StudyReviewItem,
} from '@/services/study';
import type { VocabularyWord } from '@/services/vocabulary';
import { SoundEffectEnum } from '@/shared/types';
import { soundHelper } from '@/shared/utils';
import { createReviewId } from '../utils/offline-review-queue';

export interface UseStudyAnswerValidationProps {
  currentCard: VocabularyWord | null;
  currentItem: StudyQueueItem | null;
  activeQueue: StudyQueueItem[];
  masteredIds: string[];
  missedWordsMap: Record<string, MissedWordStat>;
  earnedPoints: number;
  poolCards: VocabularyWord[];
  cards: VocabularyWord[];
  globalCards: VocabularyWord[];
  soundEffectsEnabled?: boolean;
  setActiveQueue: (items: StudyQueueItem[]) => void;
  setMasteredIds: Dispatch<SetStateAction<string[]>>;
  setEarnedPoints: Dispatch<SetStateAction<number>>;
  recordMissedWord: (card: VocabularyWord) => void;
  submitReview: (payload: StudyReviewItem, term: string) => void;
  onWordGraded: (
    snapshot: StudyUndoSnapshot,
    banner: LastReviewState,
    wasNewWord: boolean,
  ) => void;
  onUndoLastReview: () => Promise<void>;
}

export function useStudyAnswerValidation({
  currentCard,
  currentItem,
  activeQueue,
  masteredIds,
  missedWordsMap,
  earnedPoints,
  poolCards,
  cards,
  globalCards,
  soundEffectsEnabled = true,
  setActiveQueue,
  setMasteredIds,
  setEarnedPoints,
  recordMissedWord,
  submitReview,
  onWordGraded,
  onUndoLastReview,
}: UseStudyAnswerValidationProps) {
  const [presentFeedback, dismissFeedback] =
    usePortalWithoutBackdrop<StudyFeedbackDrawerData>(StudyFeedbackDrawer, {
      key: 'study_feedback_drawer',
    });
  const handleContinueFeedbackRef = useRef<() => void>(() => {});
  const handleUndoRetypeRef = useRef<() => void>(() => {});
  const [feedback, setFeedback] = useState<StudyFeedbackState | null>(null);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(
    null,
  );

  const handleVerifyAnswer = useCallback(
    (isCorrect: boolean, userAnswer?: string, hintsUsed = 0) => {
      if (!currentCard || !currentItem) return;
      if (soundEffectsEnabled) {
        soundHelper.play(
          isCorrect
            ? SoundEffectEnum.STUDY_CORRECT
            : SoundEffectEnum.STUDY_INCORRECT,
        );
      }

      const feedbackState = buildFeedbackState(
        currentCard,
        isCorrect,
        userAnswer,
        currentItem.exerciseType,
      );
      setFeedback(feedbackState);
      presentFeedback({
        feedback: feedbackState,
        onContinue: () => handleContinueFeedbackRef.current(),
        onUndoRetype: feedbackState.canUndoRetype
          ? () => handleUndoRetypeRef.current()
          : undefined,
      });

      const apiExercise = toApiExerciseType(currentItem.exerciseType);
      const prevExercises = currentItem.completedExercises ?? [];
      const combinedExercises = apiExercise
        ? Array.from(new Set([...prevExercises, apiExercise]))
        : prevExercises;
      const totalHints = (currentItem.hintsUsed ?? 0) + hintsUsed;

      if (!isCorrect) {
        recordMissedWord(currentCard);
      }

      const shouldSendReview =
        !isCorrect ||
        (isCorrect && currentItem.exerciseType === StudyExerciseType.TYPING);

      if (shouldSendReview && combinedExercises.length > 0) {
        const wordId = getCardWordId(currentCard);
        const reviewId = createReviewId();
        const wasNew = isNewWord(currentCard);
        const exercisesPayload =
          isCorrect && !combinedExercises.includes(ExerciseType.TYPING)
            ? [...combinedExercises, ExerciseType.TYPING]
            : combinedExercises;

        const restoredQueue = activeQueue.map((item, idx) =>
          idx === 0 ? { ...item, hintsUsed: totalHints } : item,
        );

        const snapshot: StudyUndoSnapshot = {
          reviewId,
          wordId,
          term: currentCard.term,
          queue: restoredQueue,
          masteredIds,
          missedWordsMap,
          earnedPoints,
          restoreFlipped: false,
          restoreHintsUsed: totalHints,
          wasNewWord: wasNew,
        };

        submitReview(
          {
            id: reviewId,
            wordId,
            reviewedAt: new Date().toISOString(),
            kind: ReviewKind.EXERCISE,
            result: isCorrect ? ExerciseResult.PASSED : ExerciseResult.FAILED,
            exercises: exercisesPayload,
            hintsUsed: totalHints,
          },
          currentCard.term,
        );

        const rating = !isCorrect
          ? SelfRating.AGAIN
          : totalHints > 0
            ? SelfRating.HARD
            : SelfRating.GOOD;

        onWordGraded(
          snapshot,
          {
            reviewId,
            wordId,
            term: currentCard.term,
            ratingLabelKey:
              rating === SelfRating.AGAIN
                ? 'ratingAgain'
                : rating === SelfRating.HARD
                  ? 'ratingHard'
                  : 'ratingGood',
            rating,
            intervalSeconds: null,
            intervalDays: null,
            canUndo: true,
          },
          wasNew,
        );
      }

      setEarnedPoints((prev) => prev + (isCorrect ? 1.0 : 0.3));
    },
    [
      currentCard,
      currentItem,
      activeQueue,
      masteredIds,
      missedWordsMap,
      earnedPoints,
      soundEffectsEnabled,
      submitReview,
      onWordGraded,
      recordMissedWord,
      presentFeedback,
    ],
  );

  const handleSelectChoiceOption = useCallback(
    (optionIndex: number) => {
      if (feedback || selectedOptionIndex !== null) return;
      const option = currentItem?.options?.[optionIndex];
      if (option) {
        setSelectedOptionIndex(optionIndex);
        handleVerifyAnswer(option.isCorrect, option.label, 0);
      }
    },
    [feedback, selectedOptionIndex, currentItem, handleVerifyAnswer],
  );

  const handleSubmitTyping = useCallback(
    (input: string, hintsUsed = 0) => {
      if (currentCard) {
        const isCorrect =
          input.trim().toLowerCase() === currentCard.term.trim().toLowerCase();
        handleVerifyAnswer(isCorrect, input.trim(), hintsUsed);
      }
    },
    [currentCard, handleVerifyAnswer],
  );

  const handleContinueFeedback = useCallback(() => {
    dismissFeedback();
    if (feedback && currentCard && currentItem) {
      const res = getNextQueueAfterFeedback(
        activeQueue,
        currentCard,
        currentItem,
        poolCards,
        feedback.isCorrect,
        cards,
        globalCards,
      );
      if (res.isMastered) {
        setMasteredIds((prev) => updateMasteredWordIds(prev, currentCard.id));
      }
      setFeedback(null);
      setSelectedOptionIndex(null);
      setActiveQueue(res.nextQueue);
    }
  }, [
    feedback,
    currentCard,
    currentItem,
    activeQueue,
    poolCards,
    cards,
    globalCards,
    dismissFeedback,
    setActiveQueue,
  ]);

  const handleUndoRetype = useCallback(() => {
    dismissFeedback();
    setFeedback(null);
    setSelectedOptionIndex(null);
    void onUndoLastReview();
  }, [dismissFeedback, onUndoLastReview]);

  handleContinueFeedbackRef.current = handleContinueFeedback;
  handleUndoRetypeRef.current = handleUndoRetype;

  const resetAnswerState = useCallback(() => {
    dismissFeedback();
    setFeedback(null);
    setSelectedOptionIndex(null);
  }, [dismissFeedback]);

  return {
    feedback,
    selectedOptionIndex,
    handleVerifyAnswer,
    handleSelectChoiceOption,
    handleSubmitTyping,
    handleContinueFeedback,
    resetAnswerState,
    dismissFeedback,
  };
}
