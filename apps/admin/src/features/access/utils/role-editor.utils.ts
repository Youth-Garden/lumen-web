import { i18nText, Locale } from '@lumen/utils';

import type { AdminRole } from '@/services/access';

export interface RoleDraft {
  nameEn: string;
  nameVi: string;
  descriptionEn: string;
  descriptionVi: string;
  permissions: string[];
}

export function roleToDraft(role: AdminRole): RoleDraft {
  return {
    nameEn: i18nText(role.name, Locale.EN),
    nameVi: i18nText(role.name, Locale.VI),
    descriptionEn: role.description
      ? i18nText(role.description, Locale.EN)
      : '',
    descriptionVi: role.description
      ? i18nText(role.description, Locale.VI)
      : '',
    permissions: [...role.permissions],
  };
}

/** Turning on any action also turns on the matching `read` permission if present in the catalog. */
export function togglePermissionWithReadDependency(
  current: string[],
  permission: string,
  checked: boolean,
  allCatalogPermissions: ReadonlySet<string>,
): string[] {
  const next = new Set(current);

  if (checked) {
    next.add(permission);
    const [resource, action] = permission.split('.');
    if (resource && action && action !== 'read') {
      const readPermission = `${resource}.read`;
      if (allCatalogPermissions.has(readPermission)) {
        next.add(readPermission);
      }
    }
  } else {
    next.delete(permission);
  }

  return Array.from(next);
}

export function diffPermissions(
  initial: string[],
  draft: string[],
): { added: string[]; removed: string[] } {
  const initialSet = new Set(initial);
  const draftSet = new Set(draft);

  const added = draft.filter((perm) => !initialSet.has(perm));
  const removed = initial.filter((perm) => !draftSet.has(perm));
  return { added, removed };
}

export function isRoleDraftDirty(role: AdminRole, draft?: RoleDraft): boolean {
  if (!draft) return false;
  const baseline = roleToDraft(role);
  if (
    draft.nameEn.trim() !== baseline.nameEn.trim() ||
    draft.nameVi.trim() !== baseline.nameVi.trim() ||
    draft.descriptionEn.trim() !== baseline.descriptionEn.trim() ||
    draft.descriptionVi.trim() !== baseline.descriptionVi.trim()
  ) {
    return true;
  }
  const { added, removed } = diffPermissions(
    baseline.permissions,
    draft.permissions,
  );
  return added.length > 0 || removed.length > 0;
}

export function countUnsavedRoleChanges(
  roles: AdminRole[],
  draftsByRoleId: Record<string, RoleDraft>,
): number {
  let count = 0;
  for (const role of roles) {
    if (isRoleDraftDirty(role, draftsByRoleId[role.id])) {
      count += 1;
    }
  }
  return count;
}
