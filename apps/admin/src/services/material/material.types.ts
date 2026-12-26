import type { Paging } from '@lumen/shared-api';
import type { I18nString } from '@lumen/utils';

import type { CefrLevel, TranslationStatus } from '@/services/vocabulary';

export interface AdminMaterialRow {
  id: string;
  title: I18nString;
  level: CefrLevel | null;
  sentenceCount: number;
  translationStatus: TranslationStatus | null;
  updatedAt: string;
  version: number;
}

export interface AdminMaterialSentence {
  id: string;
  orderIndex: number;
  startTime: number | null;
  endTime: number | null;
  text: string;
  translation: string;
}

export interface AdminMaterialDetail {
  id: string;
  title: I18nString;
  description: I18nString | null;
  level: CefrLevel | null;
  audioUrl: string | null;
  translationStatus: TranslationStatus | null;
  sources: Record<string, unknown> | null;
  version: number;
  sentences: AdminMaterialSentence[];
}

export interface AdminMaterialListParams {
  search?: string;
  level?: string[];
  status?: string[];
  sort?: string;
  page?: number;
  limit?: number;
}

export interface AdminMaterialUpdatePayload {
  title: { en: string; vi: string };
  description: { en: string; vi: string } | null;
  sentences: Array<{ id: string; vi: string }>;
  approve: boolean;
  version: number;
}

export type AdminMaterialPage = Paging<AdminMaterialRow>;
