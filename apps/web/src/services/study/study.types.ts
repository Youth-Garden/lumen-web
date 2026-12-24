import type { I18nString } from '@/shared/types';
import type { VocabularyDefinition, VocabularyWord } from '../vocabulary';

export interface DueWord {
  flashcardId: string;
  wordId: string;
  term: string;
  folderId: string;
  folderName: I18nString;
  masteryScore: number;
  level: number;
  isWilted: boolean;
  learningStep: number;
  reviewCountAtCurrentLevel: number;
  intervalDays: number;
  nextReviewAt?: string;
  phonetic?: string;
  phoneticUs?: string;
  phoneticUk?: string;
  audioUrl?: string;
  audioUsUrl?: string;
  audioUkUrl?: string;
  imageUrl?: string;
  definitions?: VocabularyDefinition[];
}

export interface CardWithProgress extends VocabularyWord {
  flashcardId?: string;
  masteryScore?: number;
  level?: number;
  isWilted?: boolean;
  learningStep?: number;
  reviewCountAtCurrentLevel?: number;
  intervalDays?: number;
  nextReviewAt?: string;
}

export enum FlashcardRating {
  WRONG = 'WRONG',
  CORRECT = 'CORRECT',
  FAST_TRACK_TEMP = 'FAST_TRACK_TEMP',
  FAST_TRACK_KNOWN = 'FAST_TRACK_KNOWN',
}

export interface ReviewFlashcardPayload {
  flashcardId: string;
  quality?: FlashcardRating;
  isCorrect?: boolean;
  isFastTrackKnown?: boolean;
  isFastTrackTempMemory?: boolean;
  isResetToUnlearned?: boolean;
}

export interface ReviewFlashcardRequest {
  flashcardId: string;
  isCorrect: boolean;
  isFastTrackKnown?: boolean;
  isFastTrackTempMemory?: boolean;
  isResetToUnlearned?: boolean;
}

export interface BatchReviewFlashcardsPayload {
  reviews: ReviewFlashcardPayload[];
}

export enum LessonQuotaPreset {
  FEW = 'FEW',
  MODERATE = 'MODERATE',
  MANY = 'MANY',
  A_LOT = 'A_LOT',
}

export interface LessonQuotaConfig {
  preset: LessonQuotaPreset;
  targetCount: number;
  minCount: number;
  maxCount: number;
  newWordsCount: number;
}
