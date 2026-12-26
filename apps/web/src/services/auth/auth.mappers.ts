import { AuthTokens, UserInfo } from './auth.types';

export const userMapper = (raw: any): UserInfo => ({
  id: raw.id,
  email: raw.email,
  fullName: raw.fullName,
  avatarUrl: raw.avatarUrl,
  phone: raw.phone,
  createdAt: raw.createdAt,
  timeZone: raw.timeZone,
  timeZoneMode: raw.timeZoneMode,
});

export const loginMapper = (raw: any): AuthTokens => ({
  accessToken: raw.accessToken,
  refreshToken: raw.refreshToken,
  user: userMapper(raw.user),
});
