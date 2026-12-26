import { ApiEndpointEnum } from '@/shared/enums';
import {
  HttpMethod,
  registryKey,
  type MapperRegistry,
} from '@lumen/shared-api';

import {
  adminRoleListMapper,
  auditLogListMapper,
  permissionGroupsMapper,
  staffListMapper,
} from './access.mappers';

export const registry: MapperRegistry = {
  [registryKey(HttpMethod.GET, ApiEndpointEnum.ADMIN_PERMISSIONS)]:
    permissionGroupsMapper,
  [registryKey(HttpMethod.GET, ApiEndpointEnum.ADMIN_ROLES)]:
    adminRoleListMapper,
  [registryKey(HttpMethod.GET, ApiEndpointEnum.ADMIN_ROLE_ASSIGNMENTS)]:
    staffListMapper,
  [registryKey(HttpMethod.GET, ApiEndpointEnum.ADMIN_AUDIT_LOGS)]:
    auditLogListMapper,
};
