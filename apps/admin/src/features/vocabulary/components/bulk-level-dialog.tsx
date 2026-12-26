import { useState } from 'react';
import { useTranslations } from 'use-intl';

import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@lumen/uikit/components';

import { CefrLevel } from '@/services/vocabulary';

interface BulkLevelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPending: boolean;
  onConfirm: (level: CefrLevel | null) => void;
}

const LEVELS = Object.values(CefrLevel);

export function BulkLevelDialog({
  open,
  onOpenChange,
  isPending,
  onConfirm,
}: BulkLevelDialogProps) {
  const t = useTranslations('Vocabulary');
  const [selected, setSelected] = useState<string>(CefrLevel.A1);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{t('bulk.changeLevelTitle')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-1.5">
          <Label>{t('columns.level')}</Label>
          <Select
            value={selected}
            onValueChange={(value) => {
              if (value) setSelected(value);
            }}
          >
            <SelectTrigger size="compact">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LEVELS.map((level) => (
                <SelectItem key={level} value={level}>
                  {level}
                </SelectItem>
              ))}
              <SelectItem value="NONE">{t('filters.noLevel')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <Button
            type="button"
            disabled={isPending}
            onClick={() =>
              onConfirm(selected === 'NONE' ? null : (selected as CefrLevel))
            }
          >
            {t('bulk.applyLevel')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
