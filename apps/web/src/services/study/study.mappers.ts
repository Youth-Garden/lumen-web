import { toI18nString } from '@lumen/shared-api';
import {
  definitionPronunciationMapper,
  nextIntervalsMapper,
  wordMemoryMapper,
  type VocabularyWord,
} from '../vocabulary';
import {
  NewPausedReason,
  ReviewOutcome,
  SkipReason,
  type ForecastDay,
  type RecordReviewsResponse,
  type ResetWordResponse,
  type ReviewResultItem,
  type StudyQueueResponse,
  type StudyQueueSummary,
  type StudySettings,
  type StudyWord,
  type UndoReviewResponse,
} from './study.types';

const DEFAULT_NEXT_INTERVALS = {
  again: 600,
  hard: 900,
  good: 86400,
  easy: 345600,
};

export const studyWordMapper = (raw: any): StudyWord => ({
  wordId: raw?.wordId ?? '',
  flashcardId: raw?.flashcardId ?? '',
  folderId: raw?.folderId ?? '',
  folderName: toI18nString(raw?.folderName),
  topic: raw?.topic ? toI18nString(raw.topic) : null,
  term: raw?.term ?? '',
  phonetic: raw?.phonetic ?? null,
  phoneticUs: raw?.phoneticUs ?? null,
  phoneticUk: raw?.phoneticUk ?? null,
  audioUrl: raw?.audioUrl ?? null,
  audioUsUrl: raw?.audioUsUrl ?? null,
  audioUkUrl: raw?.audioUkUrl ?? null,
  imageUrl: raw?.imageUrl ?? null,
  cefrLevel: raw?.cefrLevel ?? null,
  cefrLevelEstimated: Boolean(raw?.cefrLevelEstimated),
  definitions: Array.isArray(raw?.definitions)
    ? raw.definitions
        .filter((def: any) => Boolean(def && typeof def === 'object'))
        .map((def: any) => ({
          id: def.id ?? '',
          partOfSpeech: def.partOfSpeech ?? '',
          definition: toI18nString(def.definition),
          pronunciation: definitionPronunciationMapper(def.pronunciation),
          examples: Array.isArray(def.examples)
            ? def.examples
                .filter((ex: any) => Boolean(ex && typeof ex === 'object'))
                .map((ex: any) => ({
                  id: ex.id ?? '',
                  sentence: toI18nString(ex.sentence),
                }))
            : [],
        }))
    : [],
  memory: wordMemoryMapper(raw?.memory),
  nextIntervals:
    nextIntervalsMapper(raw?.nextIntervals) ?? DEFAULT_NEXT_INTERVALS,
});

const PAUSED_REASONS = new Set<string>(Object.values(NewPausedReason));

export const studyQueueSummaryMapper = (raw: any): StudyQueueSummary => ({
  dueCount: Number(raw?.dueCount ?? 0),
  newCount: Number(raw?.newCount ?? 0),
  newToday: Number(raw?.newToday ?? 0),
  newPerDay: Number(raw?.newPerDay ?? 10),
  reviewsToday: Number(raw?.reviewsToday ?? 0),
  reviewsPerDay: Number(raw?.reviewsPerDay ?? 100),
  newPausedReason:
    typeof raw?.newPausedReason === 'string' &&
    PAUSED_REASONS.has(raw.newPausedReason)
      ? (raw.newPausedReason as NewPausedReason)
      : null,
  isReviewLimitReached: Boolean(raw?.isReviewLimitReached),
});

export const studyQueueMapper = (raw: any): StudyQueueResponse => ({
  items: Array.isArray(raw?.items) ? raw.items.map(studyWordMapper) : [],
  summary: studyQueueSummaryMapper(raw?.summary),
});

export const studyWordToVocabularyWord = (card: StudyWord): VocabularyWord => ({
  id: card.flashcardId || card.wordId,
  flashcardId: card.flashcardId,
  wordId: card.wordId,
  term: card.term,
  topic: card.topic ?? undefined,
  phonetic: card.phonetic ?? undefined,
  phoneticUs: card.phoneticUs ?? undefined,
  phoneticUk: card.phoneticUk ?? undefined,
  audioUrl: card.audioUrl ?? undefined,
  audioUsUrl: card.audioUsUrl ?? undefined,
  audioUkUrl: card.audioUkUrl ?? undefined,
  imageUrl: card.imageUrl ?? undefined,
  cefrLevel: card.cefrLevel ?? undefined,
  cefrLevelEstimated: card.cefrLevelEstimated,
  level: card.memory.level,
  isWilted: card.memory.isDue,
  memory: card.memory,
  nextIntervals: card.nextIntervals,
  definitions: card.definitions,
});

const OUTCOMES = new Set<string>(Object.values(ReviewOutcome));
const SKIP_REASONS = new Set<string>(Object.values(SkipReason));

const reviewResultMapper = (raw: any): ReviewResultItem => ({
  id: raw?.id ?? '',
  wordId: raw?.wordId ?? '',
  outcome:
    typeof raw?.outcome === 'string' && OUTCOMES.has(raw.outcome)
      ? (raw.outcome as ReviewOutcome)
      : ReviewOutcome.APPLIED,
  reason:
    typeof raw?.reason === 'string' && SKIP_REASONS.has(raw.reason)
      ? (raw.reason as SkipReason)
      : null,
  memory: raw?.memory ? wordMemoryMapper(raw.memory) : null,
  nextIntervals: nextIntervalsMapper(raw?.nextIntervals),
});

export const recordReviewsMapper = (raw: any): RecordReviewsResponse => ({
  results: Array.isArray(raw?.results)
    ? raw.results.map(reviewResultMapper)
    : [],
});

export const undoReviewMapper = (raw: any): UndoReviewResponse => ({
  wordId: raw?.wordId ?? '',
  memory: wordMemoryMapper(raw?.memory),
  nextIntervals:
    nextIntervalsMapper(raw?.nextIntervals) ?? DEFAULT_NEXT_INTERVALS,
});

export const resetWordMapper = (raw: any): ResetWordResponse => ({
  wordId: raw?.wordId ?? '',
  memory: wordMemoryMapper(raw?.memory),
});

export const studySettingsMapper = (raw: any): StudySettings => ({
  newPerDay: Number(raw?.newPerDay ?? 10),
  reviewsPerDay: Number(raw?.reviewsPerDay ?? 100),
});

export const forecastDayMapper = (raw: any): ForecastDay => ({
  date: String(raw?.date ?? ''),
  dueCount: Number(raw?.dueCount ?? 0),
});
