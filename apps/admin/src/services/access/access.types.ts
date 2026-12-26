import type { Paging } from '@lumen/shared-api';
import type { I18nString } from '@lumen/utils';

export enum AccessErrorCode {
  ROLE_VERSION_CONFLICT = 'IAM_ROLE_VERSION_CONFLICT',
  ROLE_NAME_TAKEN = 'IAM_ROLE_NAME_TAKEN',
  ROLE_LIMIT_REACHED = 'IAM_ROLE_LIMIT_REACHED',
  ROLE_PROTECTED = 'IAM_ROLE_PROTECTED',
  ROLE_IN_USE = 'IAM_ROLE_IN_USE',
  SELF_ROLE_CHANGE = 'IAM_SELF_ROLE_CHANGE',
  PRIVILEGE_EXCEEDED = 'IAM_PRIVILEGE_EXCEEDED',
  LAST_ADMIN = 'IAM_LAST_ADMIN',
  USER_LOCKED = 'IAM_USER_LOCKED',
  USER_NOT_FOUND = 'AUTH_USER_NOT_FOUND',
}

export interface PermissionGroup {
  group: string;
  permissions: string[];
}

export interface AdminRole {
  id: string;
  code: string | null;
  name: I18nString;
  description: I18nString | null;
  isProtected: boolean;
  permissions: string[];
  memberCount: number;
  version: number;
  updatedAt: string;
}

export interface RoleWritePayload {
  name: { en: string; vi: string };
  description: { en: string; vi: string } | null;
  permissions: string[];
  version?: number;
}

export interface StaffRoleRef {
  id: string;
  name: I18nString;
}

export interface StaffMember {
  userId: string;
  fullName: string | null;
  email: string;
  avatarUrl: string | null;
  isLocked: boolean;
  roles: StaffRoleRef[];
}

export interface StaffListParams {
  search?: string;
  roleId?: string;
  page?: number;
  limit?: number;
}

export interface AssignRolePayload {
  email: string;
  roleId: string;
}

export interface AuditActor {
  type: string;
  id: string | null;
  fullName: string | null;
}

export interface AuditLogEntry {
  id: string;
  createdAt: string;
  actor: AuditActor;
  action: string;
  targetType: string;
  targetId: string | null;
  targetLabel: string | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  batchId: string | null;
}

export interface AuditLogParams {
  actorId?: string;
  targetId?: string;
  batchId?: string;
  action?: string;
  targetType?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export type StaffMemberPage = Paging<StaffMember>;
export type AuditLogPage = Paging<AuditLogEntry>;
