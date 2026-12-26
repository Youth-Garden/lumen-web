import type { NavigationGroup } from '@/shared/constants';
import { Permission } from '@/shared/enums';

import { getActiveItem, getVisibleNavigation } from '../navigation';

const groups: NavigationGroup[] = [
  {
    labelKey: 'content',
    items: [
      {
        labelKey: 'vocabulary',
        path: '/vocabulary',
        icon: 'vocabulary',
        permission: Permission.VOCABULARY_READ,
      },
      {
        labelKey: 'review',
        path: '/vocabulary/review',
        icon: 'sparkles',
        permission: Permission.VOCABULARY_REVIEW,
      },
    ],
  },
  {
    labelKey: 'users',
    items: [
      {
        labelKey: 'learners',
        path: '/users',
        icon: 'users',
        permission: Permission.USER_READ,
      },
    ],
  },
];

describe('getVisibleNavigation', () => {
  it('should hide items and empty groups when permissions are missing', () => {
    const visible = getVisibleNavigation(groups, [
      Permission.VOCABULARY_REVIEW,
    ]);

    expect(
      visible.map((group) => group.items.map((item) => item.path)),
    ).toEqual([['/vocabulary/review']]);
  });

  it('should be empty when the person has no permission', () => {
    expect(getVisibleNavigation(groups, [])).toEqual([]);
  });
});

describe('getActiveItem', () => {
  it.each([
    ['/vocabulary', 'vocabulary'],
    ['/vocabulary/new', 'vocabulary'],
    ['/vocabulary/review', 'review'],
    ['/users/1', 'learners'],
    ['/vocabulary-old', undefined],
  ])('should mark one item when the address is %s', (pathname, labelKey) => {
    expect(getActiveItem(groups, pathname)?.labelKey).toBe(labelKey);
  });
});
