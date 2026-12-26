import { pagingMapper, toI18nString } from '@lumen/shared-api';

import {
  CefrLevel,
  MissingWordPart,
  TranslationStatus,
  type AdminDefinitionPronunciation,
  type AdminWordDetail,
  type AdminWordDefinition,
  type AdminWordExample,
  type AdminWordFolderRef,
  type AdminWordImpact,
  type AdminWordRow,
  type BulkMutationResult,
} from './vocabulary.types';

const toNullableString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null;

const pronunciationMapper = (
  raw: unknown,
): AdminDefinitionPronunciation | null => {
  if (typeof raw !== 'object' || raw === null) return null;
  const record = raw as Record<string, unknown>;
  return {
    phoneticUs: toNullableString(record.phoneticUs),
    phoneticUk: toNullableString(record.phoneticUk),
    audioUsUrl: toNullableString(record.audioUsUrl),
    audioUkUrl: toNullableString(record.audioUkUrl),
  };
};

export const adminWordRowMapper = (raw: any): AdminWordRow => ({
  id: String(raw?.id ?? ''),
  term: String(raw?.term ?? ''),
  phoneticUs: toNullableString(raw?.phoneticUs),
  phoneticUk: toNullableString(raw?.phoneticUk),
  cefrLevel: (raw?.cefrLevel as CefrLevel) ?? null,
  isCefrEstimated: Boolean(raw?.isCefrEstimated),
  partOfSpeech: toNullableString(raw?.partOfSpeech),
  meaning: toI18nString(raw?.meaning),
  translationStatus: (raw?.translationStatus as TranslationStatus) ?? null,
  missing: Array.isArray(raw?.missing)
    ? (raw.missing as MissingWordPart[])
    : [],
  updatedAt: String(raw?.updatedAt ?? ''),
  version: Number(raw?.version ?? 1),
});

export const adminWordListMapper = (raw: any) =>
  pagingMapper(raw, adminWordRowMapper);

const exampleMapper = (raw: any): AdminWordExample => ({
  id: String(raw?.id ?? ''),
  sentence: toI18nString(raw?.sentence),
  source: toNullableString(raw?.source),
  sourceRef: toNullableString(raw?.sourceRef),
  attribution: toNullableString(raw?.attribution),
  translationStatus: (raw?.translationStatus as TranslationStatus) ?? null,
  reviewReason: toNullableString(raw?.reviewReason),
});

const definitionMapper = (raw: any): AdminWordDefinition => ({
  id: String(raw?.id ?? ''),
  partOfSpeech: String(raw?.partOfSpeech ?? 'noun'),
  definition: toI18nString(raw?.definition),
  pronunciation: pronunciationMapper(raw?.pronunciation),
  source: toNullableString(raw?.source),
  sourceRef: toNullableString(raw?.sourceRef),
  translationSource: toNullableString(raw?.translationSource),
  translationStatus: (raw?.translationStatus as TranslationStatus) ?? null,
  reviewReason: toNullableString(raw?.reviewReason),
  synonyms: Array.isArray(raw?.synonyms) ? raw.synonyms.map(String) : [],
  antonyms: Array.isArray(raw?.antonyms) ? raw.antonyms.map(String) : [],
  examples: Array.isArray(raw?.examples) ? raw.examples.map(exampleMapper) : [],
});

const folderRefMapper = (raw: any): AdminWordFolderRef => ({
  id: String(raw?.id ?? ''),
  name: toI18nString(raw?.name),
  topicId: toNullableString(raw?.topicId),
  topicName: raw?.topicName ? toI18nString(raw.topicName) : null,
});

export const adminWordDetailMapper = (raw: any): AdminWordDetail => ({
  id: String(raw?.id ?? ''),
  term: String(raw?.term ?? ''),
  phoneticUs: toNullableString(raw?.phoneticUs),
  phoneticUk: toNullableString(raw?.phoneticUk),
  cefrLevel: (raw?.cefrLevel as CefrLevel) ?? null,
  isCefrEstimated: Boolean(raw?.isCefrEstimated),
  imageUrl: toNullableString(raw?.imageUrl),
  audioUsUrl: toNullableString(raw?.audioUsUrl),
  audioUkUrl: toNullableString(raw?.audioUkUrl),
  sources:
    raw?.sources && typeof raw.sources === 'object'
      ? (raw.sources as Record<string, unknown>)
      : null,
  version: Number(raw?.version ?? 1),
  definitions: Array.isArray(raw?.definitions)
    ? raw.definitions.map(definitionMapper)
    : [],
  folders: Array.isArray(raw?.folders) ? raw.folders.map(folderRefMapper) : [],
});

export const adminWordImpactMapper = (raw: any): AdminWordImpact => ({
  folders: Number(raw?.folders ?? 0),
  privateFolders: Number(raw?.privateFolders ?? 0),
  learners: Number(raw?.learners ?? 0),
});

export const bulkMutationResultMapper = (raw: any): BulkMutationResult => ({
  changed: Number(raw?.changed ?? 0),
  unchanged: Number(raw?.unchanged ?? 0),
});
