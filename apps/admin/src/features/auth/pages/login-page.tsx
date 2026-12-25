import { CodeStep } from '@/features/auth/components/code-step';
import { GoogleLoginButton } from '@/features/auth/components/google-login-button';
import { useSendCode, useSignIn } from '@/features/auth/hooks';
import {
  getSignInSchema,
  type SignInFormData,
} from '@/features/auth/validations/auth';
import { LanguageSwitcher } from '@/features/shell/components/language-switcher';
import { usePageTitle } from '@/shared/hooks';
import { useLanguageStore, useSessionStore } from '@/store';
import { useCountdown } from '@lumen/hooks';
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
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'use-intl';

const RESEND_DELAY_SECONDS = 30;
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export function LoginPage() {
  const t = useTranslations('Auth.login');
  const tError = useTranslations('Error');
  const tValidation = useTranslations('Auth.validation');
  const language = useLanguageStore((state) => state.locale);
  const hasExpired = useSessionStore((state) => state.hasExpired);
  const [isCodeSent, setIsCodeSent] = useState(false);
  const { mutate: sendCode, isPending: isSending } = useSendCode();
  const { verifyCode, signInWithGoogle, isPending, isAccountLocked, reset } =
    useSignIn();
  const { secondsRemaining, start: startResendTimer } = useCountdown({
    initialSeconds: RESEND_DELAY_SECONDS,
    autoStart: false,
  });
  const form = useZodForm<SignInFormData>(getSignInSchema(tValidation), {
    defaultValues: { email: '', otp: '' },
  });
  usePageTitle(t('title'));

  const requestCode = () =>
    sendCode(
      { email: form.getValues('email'), language },
      {
        onSuccess: () => {
          setIsCodeSent(true);
          startResendTimer();
          toast.success(t('otpSent'));
        },
      },
    );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isCodeSent) await form.handleSubmit(verifyCode)();
    else if (await form.trigger('email')) requestCode();
  };

  const handleChangeEmail = () => {
    reset();
    form.resetField('otp');
    setIsCodeSent(false);
  };

  return (
    <main className="flex min-h-dvh flex-col bg-background p-4">
      <div className="flex justify-end">
        <LanguageSwitcher />
      </div>
      <div className="m-auto w-full max-w-sm space-y-6 pb-16">
        <div className="flex flex-col items-center gap-2 text-center">
          <Logo showText={false} iconSize={64} />
          <h1 className="text-2xl font-bold">{t('title')}</h1>
          <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        {(isAccountLocked || hasExpired) && (
          <p role="alert" className="text-center text-sm text-destructive">
            {tError(isAccountLocked ? 'accountLocked' : 'sessionExpired')}
          </p>
        )}

        <Form {...form}>
          <form onSubmit={handleSubmit} noValidate>
            {isCodeSent ? (
              <CodeStep
                form={form}
                isPending={isPending}
                resendDelay={secondsRemaining}
                onResend={requestCode}
                onChangeEmail={handleChangeEmail}
              />
            ) : (
              <div className="space-y-4">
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
                          disabled={isSending}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" loading={isSending}>
                  {t('sendCode')}
                </Button>
              </div>
            )}
          </form>
        </Form>

        {GOOGLE_CLIENT_ID && (
          <div className="space-y-4">
            <p className="text-center text-xs text-muted-foreground">
              {t('orContinueWith')}
            </p>
            <GoogleLoginButton
              clientId={GOOGLE_CLIENT_ID}
              disabled={isPending}
              onSuccess={signInWithGoogle}
            />
          </div>
        )}
      </div>
    </main>
  );
}
