import { useEffect, useState, type ReactNode } from 'react';
import { useTranslations } from 'use-intl';

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Skeleton,
} from '@lumen/uikit/components';

export interface ConfirmActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  confirmLabel: string;
  variant?: 'default' | 'destructive';
  /** When set, the user must type this value (case- and outer-space-insensitive) to enable confirm. */
  requiredText?: string;
  isImpactLoading?: boolean;
  impactError?: boolean;
  impactChanged?: boolean;
  isPending?: boolean;
  onConfirm: () => void;
}

export function ConfirmActionDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  variant = 'destructive',
  requiredText,
  isImpactLoading = false,
  impactError = false,
  impactChanged = false,
  isPending = false,
  onConfirm,
}: ConfirmActionDialogProps) {
  const t = useTranslations('Dialogs');
  const [typedValue, setTypedValue] = useState('');

  useEffect(() => {
    if (!open || impactChanged) {
      setTypedValue('');
    }
  }, [open, impactChanged]);

  const expectedNormalized = requiredText?.trim().toLowerCase() ?? '';
  const matchesRequired =
    !requiredText || typedValue.trim().toLowerCase() === expectedNormalized;

  const isDisabled =
    isImpactLoading || impactError || isPending || !matchesRequired;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {isImpactLoading ? (
            <div className="space-y-2 pt-2" aria-busy="true">
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
              <span className="sr-only">{t('impactLoading')}</span>
            </div>
          ) : impactError ? (
            <DialogDescription className="text-destructive">
              {t('impactLoadError')}
            </DialogDescription>
          ) : (
            description && <DialogDescription>{description}</DialogDescription>
          )}
        </DialogHeader>

        {impactChanged && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {t('impactChanged')}
          </p>
        )}

        {requiredText && !isImpactLoading && !impactError && (
          <div className="space-y-1.5">
            <Label htmlFor="confirm-action-input">
              {t('confirmTypePrompt', { expected: requiredText })}
            </Label>
            <Input
              id="confirm-action-input"
              size="compact"
              value={typedValue}
              autoComplete="off"
              className="text-base md:text-sm"
              onChange={(event) => setTypedValue(event.target.value)}
            />
          </div>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant={variant}
            disabled={isDisabled}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
