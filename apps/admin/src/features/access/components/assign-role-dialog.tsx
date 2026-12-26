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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@lumen/uikit/components';
import { i18nText } from '@lumen/utils';

import type { AdminRole } from '@/services/access';
import { useLanguageStore } from '@/store';

interface AssignRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: AdminRole[];
  isPending: boolean;
  onAssign: (email: string, roleId: string) => Promise<void>;
}

export function AssignRoleDialog({
  open,
  onOpenChange,
  roles,
  isPending,
  onAssign,
}: AssignRoleDialogProps) {
  const t = useTranslations('Access');
  const locale = useLanguageStore((state) => state.locale);
  const [email, setEmail] = useState('');
  const [roleId, setRoleId] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !roleId) return;
    await onAssign(email.trim(), roleId);
    setEmail('');
    setRoleId('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('staff.assignTitle')}</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="assign-role-email">{t('staff.emailLabel')}</Label>
            <Input
              id="assign-role-email"
              type="email"
              size="compact"
              required
              value={email}
              placeholder={t('staff.emailPlaceholder')}
              className="text-base md:text-sm"
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label>{t('staff.roleLabel')}</Label>
            <Select
              value={roleId || null}
              onValueChange={(value) => {
                if (value) setRoleId(value);
              }}
            >
              <SelectTrigger size="compact">
                <SelectValue placeholder={t('staff.rolePlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {i18nText(role.name, locale)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={isPending || !email.trim() || !roleId}
            >
              {t('staff.assignAction')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
