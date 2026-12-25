import { toI18nString, type SessionTokens } from '@lumen/shared-api';
import type { MyAccess } from './auth.types';

export const sessionMapper = (raw: any): SessionTokens => ({
  accessToken: raw.accessToken,
  refreshToken: raw.refreshToken,
});

export const accessMapper = (raw: any): MyAccess => ({
  isAdmin: raw.isAdmin,
  roles: raw.roles.map((role: any) => ({
    id: role.id,
    name: toI18nString(role.name),
  })),
  permissions: raw.permissions,
});
