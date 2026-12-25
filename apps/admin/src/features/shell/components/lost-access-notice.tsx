import type { Permission } from '@/shared/enums';
import { usePermissionName } from '@/shared/hooks';
import { Icons } from '@lumen/uikit/icons';
import { useTranslations } from 'use-intl';

interface LostAccessNoticeProps {
  permission?: Permission;
}

export function LostAccessNotice({ permission }: LostAccessNoticeProps) {
  const t = useTranslations('NoAccess');
  const getPermissionName = usePermissionName();

  return (
    <p
      role="alert"
      className="mb-4 flex items-start gap-2 rounded-xl bg-warning/10 px-4 py-3 text-warning"
    >
      <Icons name="lock" className="mt-0.5 size-4 shrink-0" />
      <span>
        {t('title')}.{' '}
        {permission &&
          t('description', { permission: getPermissionName(permission) })}
      </span>
    </p>
  );
}
