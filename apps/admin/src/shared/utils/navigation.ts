import type { NavigationGroup, NavigationItem } from '@/shared/constants';
import type { Permission } from '@/shared/enums';

export function getVisibleNavigation(
  groups: NavigationGroup[],
  permissions: Permission[],
): NavigationGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        permissions.includes(item.permission),
      ),
    }))
    .filter((group) => group.items.length > 0);
}

/** The most specific item, so a child screen never marks its parent as well. */
export function getActiveItem(
  groups: NavigationGroup[],
  pathname: string,
): NavigationItem | undefined {
  return groups
    .flatMap((group) => group.items)
    .filter(({ path }) => pathname === path || pathname.startsWith(`${path}/`))
    .sort((first, second) => second.path.length - first.path.length)[0];
}
