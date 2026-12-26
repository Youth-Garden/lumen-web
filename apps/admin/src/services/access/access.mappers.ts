import { pagingMapper, toI18nString } from '@lumen/shared-api';

import type {
  AdminRole,
  AuditLogEntry,
  PermissionGroup,
  StaffMember,
} from './access.types';

export const permissionGroupsMapper = (raw: any): PermissionGroup[] => {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => ({
    group: String(item?.group ?? ''),
    permissions: Array.isArray(item?.permissions)
      ? item.permissions.map(String)
      : [],
  }));
};

export const adminRoleMapper = (raw: any): AdminRole => ({
  id: String(raw?.id ?? ''),
  code: typeof raw?.code === 'string' ? raw.code : null,
  name: toI18nString(raw?.name),
  description: raw?.description ? toI18nString(raw.description) : null,
  isProtected: Boolean(raw?.isProtected),
  permissions: Array.isArray(raw?.permissions)
    ? raw.permissions.map(String)
    : [],
  memberCount: Number(raw?.memberCount ?? 0),
  version: Number(raw?.version ?? 1),
  updatedAt: String(raw?.updatedAt ?? ''),
});

export const adminRoleListMapper = (raw: any): AdminRole[] =>
  Array.isArray(raw) ? raw.map(adminRoleMapper) : [];

export const staffMemberMapper = (raw: any): StaffMember => ({
  userId: String(raw?.userId ?? ''),
  fullName: typeof raw?.fullName === 'string' ? raw.fullName : null,
  email: String(raw?.email ?? ''),
  avatarUrl: typeof raw?.avatarUrl === 'string' ? raw.avatarUrl : null,
  isLocked: Boolean(raw?.isLocked),
  roles: Array.isArray(raw?.roles)
    ? raw.roles.map((role: any) => ({
        id: String(role?.id ?? ''),
        name: toI18nString(role?.name),
      }))
    : [],
});

export const staffListMapper = (raw: any) =>
  pagingMapper(raw, staffMemberMapper);

export const auditLogEntryMapper = (raw: any): AuditLogEntry => ({
  id: String(raw?.id ?? ''),
  createdAt: String(raw?.createdAt ?? ''),
  actor: {
    type: String(raw?.actor?.type ?? ''),
    id: typeof raw?.actor?.id === 'string' ? raw.actor.id : null,
    fullName:
      typeof raw?.actor?.fullName === 'string' ? raw.actor.fullName : null,
  },
  action: String(raw?.action ?? ''),
  targetType: String(raw?.targetType ?? ''),
  targetId: typeof raw?.targetId === 'string' ? raw.targetId : null,
  targetLabel: typeof raw?.targetLabel === 'string' ? raw.targetLabel : null,
  before:
    raw?.before && typeof raw.before === 'object'
      ? (raw.before as Record<string, unknown>)
      : null,
  after:
    raw?.after && typeof raw.after === 'object'
      ? (raw.after as Record<string, unknown>)
      : null,
  batchId: typeof raw?.batchId === 'string' ? raw.batchId : null,
});

export const auditLogListMapper = (raw: any) =>
  pagingMapper(raw, auditLogEntryMapper);
