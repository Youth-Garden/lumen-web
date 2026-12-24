'use client';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { useDeleteFolder } from '@/features/vocabulary/hooks';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@lumen/uikit/components';
import type { PortalProps } from '@lumen/uikit/portal';

export interface ConfirmDeleteFolderData {
  folderId: string;
  folderName: string;
  onSuccess?: () => void;
}

export function ConfirmDeleteFolderDialog({
  isOpen,
  onDismiss,
  data,
}: PortalProps<ConfirmDeleteFolderData>) {
  const t = useTranslations('Vocabulary.Folders');
  const { mutateAsync: deleteFolder, isPending } = useDeleteFolder();

  const handleDelete = async () => {
    try {
      await deleteFolder(data.folderId);
      toast.success(t('deleteSuccess'));
      data.onSuccess?.();
    } catch {
      // CoreService already shows the error toast.
    } finally {
      onDismiss?.();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onDismiss?.()}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>{t('confirmDeleteFolderTitle')}</DialogTitle>
          <DialogDescription>
            {t('confirmDeleteFolderDesc', { name: data.folderName })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end pt-4">
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            loading={isPending}
          >
            {t('delete')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
