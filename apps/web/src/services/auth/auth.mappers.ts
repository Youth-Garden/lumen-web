import { AuthTokens, UserInfo } from './auth.types';

export const userMapper = (raw: any): UserInfo => ({
  id: raw.id,
  email: raw.email,
  role: raw.role,
  fullName: raw.fullName,
  avatarUrl: raw.avatarUrl,
  phone: raw.phone,
  createdAt: raw.createdAt,
});

export const loginMapper = (raw: any): AuthTokens => ({
  accessToken: raw.accessToken,
  refreshToken: raw.refreshToken,
  user: userMapper(raw.user),
});
