import { ApiEndpointEnum } from '@/shared/enums';
import type {
  BaseResponse,
  RequestConfig,
  SessionTokens,
} from '@lumen/shared-api';
import { CoreService } from '../core';
import { registry } from './auth.registry';
import {
  AuthErrorCode,
  type MyAccess,
  type SendEmailOtpPayload,
  type VerifyEmailOtpPayload,
} from './auth.types';

const SIGN_IN_CONFIG: RequestConfig = {
  callerHandledCodes: [AuthErrorCode.ACCOUNT_LOCKED],
};

export class AuthService extends CoreService {
  sendEmailOtp(payload: SendEmailOtpPayload): Promise<BaseResponse<void>> {
    return this._post<void>(ApiEndpointEnum.EMAIL_OTP_SEND, payload);
  }

  verifyEmailOtp(
    payload: VerifyEmailOtpPayload,
  ): Promise<BaseResponse<SessionTokens>> {
    return this._post<SessionTokens>(
      ApiEndpointEnum.LOGIN,
      payload,
      SIGN_IN_CONFIG,
    );
  }

  googleLogin(idToken: string): Promise<BaseResponse<SessionTokens>> {
    return this._post<SessionTokens>(
      ApiEndpointEnum.GOOGLE_LOGIN,
      { idToken },
      SIGN_IN_CONFIG,
    );
  }

  getMyAccess(): Promise<BaseResponse<MyAccess>> {
    return this._get<MyAccess>(ApiEndpointEnum.MY_ACCESS);
  }

  logout(): Promise<void> {
    return this.endSession();
  }
}

export const authService = AuthService.getInstance(registry);
