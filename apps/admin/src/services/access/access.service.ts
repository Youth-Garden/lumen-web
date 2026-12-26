import { ApiEndpointEnum } from '@/shared/enums';
import {
  formatUrl,
  type BaseResponse,
  type RequestConfig,
} from '@lumen/shared-api';

import { CoreService } from '../core';
import { registry } from './access.registry';
import {
  AccessErrorCode,
  type AdminRole,
  type AssignRolePayload,
  type AuditLogPage,
  type AuditLogParams,
  type PermissionGroup,
  type RoleWritePayload,
  type StaffListParams,
  type StaffMemberPage,
} from './access.types';

const ROLE_WRITE_CONFIG: RequestConfig = {
  callerHandledCodes: [
    AccessErrorCode.ROLE_VERSION_CONFLICT,
    AccessErrorCode.ROLE_NAME_TAKEN,
    AccessErrorCode.ROLE_LIMIT_REACHED,
  ],
};

export class AccessService extends CoreService {
  getPermissions(): Promise<BaseResponse<PermissionGroup[]>> {
    return this._get<PermissionGroup[]>(ApiEndpointEnum.ADMIN_PERMISSIONS);
  }

  getRoles(): Promise<BaseResponse<AdminRole[]>> {
    return this._get<AdminRole[]>(ApiEndpointEnum.ADMIN_ROLES);
  }

  createRole(payload: RoleWritePayload): Promise<BaseResponse<{ id: string }>> {
    return this._post<{ id: string }>(
      ApiEndpointEnum.ADMIN_ROLES,
      payload,
      ROLE_WRITE_CONFIG,
    );
  }

  updateRole(
    id: string,
    payload: RoleWritePayload,
  ): Promise<BaseResponse<void>> {
    return this._put<void>(
      formatUrl(ApiEndpointEnum.ADMIN_ROLE_DETAIL, { id }),
      payload,
      ROLE_WRITE_CONFIG,
    );
  }

  deleteRole(id: string): Promise<BaseResponse<void>> {
    return this._delete<void>(
      formatUrl(ApiEndpointEnum.ADMIN_ROLE_DETAIL, { id }),
    );
  }

  getStaff(params: StaffListParams): Promise<BaseResponse<StaffMemberPage>> {
    return this._get<StaffMemberPage>(
      ApiEndpointEnum.ADMIN_ROLE_ASSIGNMENTS,
      params,
    );
  }

  assignRole(payload: AssignRolePayload): Promise<BaseResponse<void>> {
    return this._post<void>(ApiEndpointEnum.ADMIN_ROLE_ASSIGNMENTS, payload);
  }

  removeRole(userId: string, roleId: string): Promise<BaseResponse<void>> {
    return this._delete<void>(
      formatUrl(ApiEndpointEnum.ADMIN_ROLE_ASSIGNMENT_DETAIL, {
        userId,
        roleId,
      }),
    );
  }

  getAuditLogs(params: AuditLogParams): Promise<BaseResponse<AuditLogPage>> {
    return this._get<AuditLogPage>(ApiEndpointEnum.ADMIN_AUDIT_LOGS, params);
  }
}

export const accessService = AccessService.getInstance(registry);
