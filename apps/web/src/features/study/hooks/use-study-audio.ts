'use client';

import { useCallback, useEffect, useMemo } from 'react';
import { useTimeout } from '@lumen/hooks';
import { usePronunciation } from '@/shared/hooks';
import {
  hasDefinitionPronunciation,
  PronunciationAccent,
  type VocabularyWord,
} from '@/services/vocabulary';
import { StudyExerciseType } from '@/features/study/types/study.types';

export interface UseStudyAudioProps {
  currentCard: VocabularyWord | null;
  /** Queue item on screen; its word plays once each time this changes. */
  itemId?: string;
  exerciseType?: StudyExerciseType;
  autoPlayAudio: boolean;
  accent: string;
  isOpen: boolean;
  isFinished: boolean;
}

export function useStudyAudio({
  currentCard,
  itemId,
  exerciseType,
  autoPlayAudio,
  accent,
  isOpen,
  isFinished,
}: UseStudyAudioProps) {
  const {
    playPronunciation,
    stopPronunciation,
    isPlaying,
    playingAccent,
    failedAudioUrl,
  } = usePronunciation();

  const allowSpeechFallback = !hasDefinitionPronunciation(currentCard);

  useEffect(() => {
    if (!isOpen || isFinished) return;
    return stopPronunciation;
  }, [itemId, isOpen, isFinished, stopPronunciation]);

  const activePhonetic = useMemo(() => {
    if (!currentCard) return '';
    if (accent === PronunciationAccent.UK && currentCard.phoneticUk) {
      return currentCard.phoneticUk;
    }
    return currentCard.phoneticUs || currentCard.phonetic || '';
  }, [currentCard, accent]);

  const handlePlayUsAudio = useCallback(() => {
    if (!currentCard) return;
    playPronunciation({
      term: currentCard.term,
      audioUrl: currentCard.audioUrl || undefined,
      audioUsUrl: currentCard.audioUsUrl || undefined,
      accent: PronunciationAccent.US,
      allowSpeechFallback,
    });
  }, [currentCard, allowSpeechFallback, playPronunciation]);

  const handlePlayUkAudio = useCallback(() => {
    if (!currentCard) return;
    playPronunciation({
      term: currentCard.term,
      audioUkUrl: currentCard.audioUkUrl || undefined,
      accent: PronunciationAccent.UK,
      allowSpeechFallback,
    });
  }, [currentCard, allowSpeechFallback, playPronunciation]);

  const handlePlayAudio = useCallback(() => {
    if (accent === 'uk') handlePlayUkAudio();
    else handlePlayUsAudio();
  }, [accent, handlePlayUkAudio, handlePlayUsAudio]);

  const hasAutoPlayAudio =
    allowSpeechFallback ||
    Boolean(
      accent === PronunciationAccent.UK
        ? currentCard?.audioUkUrl
        : currentCard?.audioUsUrl || currentCard?.audioUrl,
    );

  const delay =
    isOpen &&
    !isFinished &&
    currentCard &&
    autoPlayAudio &&
    hasAutoPlayAudio &&
    (exerciseType === StudyExerciseType.FLASHCARD ||
      exerciseType === StudyExerciseType.CHOICE_MEANING)
      ? 250
      : null;

  useTimeout(handlePlayAudio, delay, itemId);

  return {
    activePhonetic,
    isPlaying,
    playingAccent,
    failedAudioUrl,
    handlePlayUsAudio,
    handlePlayUkAudio,
    handlePlayAudio,
  };
}
