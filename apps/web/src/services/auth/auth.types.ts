import type { Locale } from '@lumen/utils';

export enum AuthErrorCode {
  ACCOUNT_LOCKED = 'AUTH_ACCOUNT_LOCKED',
}

export interface UserInfo {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  phone: string | null;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: UserInfo;
}

export interface SendEmailOtpPayload {
  email: string;
  /** Language of the email that carries the code. */
  language: Locale;
}

export interface VerifyEmailOtpPayload {
  email: string;
  otp: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  avatarUrl?: string | null;
  phone?: string | null;
}
