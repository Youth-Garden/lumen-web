import type { AuditLogParams, StaffListParams } from './access.types';

export const accessKeys = {
  all: ['admin', 'access'] as const,
  permissions: () => [...accessKeys.all, 'permissions'] as const,
  roles: () => [...accessKeys.all, 'roles'] as const,
  staffLists: () => [...accessKeys.all, 'staff'] as const,
  staff: (params: StaffListParams) =>
    [...accessKeys.staffLists(), params] as const,
  auditLogs: (params: AuditLogParams) =>
    [...accessKeys.all, 'audit', params] as const,
};
