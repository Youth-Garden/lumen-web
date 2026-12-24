import { ApiEndpointEnum } from '@/shared/constants';
import { BaseResponse, RequestConfig } from '@lumen/shared-api';
import { CoreService } from '../core';
import { registry } from './auth.registry';
import {
  AuthErrorCode,
  AuthTokens,
  SendEmailOtpPayload,
  TimeZoneSetting,
  UpdateProfilePayload,
  UserInfo,
  VerifyEmailOtpPayload,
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
  ): Promise<BaseResponse<AuthTokens>> {
    return this._post<AuthTokens>(
      ApiEndpointEnum.LOGIN,
      payload,
      SIGN_IN_CONFIG,
    );
  }

  googleLogin(idToken: string): Promise<BaseResponse<AuthTokens>> {
    return this._post<AuthTokens>(
      ApiEndpointEnum.GOOGLE_LOGIN,
      { idToken },
      SIGN_IN_CONFIG,
    );
  }

  getMe(): Promise<BaseResponse<UserInfo>> {
    return this._get<UserInfo>(ApiEndpointEnum.GET_ME);
  }

  updateProfile(
    payload: UpdateProfilePayload,
  ): Promise<BaseResponse<UserInfo>> {
    return this._put<UserInfo>(ApiEndpointEnum.UPDATE_PROFILE, payload);
  }

  updateTimeZone(
    payload: TimeZoneSetting,
    config?: RequestConfig,
  ): Promise<BaseResponse<TimeZoneSetting>> {
    return this._put<TimeZoneSetting>(
      ApiEndpointEnum.UPDATE_TIME_ZONE,
      payload,
      config,
    );
  }

  logout(): Promise<BaseResponse<void>> {
    return this._post<void>(ApiEndpointEnum.LOGOUT, {});
  }
}

export const authService = AuthService.getInstance(registry);
