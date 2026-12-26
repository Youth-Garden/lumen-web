import type { Permission } from '@/shared/enums';
import type { I18nString, Locale } from '@lumen/utils';

export enum AuthErrorCode {
  ACCOUNT_LOCKED = 'AUTH_ACCOUNT_LOCKED',
}

export interface AccessRole {
  id: string;
  name: I18nString;
}

export interface MyAccess {
  isAdmin: boolean;
  roles: AccessRole[];
  permissions: Permission[];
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
