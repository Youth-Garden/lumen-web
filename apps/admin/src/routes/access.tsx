import { createRoute } from '@tanstack/react-router';

import {
  AuditLogPage,
  type AuditSearchState,
} from '@/features/access/pages/audit-log-page';
import { RolesPage } from '@/features/access/pages/roles-page';
import {
  StaffPage,
  type StaffSearchState,
} from '@/features/access/pages/staff-page';
import { Permission, RouteEnum } from '@/shared/enums';
import { parseTableSearch } from '@/shared/utils/table-search';

import { staffRoute } from './staff';

export const rolesRoute = createRoute({
  getParentRoute: () => staffRoute,
  path: RouteEnum.ROLES,
  staticData: { permission: Permission.ROLE_READ },
  component: RolesPage,
});

export const staffListRoute = createRoute({
  getParentRoute: () => staffRoute,
  path: RouteEnum.STAFF,
  staticData: { permission: Permission.ROLE_READ },
  validateSearch: (raw: Record<string, unknown>): StaffSearchState => {
    const base = parseTableSearch(raw, []);
    return {
      search: base.search,
      roleId: typeof raw.roleId === 'string' ? raw.roleId : undefined,
      page: base.page,
      limit: base.limit,
    };
  },
  component: StaffPage,
});

export const auditRoute = createRoute({
  getParentRoute: () => staffRoute,
  path: RouteEnum.AUDIT,
  staticData: { permission: Permission.AUDIT_READ },
  validateSearch: (raw: Record<string, unknown>): AuditSearchState => {
    const base = parseTableSearch(raw, []);
    return {
      actorId: typeof raw.actorId === 'string' ? raw.actorId : undefined,
      action: typeof raw.action === 'string' ? raw.action : undefined,
      targetType:
        typeof raw.targetType === 'string' ? raw.targetType : undefined,
      batchId: typeof raw.batchId === 'string' ? raw.batchId : undefined,
      from: typeof raw.from === 'string' ? raw.from : undefined,
      to: typeof raw.to === 'string' ? raw.to : undefined,
      page: base.page,
      limit: base.limit,
    };
  },
  component: AuditLogPage,
});
