import { useEffect, useState } from 'react';
import { useTranslations } from 'use-intl';

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

export interface VersionConflictDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLoadLatest: () => void;
  onCopyText?: () => Promise<void> | void;
  isLoadingLatest?: boolean;
}

export function VersionConflictDialog({
  open,
  onOpenChange,
  onLoadLatest,
  onCopyText,
  isLoadingLatest = false,
}: VersionConflictDialogProps) {
  const t = useTranslations('Dialogs');
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmingDiscard(false);
      setCopied(false);
    }
  }, [open]);

  const handleCopy = async () => {
    if (!onCopyText) return;
    await onCopyText();
    setCopied(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('conflictTitle')}</DialogTitle>
          <DialogDescription>{t('conflictDescription')}</DialogDescription>
        </DialogHeader>

        {confirmingDiscard && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {t('conflictConfirmWarning')}
          </p>
        )}

        <DialogFooter className="gap-2">
          {onCopyText && (
            <Button type="button" variant="outline" onClick={handleCopy}>
              <Icons name={copied ? 'check' : 'file-text'} className="size-4" />
              {copied ? t('copied') : t('copyMyText')}
            </Button>
          )}

          {confirmingDiscard ? (
            <Button
              type="button"
              variant="destructive"
              disabled={isLoadingLatest}
              onClick={onLoadLatest}
            >
              {t('confirmLoadLatest')}
            </Button>
          ) : (
            <Button
              type="button"
              variant="default"
              onClick={() => setConfirmingDiscard(true)}
            >
              {t('loadLatest')}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
