import type { I18nString } from '@lumen/utils';
import type {
  NextIntervals,
  VocabularyDefinition,
  VocabularyWord,
  WordMemory,
} from '../vocabulary';

export enum StudyQueueMode {
  LEARN = 'LEARN',
  REVIEW = 'REVIEW',
  NEW = 'NEW',
  AHEAD = 'AHEAD',
}

export enum NewPausedReason {
  DAILY_LIMIT = 'DAILY_LIMIT',
  REVIEW_BACKLOG = 'REVIEW_BACKLOG',
}

export enum ReviewKind {
  INTRO = 'INTRO',
  EXERCISE = 'EXERCISE',
  SELF_RATING = 'SELF_RATING',
}

export enum IntroAnswer {
  KNOWN = 'KNOWN',
  LEARN = 'LEARN',
}

export enum ExerciseResult {
  PASSED = 'PASSED',
  FAILED = 'FAILED',
}

export enum ExerciseType {
  CHOICE_TERM = 'CHOICE_TERM',
  CHOICE_MEANING = 'CHOICE_MEANING',
  TYPING = 'TYPING',
}

export enum SelfRating {
  AGAIN = 'AGAIN',
  HARD = 'HARD',
  GOOD = 'GOOD',
  EASY = 'EASY',
}

export enum ReviewOutcome {
  APPLIED = 'APPLIED',
  DUPLICATE = 'DUPLICATE',
  SKIPPED = 'SKIPPED',
}

export enum SkipReason {
  WORD_NOT_AVAILABLE = 'WORD_NOT_AVAILABLE',
  ALREADY_STARTED = 'ALREADY_STARTED',
}

export interface StudyWord {
  wordId: string;
  flashcardId: string;
  folderId: string;
  folderName: I18nString;
  topic: I18nString | null;
  term: string;
  phonetic: string | null;
  phoneticUs: string | null;
  phoneticUk: string | null;
  audioUrl: string | null;
  audioUsUrl: string | null;
  audioUkUrl: string | null;
  imageUrl: string | null;
  cefrLevel: string | null;
  cefrLevelEstimated: boolean;
  definitions: VocabularyDefinition[];
  memory: WordMemory;
  nextIntervals: NextIntervals;
}

export interface StudyQueueSummary {
  dueCount: number;
  newCount: number;
  newToday: number;
  newPerDay: number;
  reviewsToday: number;
  reviewsPerDay: number;
  newPausedReason: NewPausedReason | null;
  isReviewLimitReached: boolean;
}

export interface StudyQueueResponse {
  items: StudyWord[];
  summary: StudyQueueSummary;
}

export interface StudyQueueParams {
  mode: StudyQueueMode;
  folderId?: string;
  topic?: string;
  limit?: number;
  newLimit?: number;
  ignoreDailyLimits?: boolean;
}

export interface StudyReviewItem {
  id: string;
  wordId: string;
  reviewedAt: string;
  kind: ReviewKind;
  answer?: IntroAnswer;
  result?: ExerciseResult;
  exercises?: ExerciseType[];
  hintsUsed?: number;
  rating?: SelfRating;
  answerMs?: number;
}

export interface RecordReviewsRequest {
  sentAt: string;
  reviews: StudyReviewItem[];
}

export interface ReviewResultItem {
  id: string;
  wordId: string;
  outcome: ReviewOutcome;
  reason: SkipReason | null;
  memory: WordMemory | null;
  nextIntervals: NextIntervals | null;
}

export interface RecordReviewsResponse {
  results: ReviewResultItem[];
}

export interface UndoReviewResponse {
  wordId: string;
  memory: WordMemory;
  nextIntervals: NextIntervals;
}

export interface ResetWordResponse {
  wordId: string;
  memory: WordMemory;
}

export interface StudySettings {
  newPerDay: number;
  reviewsPerDay: number;
}

export interface ForecastDay {
  date: string;
  dueCount: number;
}

export type CardWithProgress = VocabularyWord;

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
