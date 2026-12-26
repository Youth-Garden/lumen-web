import { useTranslations } from 'use-intl';

import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@lumen/uikit/components';

import { usePermissionName } from '@/shared/hooks';
import type { Permission } from '@/shared/enums';

interface RoleSaveConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roleName: string;
  memberCount: number;
  added: string[];
  removed: string[];
  isPending: boolean;
  onConfirm: () => void;
}

export function RoleSaveConfirmDialog({
  open,
  onOpenChange,
  roleName,
  memberCount,
  added,
  removed,
  isPending,
  onConfirm,
}: RoleSaveConfirmDialogProps) {
  const t = useTranslations('Access');
  const formatPermission = usePermissionName();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {t('roles.saveConfirmTitle', { name: roleName })}
          </DialogTitle>
          <DialogDescription>
            {t('roles.saveConfirmImpact', { count: memberCount })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-sm">
          {added.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-foreground">
                {t('roles.addedPermissions', { count: added.length })}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {added.map((perm) => (
                  <Badge key={perm} variant="success" size="sm">
                    + {formatPermission(perm as Permission)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {removed.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-foreground">
                {t('roles.removedPermissions', { count: removed.length })}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {removed.map((perm) => (
                  <Badge key={perm} variant="destructive" size="sm">
                    − {formatPermission(perm as Permission)}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" disabled={isPending} onClick={onConfirm}>
            {t('roles.saveConfirmAction')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
