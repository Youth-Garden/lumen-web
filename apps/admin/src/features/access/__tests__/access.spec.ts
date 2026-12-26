import { describe, expect, it } from 'vitest';

import type { AdminRole } from '@/services/access';

import {
  countUnsavedRoleChanges,
  diffPermissions,
  roleToDraft,
  togglePermissionWithReadDependency,
} from '../utils/role-editor.utils';

const catalog = new Set([
  'vocabulary.read',
  'vocabulary.update',
  'vocabulary.delete',
  'role.read',
  'role.update',
]);

const contentRole: AdminRole = {
  id: 'role-1',
  code: 'CONTENT',
  name: { en: 'Content', vi: 'Nội dung' },
  description: null,
  isProtected: false,
  permissions: ['vocabulary.read'],
  memberCount: 4,
  version: 2,
  updatedAt: '2026-12-25T00:00:00Z',
};

describe('ADM-FE-08 role editor utils', () => {
  it('should automatically turn on matching read permission when enabling a write action', () => {
    const next = togglePermissionWithReadDependency(
      [],
      'vocabulary.update',
      true,
      catalog,
    );
    expect(next).toEqual(
      expect.arrayContaining(['vocabulary.update', 'vocabulary.read']),
    );
  });

  it('should compute added and removed permissions for save confirmation (AC-323)', () => {
    const diff = diffPermissions(
      ['vocabulary.read', 'vocabulary.delete'],
      ['vocabulary.read', 'vocabulary.update'],
    );
    expect(diff).toEqual({
      added: ['vocabulary.update'],
      removed: ['vocabulary.delete'],
    });
  });

  it('should count unsaved role drafts across role switches (AC-361)', () => {
    const draft = roleToDraft(contentRole);
    draft.permissions = ['vocabulary.read', 'vocabulary.update'];
    expect(
      countUnsavedRoleChanges([contentRole], { [contentRole.id]: draft }),
    ).toBe(1);
  });
});
