import type { Paging } from '@lumen/shared-api';
import type { I18nString } from '@lumen/utils';

import type { BulkSelectionPayload } from '@/shared/hooks/use-table-selection';

export enum CefrLevel {
  A1 = 'A1',
  A2 = 'A2',
  B1 = 'B1',
  B2 = 'B2',
  C1 = 'C1',
  C2 = 'C2',
}

export enum TranslationStatus {
  AI_REJECTED = 'AI_REJECTED',
  AI_UNREVIEWED = 'AI_UNREVIEWED',
  HUMAN_REVIEWED = 'HUMAN_REVIEWED',
  SOURCED = 'SOURCED',
}

export enum MissingWordPart {
  IPA = 'IPA',
  AUDIO = 'AUDIO',
  IMAGE = 'IMAGE',
  DEFINITION = 'DEFINITION',
  EXAMPLE = 'EXAMPLE',
  CEFR = 'CEFR',
}

export enum PartOfSpeech {
  NOUN = 'noun',
  VERB = 'verb',
  ADJECTIVE = 'adjective',
  ADVERB = 'adverb',
  PRONOUN = 'pronoun',
  PREPOSITION = 'preposition',
  CONJUNCTION = 'conjunction',
  INTERJECTION = 'interjection',
  DETERMINER = 'determiner',
  PHRASE = 'phrase',
}

export enum VocabularyErrorCode {
  WORD_ALREADY_EXISTS = 'VOCAB_WORD_ALREADY_EXISTS',
  WORD_NOT_FOUND = 'VOCAB_WORD_NOT_FOUND',
  DELETE_IMPACT_CHANGED = 'VOCAB_DELETE_IMPACT_CHANGED',
  MEDIA_NOT_ALLOWED = 'MEDIA_NOT_ALLOWED',
  VERSION_CONFLICT = 'ADMIN_VERSION_CONFLICT',
}

export interface AdminWordRow {
  id: string;
  term: string;
  phoneticUs: string | null;
  phoneticUk: string | null;
  cefrLevel: CefrLevel | null;
  isCefrEstimated: boolean;
  partOfSpeech: string | null;
  meaning: I18nString;
  translationStatus: TranslationStatus | null;
  missing: MissingWordPart[];
  updatedAt: string;
  version: number;
}

export interface AdminDefinitionPronunciation {
  phoneticUs: string | null;
  phoneticUk: string | null;
  audioUsUrl: string | null;
  audioUkUrl: string | null;
}

export interface AdminWordExample {
  id: string;
  sentence: I18nString;
  source: string | null;
  sourceRef: string | null;
  attribution: string | null;
  translationStatus: TranslationStatus | null;
  reviewReason: string | null;
}

export interface AdminWordDefinition {
  id: string;
  partOfSpeech: string;
  definition: I18nString;
  pronunciation: AdminDefinitionPronunciation | null;
  source: string | null;
  sourceRef: string | null;
  translationSource: string | null;
  translationStatus: TranslationStatus | null;
  reviewReason: string | null;
  synonyms: string[];
  antonyms: string[];
  examples: AdminWordExample[];
}

export interface AdminWordFolderRef {
  id: string;
  name: I18nString;
  topicId: string | null;
  topicName: I18nString | null;
}

export interface AdminWordDetail {
  id: string;
  term: string;
  phoneticUs: string | null;
  phoneticUk: string | null;
  cefrLevel: CefrLevel | null;
  isCefrEstimated: boolean;
  imageUrl: string | null;
  audioUsUrl: string | null;
  audioUkUrl: string | null;
  sources: Record<string, unknown> | null;
  version: number;
  definitions: AdminWordDefinition[];
  folders: AdminWordFolderRef[];
}

export interface AdminWordImpact {
  folders: number;
  privateFolders: number;
  learners: number;
}

export interface AdminWordListParams {
  search?: string;
  level?: string[];
  status?: string[];
  missing?: string[];
  folderId?: string;
  topicId?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface AdminWordExampleInput {
  id?: string;
  sentence: { en: string; vi: string };
}

export interface AdminWordDefinitionInput {
  id?: string;
  partOfSpeech: string;
  definition: { en: string; vi: string };
  pronunciation: AdminDefinitionPronunciation | null;
  synonyms: string[];
  antonyms: string[];
  examples: AdminWordExampleInput[];
}

export interface AdminWordPayload {
  term: string;
  phoneticUs: string | null;
  phoneticUk: string | null;
  cefrLevel: CefrLevel | null;
  confirmCefrLevel?: boolean;
  imageUrl: string | null;
  audioUsUrl: string | null;
  audioUkUrl: string | null;
  definitions: AdminWordDefinitionInput[];
  version?: number;
}

export interface BulkWordLevelPayload {
  selection: BulkSelectionPayload<AdminWordListParams>;
  cefrLevel: CefrLevel | null;
}

export interface BulkDeleteWordsPayload {
  ids: string[];
  expectedLearners: number;
}

export interface BulkMutationResult {
  changed: number;
  unchanged: number;
}

export type AdminWordPage = Paging<AdminWordRow>;
