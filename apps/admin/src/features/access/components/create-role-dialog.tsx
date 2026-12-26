import { useState } from 'react';
import { useTranslations } from 'use-intl';

import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from '@lumen/uikit/components';

interface CreateRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPending: boolean;
  onCreate: (payload: {
    nameEn: string;
    nameVi: string;
    descriptionEn: string;
    descriptionVi: string;
  }) => Promise<void>;
}

export function CreateRoleDialog({
  open,
  onOpenChange,
  isPending,
  onCreate,
}: CreateRoleDialogProps) {
  const t = useTranslations('Access');
  const [nameEn, setNameEn] = useState('');
  const [nameVi, setNameVi] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionVi, setDescriptionVi] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!nameEn.trim() || !nameVi.trim()) return;
    await onCreate({
      nameEn: nameEn.trim(),
      nameVi: nameVi.trim(),
      descriptionEn: descriptionEn.trim(),
      descriptionVi: descriptionVi.trim(),
    });
    setNameEn('');
    setNameVi('');
    setDescriptionEn('');
    setDescriptionVi('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('roles.createTitle')}</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="space-y-4"
        >
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="new-role-en">{t('roles.nameEn')}</Label>
              <Input
                id="new-role-en"
                lang="en"
                size="compact"
                required
                maxLength={60}
                value={nameEn}
                className="text-base md:text-sm"
                onChange={(event) => setNameEn(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-role-vi">{t('roles.nameVi')}</Label>
              <Input
                id="new-role-vi"
                lang="vi"
                size="compact"
                required
                maxLength={60}
                value={nameVi}
                className="text-base md:text-sm"
                onChange={(event) => setNameVi(event.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="new-role-desc-en">
                {t('roles.descriptionEn')}
              </Label>
              <Input
                id="new-role-desc-en"
                lang="en"
                size="compact"
                maxLength={300}
                value={descriptionEn}
                className="text-base md:text-sm"
                onChange={(event) => setDescriptionEn(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-role-desc-vi">
                {t('roles.descriptionVi')}
              </Label>
              <Input
                id="new-role-desc-vi"
                lang="vi"
                size="compact"
                maxLength={300}
                value={descriptionVi}
                className="text-base md:text-sm"
                onChange={(event) => setDescriptionVi(event.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={isPending || !nameEn.trim() || !nameVi.trim()}
            >
              {t('roles.createAction')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
