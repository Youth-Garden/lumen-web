'use client';

import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import {
  VerifyEmailOtpFormData,
  getVerifyEmailOtpSchema,
} from '@/features/auth/validations/auth';
import { AuthErrorCode, authService } from '@/services/auth';
import { CALLBACK_URL_PARAM } from '@/shared/constants';
import { getSafeCallbackUrl } from '@/shared/utils';
import { useAuthStore } from '@/store/auth.store';
import { useCountdown } from '@lumen/hooks';
import { getApiErrorCode } from '@lumen/shared-api';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Logo,
  useZodForm,
} from '@lumen/uikit/components';

import { Icons } from '@lumen/uikit/icons';
import { useGoogleLogin } from '@react-oauth/google';

type Step = 'email' | 'otp';

export default function LoginPage() {
  const t = useTranslations('Auth.Login');
  const tVal = useTranslations('Auth.Validation');
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [step, setStep] = useState<Step>('email');
  const [isLoading, setIsLoading] = useState(false);
  const [isAccountLocked, setIsAccountLocked] = useState(false);
  const { secondsRemaining, start: startResendTimer } = useCountdown({
    initialSeconds: 30,
    autoStart: false,
  });

  const form = useZodForm<VerifyEmailOtpFormData>(
    getVerifyEmailOtpSchema(tVal),
    {
      defaultValues: { email: '', otp: '' },
    },
  );

  function redirectAfterLogin() {
    router.push(getSafeCallbackUrl(searchParams.get(CALLBACK_URL_PARAM)));
    router.refresh();
  }

  function handleSignInError(error: unknown) {
    // CoreService already reports every other error.
    setIsAccountLocked(getApiErrorCode(error) === AuthErrorCode.ACCOUNT_LOCKED);
  }

  const handleGoogleLogin = useGoogleLogin({
    prompt: 'select_account',
    onSuccess: async (tokenResponse) => {
      try {
        setIsLoading(true);
        setIsAccountLocked(false);
        const res = await authService.googleLogin(tokenResponse.access_token);
        const tokens = res.data;
        setAuth(tokens.user, tokens.accessToken, tokens.refreshToken);

        redirectAfterLogin();
      } catch (error) {
        handleSignInError(error);
      } finally {
        setIsLoading(false);
      }
    },
  });

  async function handleSendOtp() {
    const valid = await form.trigger('email');
    if (!valid) return;
    try {
      setIsLoading(true);
      await authService.sendEmailOtp({ email: form.getValues('email') });
      setStep('otp');
      toast.success(t('otpSent'));
      startResendTimer();
    } catch {
      // Handled by CoreService toast
    } finally {
      setIsLoading(false);
    }
  }

  async function onVerify(data: VerifyEmailOtpFormData) {
    try {
      setIsLoading(true);
      setIsAccountLocked(false);
      const [res] = await Promise.all([
        authService.verifyEmailOtp({ email: data.email, otp: data.otp }),
        new Promise((resolve) => setTimeout(resolve, 500)),
      ]);

      const tokens = res.data;
      setAuth(tokens.user, tokens.accessToken, tokens.refreshToken);

      redirectAfterLogin();
    } catch (error) {
      handleSignInError(error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResend() {
    if (secondsRemaining > 0) return;
    try {
      await authService.sendEmailOtp({ email: form.getValues('email') });
      toast.success(t('otpSent'));
      startResendTimer();
    } catch {
      // Handled by CoreService toast
    }
  }

  return (
    <div className="flex flex-col space-y-6">
      <div className="flex flex-col space-y-2 text-center mb-4">
        <div className="flex justify-center mb-4">
          <Logo showText={false} iconSize={80} />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
        <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
      </div>

      {isAccountLocked && (
        <p role="alert" className="text-center text-sm text-destructive">
          {t('accountLocked')}
        </p>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onVerify)} className="space-y-4">
          {step === 'email' ? (
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('email')}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="name@example.com"
                      type="email"
                      autoComplete="email"
                      disabled={isLoading}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                          handleSendOtp();
                        }
                      }}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                {t('otpSentTo')}{' '}
                <span className="font-medium text-foreground">
                  {form.getValues('email')}
                </span>
              </div>
              <FormField
                control={form.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('otp')}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="123456"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        disabled={isLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="button"
                variant="text"
                className="h-auto p-0 text-sm"
                disabled={secondsRemaining > 0}
                onClick={handleResend}
              >
                {secondsRemaining > 0
                  ? t('resendIn', { seconds: secondsRemaining })
                  : t('resend')}
              </Button>
            </div>
          )}

          {step === 'email' ? (
            <Button
              type="button"
              className="w-full mt-6"
              loading={isLoading}
              onClick={handleSendOtp}
            >
              {t('sendCode')}
            </Button>
          ) : (
            <div className="space-y-3">
              <Button type="submit" className="w-full mt-2" loading={isLoading}>
                {t('verify')}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                disabled={isLoading}
                onClick={() => {
                  setIsAccountLocked(false);
                  setStep('email');
                }}
              >
                {t('backToEmail')}
              </Button>
            </div>
          )}
        </form>
      </Form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-layout px-2 text-muted-foreground">
            {t('orContinueWith') || 'Or continue with'}
          </span>
        </div>
      </div>

      <Button
        variant="outline"
        type="button"
        disabled={isLoading}
        className="w-full"
        onClick={() => handleGoogleLogin()}
      >
        <Icons name="google" className="h-4 w-4" />
        Google
      </Button>
    </div>
  );
}
