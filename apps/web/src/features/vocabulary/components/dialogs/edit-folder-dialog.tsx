'use client';

import type { PortalProps } from '@lumen/uikit/portal';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { useUpdateFolder } from '@/features/vocabulary/hooks';
import { getFolderChanges } from '@/features/vocabulary/utils';

import { FolderFormDialog } from './folder-form-dialog';

export interface EditFolderData {
  folderId: string;
  name: string;
  description: string;
}

export function EditFolderDialog({
  isOpen,
  onDismiss,
  data: { folderId, name, description },
}: PortalProps<EditFolderData>) {
  const t = useTranslations('Vocabulary.Folders');
  const { mutateAsync: updateFolder, isPending } = useUpdateFolder();

  return (
    <FolderFormDialog
      isOpen={isOpen}
      onDismiss={onDismiss}
      title={t('editFolder')}
      defaultValues={{ name, description }}
      isPending={isPending}
      onSave={async (values) => {
        const changes = getFolderChanges({ name, description }, values);
        if (Object.keys(changes).length === 0) return;

        await updateFolder({ id: folderId, ...changes });
        toast.success(t('updateSuccess'));
      }}
    />
  );
}
