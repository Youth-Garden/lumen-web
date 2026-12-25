import type { Permission } from '@/shared/enums';
import { useLocale, useTranslations } from 'use-intl';

type AreaKey = Parameters<
  ReturnType<typeof useTranslations<'Permissions.areas'>>
>[0];
type ActionKey = Parameters<
  ReturnType<typeof useTranslations<'Permissions.actions'>>
>[0];

/** Reads a code such as `vocabulary.read` as "View vocabulary". */
export function usePermissionName() {
  const locale = useLocale();
  const tArea = useTranslations('Permissions.areas');
  const tAction = useTranslations('Permissions.actions');

  return (permission: Permission): string => {
    const [area, action] = permission.split('.') as [AreaKey, ActionKey];
    if (!tArea.has(area) || !tAction.has(action)) return permission;
    return `${tAction(action)} ${tArea(area).toLocaleLowerCase(locale)}`;
  };
}
