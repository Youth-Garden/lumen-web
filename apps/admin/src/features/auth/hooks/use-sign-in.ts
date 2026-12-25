import {
  AuthErrorCode,
  authService,
  type SendEmailOtpPayload,
  type VerifyEmailOtpPayload,
} from '@/services/auth';
import { useSessionStore } from '@/store';
import {
  getApiErrorCode,
  type BaseResponse,
  type SessionTokens,
} from '@lumen/shared-api';
import { useMutation } from '@tanstack/react-query';

export function useSignIn() {
  const signIn = useSessionStore((state) => state.signIn);
  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: (request: () => Promise<BaseResponse<SessionTokens>>) =>
      request(),
    onSuccess: (response) => signIn(response.data),
  });

  return {
    verifyCode: (payload: VerifyEmailOtpPayload) =>
      mutate(() => authService.verifyEmailOtp(payload)),
    signInWithGoogle: (accessToken: string) =>
      mutate(() => authService.googleLogin(accessToken)),
    isPending,
    isAccountLocked: getApiErrorCode(error) === AuthErrorCode.ACCOUNT_LOCKED,
    reset,
  };
}

export function useSendCode() {
  return useMutation({
    mutationFn: (payload: SendEmailOtpPayload) =>
      authService.sendEmailOtp(payload),
  });
}
