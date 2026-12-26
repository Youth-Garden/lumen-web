import type { ExerciseType, SelfRating } from '@/services/study';
import type { VocabularyWord } from '@/services/vocabulary';

export enum StudySessionMode {
  LEARN_NEW = 'LEARN_NEW',
  PRACTICE = 'PRACTICE',
  FLASHCARD = 'FLASHCARD',
}

export enum StudyExerciseType {
  FLASHCARD = 'FLASHCARD',
  CHOICE_TERM = 'CHOICE_TERM',
  CHOICE_MEANING = 'CHOICE_MEANING',
  TYPING = 'TYPING',
}

export interface ChoiceOption {
  id: string;
  label: string;
  subLabel?: string;
  isCorrect: boolean;
}

export interface StudyQueueItem {
  id: string;
  card: VocabularyWord;
  exerciseType: StudyExerciseType;
  meaningPrompt?: string;
  partOfSpeechPrompt?: string;
  options?: ChoiceOption[];
  isReviewingFailed?: boolean;
  stepIndex?: number;
  totalSteps?: number;
  completedExercises?: ExerciseType[];
  hintsUsed?: number;
}

export interface StudyFeedbackState {
  isOpen: boolean;
  isCorrect: boolean;
  card: VocabularyWord;
  exerciseType?: StudyExerciseType;
  userAnswer?: string;
  correctAnswer: string;
  meaning: string;
  partOfSpeech?: string;
  imageUrl?: string;
  canUndoRetype?: boolean;
}

export interface MissedWordStat {
  card: VocabularyWord;
  errorCount: number;
}

export interface LastReviewState {
  reviewId: string;
  wordId: string;
  term: string;
  ratingLabelKey: 'ratingAgain' | 'ratingHard' | 'ratingGood' | 'ratingEasy';
  rating?: SelfRating;
  intervalSeconds: number | null;
  intervalDays: number | null;
  canUndo: boolean;
}

export interface StudyUndoSnapshot {
  reviewId: string;
  wordId: string;
  term: string;
  queue: StudyQueueItem[];
  masteredIds: string[];
  missedWordsMap: Record<string, MissedWordStat>;
  earnedPoints: number;
  restoreFlipped: boolean;
  restoreHintsUsed?: number;
  wasNewWord: boolean;
}

export interface SessionCompletedStats {
  newWordIds: string[];
  reviewedWordIds: string[];
}
