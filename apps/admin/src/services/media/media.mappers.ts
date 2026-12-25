import { pagingMapper } from '@lumen/shared-api';

import {
  MediaKind,
  MediaPreset,
  type MediaAsset,
  type MediaAssetDetail,
  type MediaUsage,
} from './media.types';

export const mediaAssetMapper = (raw: any): MediaAsset => ({
  id: String(raw?.id ?? ''),
  kind: raw?.kind === MediaKind.AUDIO ? MediaKind.AUDIO : MediaKind.IMAGE,
  preset: (raw?.preset as MediaPreset) ?? MediaPreset.WORD_IMAGE,
  url: String(raw?.url ?? ''),
  fileName: String(raw?.fileName ?? ''),
  mimeType: String(raw?.mimeType ?? ''),
  bytes: Number(raw?.bytes ?? 0),
  width: typeof raw?.width === 'number' ? raw.width : null,
  height: typeof raw?.height === 'number' ? raw.height : null,
  createdAt: String(raw?.createdAt ?? ''),
  isUsed: Boolean(raw?.isUsed),
});

export const mediaUsageMapper = (raw: any): MediaUsage => ({
  type: String(raw?.type ?? ''),
  id: String(raw?.id ?? ''),
  label: String(raw?.label ?? ''),
});

export const mediaAssetDetailMapper = (raw: any): MediaAssetDetail => ({
  ...mediaAssetMapper(raw),
  usages: Array.isArray(raw?.usages) ? raw.usages.map(mediaUsageMapper) : [],
});

export const mediaListMapper = (raw: any) =>
  pagingMapper(raw, mediaAssetMapper);
