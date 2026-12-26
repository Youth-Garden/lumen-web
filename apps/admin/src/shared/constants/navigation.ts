import { Permission, RouteEnum } from '@/shared/enums';
import type messages from '@/shared/i18n/messages/en.json';
import type { IconName } from '@lumen/uikit/icons';

export interface NavigationItem {
  /** Key of the label in `Nav.items`. */
  labelKey: keyof typeof messages.Nav.items;
  path: string;
  icon: IconName;
  permission: Permission;
}

export interface NavigationGroup {
  /** Key of the heading in `Nav.groups`. */
  labelKey?: keyof typeof messages.Nav.groups;
  items: NavigationItem[];
}

/** An item is added together with its screen, in the order of the UI guide. */
export const NAVIGATION: NavigationGroup[] = [
  {
    labelKey: 'content',
    items: [
      {
        labelKey: 'vocabulary',
        path: RouteEnum.VOCABULARY,
        icon: 'book-open',
        permission: Permission.VOCABULARY_READ,
      },
      {
        labelKey: 'media',
        path: RouteEnum.MEDIA,
        icon: 'image',
        permission: Permission.MEDIA_READ,
      },
      {
        labelKey: 'dictation',
        path: RouteEnum.MATERIALS,
        icon: 'headphones',
        permission: Permission.MATERIAL_READ,
      },
    ],
  },
  {
    labelKey: 'access',
    items: [
      {
        labelKey: 'roles',
        path: RouteEnum.ROLES,
        icon: 'shield',
        permission: Permission.ROLE_READ,
      },
      {
        labelKey: 'staff',
        path: RouteEnum.STAFF,
        icon: 'users',
        permission: Permission.ROLE_READ,
      },
      {
        labelKey: 'audit',
        path: RouteEnum.AUDIT,
        icon: 'history',
        permission: Permission.AUDIT_READ,
      },
    ],
  },
];
