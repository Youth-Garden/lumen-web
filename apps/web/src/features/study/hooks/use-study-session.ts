'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useQueue, useToggle } from '@lumen/hooks';
import {
  StudyExerciseType,
  type LastReviewState,
  type MissedWordStat,
  type SessionCompletedStats,
  type StudyQueueItem,
  type StudyUndoSnapshot,
} from '@/features/study/types/study.types';
import {
  calculateCumulativeProgressPercent,
  calculateTargetSessionPoints,
  createInitialStudyQueue,
  getCardWordId,
  recordMissedWordItem,
  sortMissedWords,
} from '@/features/study/utils/study-session.utils';
import { NewPausedReason } from '@/services/study';
import type {
  NextIntervals,
  VocabularyWord,
  WordMemory,
} from '@/services/vocabulary';
import { useVocabularyWords } from '@/features/vocabulary/hooks';
import { FLIP_GUARD_MS } from '../constants';
import { useReviewSync, type ReviewSyncNotice } from './use-review-sync';
import { useStudyAnswerValidation } from './use-study-answer-validation';
import { useStudyAudio } from './use-study-audio';
import { useStudyFlashcardActions } from './use-study-flashcard-actions';
import { useStudyPool } from './use-study-pool';
import type {
  UseStudySessionProps,
  UseStudySessionReturn,
} from './use-study-session.types';
import { useStudySessionQuota } from './use-study-session-quota';
import { useStudySettings } from './use-study-settings';
import { useStudyShortcuts } from './use-study-shortcuts';

export function useStudySession({
  cards,
  summary,
  selectedTopic,
  isReviewMode = false,
  mode,
  isOpen,
  onClose,
}: UseStudySessionProps): UseStudySessionReturn {
  const t = useTranslations('Vocabulary.Study');
  const { settings } = useStudySettings();
  const sessionQuota = useStudySessionQuota(isOpen);
  const { resolvedMode, poolCards } = useStudyPool({
    cards,
    selectedTopic,
    mode,
    isReviewMode,
    sessionQuota,
  });

  const { data: globalWordsRes } = useVocabularyWords(
    { limit: 100 },
    { enabled: isOpen },
  );
  const globalCards = useMemo(
    () => globalWordsRes?.items || [],
    [globalWordsRes],
  );

  const studyQueue = useQueue<StudyQueueItem>([]);
  const activeQueue = studyQueue.queue;
  const setActiveQueue = studyQueue.set;
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [isFlipped, toggleFlipped, setIsFlipped] = useToggle(false);
  const [isFlipGuardActive, setIsFlipGuardActive] = useState(false);
  const [missedWordsMap, setMissedWordsMap] = useState<
    Record<string, MissedWordStat>
  >({});
  const [wordLevelMap, setWordLevelMap] = useState<Record<string, number>>({});
  const [nextIntervalsMap, setNextIntervalsMap] = useState<
    Record<string, NextIntervals | null>
  >({});
  const [earnedPoints, setEarnedPoints] = useState(0);
  const [lastReview, setLastReview] = useState<LastReviewState | null>(null);
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [isUndoing, setIsUndoing] = useState(false);
  const [sessionStats, setSessionStats] = useState<SessionCompletedStats>({
    newWordIds: [],
    reviewedWordIds: [],
  });
  const undoSnapshotRef = useRef<StudyUndoSnapshot | null>(null);
  const canFlipRef = useRef(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const isInitializedRef = useRef(false);

  const currentItem = studyQueue.first || null;
  const currentCard = currentItem?.card || null;
  const isFinished =
    isInitialized && poolCards.length > 0 && studyQueue.size === 0;

  const handleWordStateUpdated = useCallback(
    (
      wordId: string,
      memory: WordMemory | null,
      nextIntervals: NextIntervals | null,
      reviewId?: string,
    ) => {
      setNextIntervalsMap((prev) => ({ ...prev, [wordId]: nextIntervals }));
      if (memory) {
        setWordLevelMap((prev) => ({ ...prev, [wordId]: memory.level }));
        if (reviewId && memory.intervalDays !== null) {
          setLastReview((prev) =>
            prev && prev.reviewId === reviewId
              ? { ...prev, intervalDays: memory.intervalDays }
              : prev,
          );
        }
      }
    },
    [],
  );

  const handleSyncNotice = useCallback(
    (notice: ReviewSyncNotice) => {
      if (notice.type === 'offline') {
        setNoticeText(t('offlineNotice'));
      } else if (notice.type === 'validation_error') {
        setNoticeText(t('validationSyncError'));
      } else if (notice.type === 'undo_queued_failed') {
        setNoticeText(t('queuedUndoFailed', { term: notice.term }));
      }
    },
    [t],
  );

  const { pendingCount, submitReview, undoReview } = useReviewSync({
    onWordStateUpdated: handleWordStateUpdated,
    onNotice: handleSyncNotice,
  });

  const targetPoints = useMemo(
    () => calculateTargetSessionPoints(poolCards, resolvedMode),
    [poolCards, resolvedMode],
  );
  const progressPercent = useMemo(
    () =>
      isInitialized
        ? calculateCumulativeProgressPercent(
            earnedPoints,
            targetPoints,
            isFinished,
          )
        : 0,
    [isInitialized, earnedPoints, targetPoints, isFinished],
  );

  const initializeSession = useCallback(() => {
    setActiveQueue(
      createInitialStudyQueue(poolCards, resolvedMode, cards, globalCards),
    );
    setMasteredIds([]);
    setIsFlipped(false);
    setMissedWordsMap({});
    setEarnedPoints(0);
    setLastReview(null);
    undoSnapshotRef.current = null;
    setSessionStats({ newWordIds: [], reviewedWordIds: [] });

    const initialIntervals: Record<string, NextIntervals | null> = {};
    const initialLevels: Record<string, number> = {};
    for (const card of poolCards) {
      const wordId = getCardWordId(card);
      initialIntervals[wordId] = card.nextIntervals ?? null;
      initialLevels[wordId] = card.memory?.level ?? card.level ?? 0;
    }
    setNextIntervalsMap(initialIntervals);
    setWordLevelMap(initialLevels);
    setNoticeText(
      summary?.newPausedReason === NewPausedReason.REVIEW_BACKLOG
        ? t('Limits.backlogSessionNotice')
        : null,
    );
    setIsInitialized(true);
  }, [poolCards, resolvedMode, cards, globalCards, summary, t]);

  useEffect(() => {
    if (isOpen && poolCards.length > 0 && !isInitializedRef.current) {
      isInitializedRef.current = true;
      initializeSession();
    }
    if (!isOpen) {
      isInitializedRef.current = false;
      setIsInitialized(false);
    }
  }, [isOpen, poolCards, initializeSession]);

  useEffect(() => {
    if (!currentItem?.id) return;
    canFlipRef.current = false;
    const timer = setTimeout(() => {
      canFlipRef.current = true;
    }, 150);
    return () => clearTimeout(timer);
  }, [currentItem?.id]);

  useEffect(() => {
    if (!isFlipped) {
      setIsFlipGuardActive(false);
      return;
    }
    setIsFlipGuardActive(true);
    const timer = setTimeout(() => {
      setIsFlipGuardActive(false);
    }, FLIP_GUARD_MS);
    return () => clearTimeout(timer);
  }, [isFlipped]);

  const currentWordId = currentCard ? getCardWordId(currentCard) : '';
  const currentCardMastery = currentWordId
    ? (wordLevelMap[currentWordId] ??
      currentCard?.memory?.level ??
      currentCard?.level ??
      0)
    : 0;
  const currentNextIntervals = currentWordId
    ? (nextIntervalsMap[currentWordId] ?? null)
    : null;

  const recordMissedWord = useCallback((card: VocabularyWord) => {
    setMissedWordsMap((prev) => recordMissedWordItem(prev, card));
  }, []);

  const transitionQueue = useCallback(
    (nextQueue: StudyQueueItem[]) => {
      canFlipRef.current = false;
      setIsFlipped(false);
      setActiveQueue(nextQueue);
    },
    [setActiveQueue],
  );

  const handleFlip = useCallback(() => {
    if (canFlipRef.current) toggleFlipped();
  }, [toggleFlipped]);

  const handleWordGraded = useCallback(
    (
      snapshot: StudyUndoSnapshot,
      banner: LastReviewState,
      wasNewWord: boolean,
    ) => {
      undoSnapshotRef.current = snapshot;
      setLastReview(banner);
      setNoticeText(null);
      setNextIntervalsMap((prev) => ({ ...prev, [snapshot.wordId]: null }));
      setSessionStats((prev) => {
        if (wasNewWord) {
          return prev.newWordIds.includes(snapshot.wordId)
            ? prev
            : { ...prev, newWordIds: [...prev.newWordIds, snapshot.wordId] };
        }
        return prev.reviewedWordIds.includes(snapshot.wordId)
          ? prev
          : {
              ...prev,
              reviewedWordIds: [...prev.reviewedWordIds, snapshot.wordId],
            };
      });
    },
    [],
  );

  const handleUndo = useCallback(async () => {
    const snapshot = undoSnapshotRef.current;
    if (!snapshot || isUndoing) return;

    setIsUndoing(true);
    try {
      const result = await undoReview(
        snapshot.reviewId,
        snapshot.wordId,
        snapshot.term,
      );

      if (result.status === 'undone' || result.status === 'queued') {
        undoSnapshotRef.current = null;
        setLastReview(null);
        setActiveQueue(snapshot.queue);
        setMasteredIds(snapshot.masteredIds);
        setMissedWordsMap(snapshot.missedWordsMap);
        setEarnedPoints(snapshot.earnedPoints);
        setIsFlipped(snapshot.restoreFlipped);
        setSessionStats((prev) => ({
          newWordIds: prev.newWordIds.filter((id) => id !== snapshot.wordId),
          reviewedWordIds: prev.reviewedWordIds.filter(
            (id) => id !== snapshot.wordId,
          ),
        }));
        setNoticeText(t('undoneNotice', { term: snapshot.term }));
      } else if (result.status === 'not_undoable') {
        undoSnapshotRef.current = null;
        setLastReview((prev) => (prev ? { ...prev, canUndo: false } : null));
        setNoticeText(t('cannotUndoAnymore'));
      } else {
        setNoticeText(t('undoFailedRetry'));
      }
    } finally {
      setIsUndoing(false);
    }
  }, [isUndoing, undoReview, setActiveQueue, t]);

  const flashcardActions = useStudyFlashcardActions({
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
    onWordGraded: handleWordGraded,
    transitionQueue,
    setMasteredIds,
    setEarnedPoints,
    recordMissedWord,
  });

  const answerValidation = useStudyAnswerValidation({
    currentCard,
    currentItem,
    activeQueue,
    masteredIds,
    missedWordsMap,
    earnedPoints,
    poolCards,
    cards,
    globalCards,
    soundEffectsEnabled: settings.soundEffectsEnabled,
    setActiveQueue,
    setMasteredIds,
    setEarnedPoints,
    recordMissedWord,
    submitReview,
    onWordGraded: handleWordGraded,
    onUndoLastReview: handleUndo,
  });

  const audioState = useStudyAudio({
    currentCard,
    itemId: currentItem?.id,
    exerciseType: currentItem?.exerciseType,
    autoPlayAudio: settings.autoPlayAudio,
    accent: settings.accent,
    isOpen,
    isFinished,
  });

  useStudyShortcuts({
    isOpen,
    isFinished,
    isFlipped,
    isFlipGuardActive,
    isFeedbackOpen: Boolean(answerValidation.feedback?.isOpen),
    exerciseType: currentItem?.exerciseType || StudyExerciseType.FLASHCARD,
    mode: resolvedMode,
    canFlipRef,
    onFlip: handleFlip,
    onRateFlashcard: flashcardActions.handleRateFlashcard,
    onIntroKnown: flashcardActions.handleIntroKnown,
    onIntroLearn: flashcardActions.handleIntroLearn,
    onUndo: () => {
      if (lastReview?.canUndo) void handleUndo();
    },
    onSelectChoice: answerValidation.handleSelectChoiceOption,
    onContinueFeedback: answerValidation.handleContinueFeedback,
    onPlayUsAudio: audioState.handlePlayUsAudio,
    onPlayUkAudio: audioState.handlePlayUkAudio,
    onReplayAudio: audioState.handlePlayAudio,
    onClose,
  });

  const missedWordsList = useMemo(
    () => sortMissedWords(missedWordsMap),
    [missedWordsMap],
  );

  return {
    mode: resolvedMode,
    activeQueue,
    poolCards,
    masteredIds,
    currentItem,
    currentCard,
    currentNextIntervals,
    isFlipped,
    isFlipGuardActive,
    isFinished,
    feedback: answerValidation.feedback,
    selectedOptionIndex: answerValidation.selectedOptionIndex,
    progressPercent,
    activePhonetic: audioState.activePhonetic,
    currentCardMastery,
    canFlipRef,
    pendingCount,
    lastReview,
    noticeText,
    isUndoing,
    playingAccent: audioState.playingAccent,
    isPlaying: audioState.isPlaying,
    failedAudioUrl: audioState.failedAudioUrl,
    missedWordsList,
    sessionStats,
    settings,
    handleFlip,
    handleRateFlashcard: flashcardActions.handleRateFlashcard,
    handleIntroKnown: flashcardActions.handleIntroKnown,
    handleIntroLearn: flashcardActions.handleIntroLearn,
    handleUndo,
    handleSelectChoiceOption: answerValidation.handleSelectChoiceOption,
    handleSubmitTyping: answerValidation.handleSubmitTyping,
    handleContinueFeedback: answerValidation.handleContinueFeedback,
    handlePlayUsAudio: audioState.handlePlayUsAudio,
    handlePlayUkAudio: audioState.handlePlayUkAudio,
    handlePlayAudio: audioState.handlePlayAudio,
    dismissFeedback: answerValidation.dismissFeedback,
  };
}
