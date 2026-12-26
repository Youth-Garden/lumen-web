import type { UpdateFolderPayload } from '@/services/vocabulary';

import type { FolderFormData } from '../validations/folder';

export function getFolderChanges(
  current: FolderFormData,
  next: FolderFormData,
): UpdateFolderPayload {
  return {
    ...(next.name !== current.name && { name: next.name }),
    ...(next.description !== current.description && {
      description: next.description || null,
    }),
  };
}
