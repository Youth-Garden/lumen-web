import type { Paging } from '@lumen/shared-api';

export enum MediaKind {
  IMAGE = 'IMAGE',
  AUDIO = 'AUDIO',
}

export enum MediaPreset {
  WORD_IMAGE = 'WORD_IMAGE',
  TOPIC_IMAGE = 'TOPIC_IMAGE',
  FOLDER_COVER = 'FOLDER_COVER',
  BANNER_IMAGE = 'BANNER_IMAGE',
  WORD_AUDIO = 'WORD_AUDIO',
}

export enum MediaErrorCode {
  INVALID_FILE = 'MEDIA_INVALID_FILE',
  TOO_LARGE = 'MEDIA_TOO_LARGE',
  IN_USE = 'MEDIA_IN_USE',
  STORAGE_FAILED = 'MEDIA_STORAGE_FAILED',
}

export interface MediaAsset {
  id: string;
  kind: MediaKind;
  preset: MediaPreset;
  url: string;
  fileName: string;
  mimeType: string;
  bytes: number;
  width: number | null;
  height: number | null;
  createdAt: string;
  isUsed: boolean;
}

export interface MediaUsage {
  type: string;
  id: string;
  label: string;
}

export interface MediaAssetDetail extends MediaAsset {
  usages: MediaUsage[];
}

export interface MediaListParams {
  kind?: MediaKind;
  search?: string;
  used?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export type MediaAssetPage = Paging<MediaAsset>;
