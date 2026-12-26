import { pagingMapper, toI18nString } from '@lumen/shared-api';
import { i18nText, Locale } from '@lumen/utils';

import type { CefrLevel, TranslationStatus } from '@/services/vocabulary';

import type {
  AdminMaterialDetail,
  AdminMaterialRow,
  AdminMaterialSentence,
} from './material.types';

export const adminMaterialRowMapper = (raw: any): AdminMaterialRow => ({
  id: String(raw?.id ?? ''),
  title: toI18nString(raw?.title),
  level: (raw?.level as CefrLevel) ?? null,
  sentenceCount: Number(raw?.sentenceCount ?? 0),
  translationStatus: (raw?.translationStatus as TranslationStatus) ?? null,
  updatedAt: String(raw?.updatedAt ?? ''),
  version: Number(raw?.version ?? 1),
});

export const adminMaterialListMapper = (raw: any) =>
  pagingMapper(raw, adminMaterialRowMapper);

const sentenceMapper = (raw: any, index: number): AdminMaterialSentence => {
  const rawTranslation = raw?.translation;
  const translation =
    typeof rawTranslation === 'string'
      ? rawTranslation
      : i18nText(toI18nString(rawTranslation), Locale.VI);

  return {
    id: String(raw?.id ?? ''),
    orderIndex: Number(raw?.orderIndex ?? index),
    startTime: typeof raw?.startTime === 'number' ? raw.startTime : null,
    endTime: typeof raw?.endTime === 'number' ? raw.endTime : null,
    text: String(raw?.text ?? raw?.transcript ?? ''),
    translation,
  };
};

export const adminMaterialDetailMapper = (raw: any): AdminMaterialDetail => ({
  id: String(raw?.id ?? ''),
  title: toI18nString(raw?.title),
  description: raw?.description ? toI18nString(raw.description) : null,
  level: (raw?.level as CefrLevel) ?? null,
  audioUrl: typeof raw?.audioUrl === 'string' ? raw.audioUrl : null,
  translationStatus: (raw?.translationStatus as TranslationStatus) ?? null,
  sources:
    raw?.sources && typeof raw.sources === 'object'
      ? (raw.sources as Record<string, unknown>)
      : null,
  version: Number(raw?.version ?? 1),
  sentences: Array.isArray(raw?.sentences)
    ? raw.sentences.map(sentenceMapper)
    : [],
});
