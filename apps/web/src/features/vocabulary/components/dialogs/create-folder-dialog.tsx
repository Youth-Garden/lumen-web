'use client';

import type { PortalProps } from '@lumen/uikit/portal';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { useCreateFolder } from '@/features/vocabulary/hooks';

import { FolderFormDialog } from './folder-form-dialog';

export function CreateFolderDialog({ isOpen, onDismiss }: PortalProps) {
  const t = useTranslations('Vocabulary.Folders');
  const { mutateAsync: createFolder, isPending } = useCreateFolder();

  return (
    <FolderFormDialog
      isOpen={isOpen}
      onDismiss={onDismiss}
      title={t('createFolder')}
      defaultValues={{ name: '', description: '' }}
      isPending={isPending}
      onSave={async (values) => {
        await createFolder(values);
        toast.success(t('createSuccess'));
      }}
    />
  );
}
