'use client';

import type {
  LastReviewState,
  MissedWordStat,
  SessionCompletedStats,
  StudyFeedbackState,
  StudyQueueItem,
  StudySessionMode,
} from '@/features/study/types/study.types';
import type { SelfRating, StudyQueueSummary } from '@/services/study';
import type {
  NextIntervals,
  PronunciationAccent,
  VocabularyWord,
} from '@/services/vocabulary';
import type { RefObject } from 'react';
import type { StudySettings } from './use-study-settings';

export interface UseStudySessionProps {
  cards: VocabularyWord[];
  summary?: StudyQueueSummary;
  selectedTopic?: string;
  isReviewMode?: boolean;
  mode?: StudySessionMode;
  isOpen: boolean;
  onClose: () => void;
}

export interface UseStudySessionReturn {
  mode: StudySessionMode;
  activeQueue: StudyQueueItem[];
  poolCards: VocabularyWord[];
  masteredIds: string[];
  currentItem: StudyQueueItem | null;
  currentCard: VocabularyWord | null;
  currentNextIntervals: NextIntervals | null;
  isFlipped: boolean;
  isFlipGuardActive: boolean;
  isFinished: boolean;
  feedback: StudyFeedbackState | null;
  selectedOptionIndex: number | null;
  progressPercent: number;
  activePhonetic: string;
  currentCardMastery: number;
  canFlipRef: RefObject<boolean>;
  pendingCount: number;
  lastReview: LastReviewState | null;
  noticeText: string | null;
  isUndoing: boolean;
  playingAccent: PronunciationAccent | null;
  isPlaying: boolean;
  failedAudioUrl: string | null;
  missedWordsList: MissedWordStat[];
  sessionStats: SessionCompletedStats;
  settings: StudySettings;
  handleFlip: () => void;
  handleRateFlashcard: (rating: SelfRating) => void;
  handleIntroKnown: () => void;
  handleIntroLearn: () => void;
  handleUndo: () => Promise<void>;
  handleSelectChoiceOption: (optionIndex: number) => void;
  handleSubmitTyping: (input: string, hintsUsed: number) => void;
  handleContinueFeedback: () => void;
  handlePlayUsAudio: () => void;
  handlePlayUkAudio: () => void;
  handlePlayAudio: () => void;
  dismissFeedback: () => void;
}
