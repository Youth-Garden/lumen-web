import { i18nText, Locale } from '@lumen/utils';

import {
  CefrLevel,
  PartOfSpeech,
  type AdminWordDetail,
  type AdminWordPayload,
  type TranslationStatus,
} from '@/services/vocabulary';

export interface WordEditorExampleDraft {
  localKey: string;
  id?: string;
  en: string;
  vi: string;
  source: string | null;
  sourceRef: string | null;
  translationStatus: TranslationStatus | null;
  reviewReason: string | null;
}

export interface WordEditorDefinitionDraft {
  localKey: string;
  id?: string;
  partOfSpeech: string;
  en: string;
  vi: string;
  hasOwnPronunciation: boolean;
  phoneticUs: string;
  phoneticUk: string;
  audioUsUrl: string;
  audioUkUrl: string;
  source: string | null;
  sourceRef: string | null;
  translationStatus: TranslationStatus | null;
  reviewReason: string | null;
  synonymsText: string;
  antonymsText: string;
  examples: WordEditorExampleDraft[];
}

export interface WordEditorDraft {
  term: string;
  phoneticUs: string;
  phoneticUk: string;
  cefrLevel: CefrLevel | null;
  confirmCefrLevel: boolean;
  imageUrl: string;
  audioUsUrl: string;
  audioUkUrl: string;
  definitions: WordEditorDefinitionDraft[];
}

let keyCounter = 0;
export const nextEditorKey = (prefix: string): string => {
  keyCounter += 1;
  return `${prefix}-${keyCounter}`;
};

export function createEmptyExampleDraft(): WordEditorExampleDraft {
  return {
    localKey: nextEditorKey('ex'),
    en: '',
    vi: '',
    source: null,
    sourceRef: null,
    translationStatus: null,
    reviewReason: null,
  };
}

export function createEmptyDefinitionDraft(): WordEditorDefinitionDraft {
  return {
    localKey: nextEditorKey('def'),
    partOfSpeech: PartOfSpeech.NOUN,
    en: '',
    vi: '',
    hasOwnPronunciation: false,
    phoneticUs: '',
    phoneticUk: '',
    audioUsUrl: '',
    audioUkUrl: '',
    source: null,
    sourceRef: null,
    translationStatus: null,
    reviewReason: null,
    synonymsText: '',
    antonymsText: '',
    examples: [],
  };
}

export function createEmptyWordDraft(): WordEditorDraft {
  return {
    term: '',
    phoneticUs: '',
    phoneticUk: '',
    cefrLevel: null,
    confirmCefrLevel: false,
    imageUrl: '',
    audioUsUrl: '',
    audioUkUrl: '',
    definitions: [createEmptyDefinitionDraft()],
  };
}

export function wordDetailToDraft(detail: AdminWordDetail): WordEditorDraft {
  return {
    term: detail.term,
    phoneticUs: detail.phoneticUs ?? '',
    phoneticUk: detail.phoneticUk ?? '',
    cefrLevel: detail.cefrLevel,
    confirmCefrLevel: false,
    imageUrl: detail.imageUrl ?? '',
    audioUsUrl: detail.audioUsUrl ?? '',
    audioUkUrl: detail.audioUkUrl ?? '',
    definitions:
      detail.definitions.length > 0
        ? detail.definitions.map((def) => ({
            localKey: def.id || nextEditorKey('def'),
            id: def.id || undefined,
            partOfSpeech: def.partOfSpeech || PartOfSpeech.NOUN,
            en: i18nText(def.definition, Locale.EN),
            vi: i18nText(def.definition, Locale.VI),
            hasOwnPronunciation: def.pronunciation !== null,
            phoneticUs: def.pronunciation?.phoneticUs ?? '',
            phoneticUk: def.pronunciation?.phoneticUk ?? '',
            audioUsUrl: def.pronunciation?.audioUsUrl ?? '',
            audioUkUrl: def.pronunciation?.audioUkUrl ?? '',
            source: def.source,
            sourceRef: def.sourceRef,
            translationStatus: def.translationStatus,
            reviewReason: def.reviewReason,
            synonymsText: def.synonyms.join('; '),
            antonymsText: def.antonyms.join('; '),
            examples: def.examples.map((ex) => ({
              localKey: ex.id || nextEditorKey('ex'),
              id: ex.id || undefined,
              en: i18nText(ex.sentence, Locale.EN),
              vi: i18nText(ex.sentence, Locale.VI),
              source: ex.source,
              sourceRef: ex.sourceRef,
              translationStatus: ex.translationStatus,
              reviewReason: ex.reviewReason,
            })),
          }))
        : [createEmptyDefinitionDraft()],
  };
}

export function hasFirstDefinitionPronunciationError(
  definitions: WordEditorDefinitionDraft[],
): boolean {
  return Boolean(definitions[0]?.hasOwnPronunciation);
}

/** AC-359 / D-89: warns when deleting or rewriting English of any sourced definition or example. */
export function willTriggerSeedContentExclusion(
  initial: AdminWordDetail | null,
  definitions: WordEditorDefinitionDraft[],
): boolean {
  if (!initial) return false;

  const draftDefsById = new Map(
    definitions.filter((def) => Boolean(def.id)).map((def) => [def.id!, def]),
  );

  for (const originalDef of initial.definitions) {
    const currentDef = draftDefsById.get(originalDef.id);
    if (originalDef.sourceRef) {
      if (!currentDef) return true;
      const originalEn = i18nText(originalDef.definition, Locale.EN).trim();
      if (currentDef.en.trim() !== originalEn) return true;
    }

    const draftExamplesById = new Map(
      (currentDef?.examples ?? [])
        .filter((ex) => Boolean(ex.id))
        .map((ex) => [ex.id!, ex]),
    );

    for (const originalEx of originalDef.examples) {
      if (!originalEx.sourceRef) continue;
      const currentEx = draftExamplesById.get(originalEx.id);
      if (!currentEx) return true;
      const originalExEn = i18nText(originalEx.sentence, Locale.EN).trim();
      if (currentEx.en.trim() !== originalExEn) return true;
    }
  }

  return false;
}

const parseRelationsList = (text: string): string[] =>
  text
    .split(/[;,]/)
    .map((entry) => entry.trim())
    .filter(Boolean);

const toNullIfBlank = (value: string): string | null =>
  value.trim() ? value.trim() : null;

export function draftToWordPayload(
  draft: WordEditorDraft,
  version?: number,
): AdminWordPayload {
  return {
    term: draft.term.trim(),
    phoneticUs: toNullIfBlank(draft.phoneticUs),
    phoneticUk: toNullIfBlank(draft.phoneticUk),
    cefrLevel: draft.cefrLevel,
    ...(draft.confirmCefrLevel ? { confirmCefrLevel: true } : {}),
    imageUrl: toNullIfBlank(draft.imageUrl),
    audioUsUrl: toNullIfBlank(draft.audioUsUrl),
    audioUkUrl: toNullIfBlank(draft.audioUkUrl),
    ...(version !== undefined ? { version } : {}),
    definitions: draft.definitions.map((def) => ({
      ...(def.id ? { id: def.id } : {}),
      partOfSpeech: def.partOfSpeech,
      definition: { en: def.en.trim(), vi: def.vi.trim() },
      pronunciation: def.hasOwnPronunciation
        ? {
            phoneticUs: toNullIfBlank(def.phoneticUs),
            phoneticUk: toNullIfBlank(def.phoneticUk),
            audioUsUrl: toNullIfBlank(def.audioUsUrl),
            audioUkUrl: toNullIfBlank(def.audioUkUrl),
          }
        : null,
      synonyms: parseRelationsList(def.synonymsText),
      antonyms: parseRelationsList(def.antonymsText),
      examples: def.examples.map((ex) => ({
        ...(ex.id ? { id: ex.id } : {}),
        sentence: { en: ex.en.trim(), vi: ex.vi.trim() },
      })),
    })),
  };
}
