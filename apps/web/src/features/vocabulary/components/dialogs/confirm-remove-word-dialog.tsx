'use client';

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@lumen/uikit/components';
import type { PortalProps } from '@lumen/uikit/portal';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { useDeleteFlashcard } from '@/features/vocabulary/hooks';

export interface ConfirmRemoveWordData {
  flashcardId: string;
  term: string;
  onSuccess?: () => void;
}

export function ConfirmRemoveWordDialog({
  isOpen,
  onDismiss,
  data: { flashcardId, term, onSuccess },
}: PortalProps<ConfirmRemoveWordData>) {
  const t = useTranslations('Vocabulary.Folders');
  const { mutateAsync: deleteFlashcard, isPending } = useDeleteFlashcard();

  const handleRemove = async () => {
    try {
      await deleteFlashcard(flashcardId);
      toast.success(t('removeWordSuccess', { term }));
      onSuccess?.();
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
          <DialogTitle>{t('removeWord')}</DialogTitle>
          <DialogDescription>{t('removeWordDesc', { term })}</DialogDescription>
        </DialogHeader>

        <div className="flex justify-end pt-4">
          <Button
            type="button"
            variant="destructive"
            onClick={handleRemove}
            loading={isPending}
          >
            {t('removeWordConfirm')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
