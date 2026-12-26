import type { I18nString } from '@lumen/utils';
import type { Paging } from '@lumen/shared-api';

export enum WordRelationType {
  SYNONYM = 'SYNONYM',
  ANTONYM = 'ANTONYM',
  RELATED = 'RELATED',
}

export interface WordRelation {
  id: string;
  sourceWordId: string;
  definitionId?: string | null;
  targetWordId?: string | null;
  targetTerm: string;
  relationType: WordRelationType;
  displayOrder: number;
}

export interface VocabularyExample {
  id: string;
  sentence: I18nString;
}

export interface DefinitionPronunciation {
  phoneticUs: string | null;
  phoneticUk: string | null;
  audioUsUrl: string | null;
  audioUkUrl: string | null;
}

export interface VocabularyDefinition {
  id: string;
  partOfSpeech: string;
  definition: I18nString;
  pronunciation: DefinitionPronunciation | null;
  examples: VocabularyExample[];
  relations?: WordRelation[];
}

export enum MemoryStage {
  NEW = 'NEW',
  LEARNING = 'LEARNING',
  REVIEW = 'REVIEW',
  RELEARNING = 'RELEARNING',
}

export interface WordMemory {
  stage: MemoryStage;
  level: number;
  isDue: boolean;
  dueAt: string | null;
  lastReviewedAt: string | null;
  intervalDays: number | null;
  recallPercent: number | null;
}

export interface NextIntervals {
  again: number;
  hard: number;
  good: number;
  easy: number;
}

export interface VocabularyWord {
  id: string;
  term: string;
  topic?: I18nString;
  topicImageUrl?: string;
  phonetic?: string;
  phoneticUs?: string;
  phoneticUk?: string;
  audioUrl?: string;
  audioUsUrl?: string;
  audioUkUrl?: string;
  cefrLevel?: string;
  cefrLevelEstimated?: boolean;
  imageUrl?: string;
  level?: number;
  learningStep?: number;
  isWilted?: boolean;
  memory?: WordMemory;
  nextIntervals?: NextIntervals | null;
  flashcardId?: string;
  wordId?: string;
  errorRate?: number;
  definitions: VocabularyDefinition[];
  relations?: WordRelation[];
}

export interface Folder {
  id: string;
  name: I18nString;
  description?: I18nString | null;
  category?: I18nString | null;
  imageUrl?: string | null;
  isSystem: boolean;
  wordCount: number;
  learnedCount: number;
  dueCount: number;
}

export interface FolderTopic {
  id: string;
  folderId?: string;
  folderName?: I18nString;
  name: I18nString;
  topic: I18nString;
  imageUrl?: string | null;
  topicImageUrl: string | null;
  orderIndex?: number;
  count: number;
  learnedCount: number;
  dueCount: number;
}

export type FolderWordsPage = Paging<VocabularyWord>;

export interface CreateFolderPayload {
  name: string;
  description?: string;
}

export interface UpdateFolderPayload {
  name?: string;
  description?: string | null;
}

export interface CreateFlashcardPayload {
  folderId: string;
  wordId: string;
}

export enum PronunciationAccent {
  US = 'us',
  UK = 'uk',
}

export interface MemoryStageLevel {
  level: number;
  count: number;
}

export interface VocabularyOverview {
  totalLearnedWords: number;
  dueCount?: number;
  memoryLevels: MemoryStageLevel[];
  frequentlyMissedWords: VocabularyWord[];
}
