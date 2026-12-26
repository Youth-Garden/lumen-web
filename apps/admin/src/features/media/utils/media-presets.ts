import { MediaKind, MediaPreset } from '@/services/media';
import { Permission } from '@/shared/enums';

export function getAllowedMediaPresets(
  permissions: ReadonlySet<Permission>,
  kind?: MediaKind,
): MediaPreset[] {
  if (!permissions.has(Permission.MEDIA_UPLOAD)) return [];

  const canVocab =
    permissions.has(Permission.VOCABULARY_UPDATE) ||
    permissions.has(Permission.VOCABULARY_CREATE);
  const canFolder =
    permissions.has(Permission.FOLDER_UPDATE) ||
    permissions.has(Permission.FOLDER_CREATE) ||
    permissions.has(Permission.TOPIC_UPDATE);
  const canBanner =
    permissions.has(Permission.BANNER_UPDATE) ||
    permissions.has(Permission.BANNER_CREATE);

  const presets: MediaPreset[] = [];

  if (kind !== MediaKind.AUDIO) {
    if (canVocab) presets.push(MediaPreset.WORD_IMAGE);
    if (canFolder) {
      presets.push(MediaPreset.TOPIC_IMAGE, MediaPreset.FOLDER_COVER);
    }
    if (canBanner) presets.push(MediaPreset.BANNER_IMAGE);
  }

  if (kind !== MediaKind.IMAGE && canVocab) {
    presets.push(MediaPreset.WORD_AUDIO);
  }

  return presets;
}

export function getPresetAcceptAttribute(preset: MediaPreset | ''): string {
  if (preset === MediaPreset.WORD_AUDIO) return 'audio/mpeg,.mp3';
  if (preset) return 'image/png,image/jpeg,image/webp';
  return 'image/png,image/jpeg,image/webp,audio/mpeg,.mp3';
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
