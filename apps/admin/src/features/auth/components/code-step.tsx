import type { SignInFormData } from '@/features/auth/validations/auth';
import {
  Button,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@lumen/uikit/components';
import type { UseFormReturn } from 'react-hook-form';
import { useTranslations } from 'use-intl';

interface CodeStepProps {
  form: UseFormReturn<SignInFormData>;
  isPending: boolean;
  /** Seconds until another code may be sent. */
  resendDelay: number;
  onResend: () => void;
  onChangeEmail: () => void;
}

export function CodeStep({
  form,
  isPending,
  resendDelay,
  onResend,
  onChangeEmail,
}: CodeStepProps) {
  const t = useTranslations('Auth.login');

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {t('otpSentTo')}{' '}
        <span className="font-medium break-all text-foreground">
          {form.getValues('email')}
        </span>
      </p>
      <FormField
        control={form.control}
        name="otp"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('otp')}</FormLabel>
            <FormControl>
              <Input
                autoFocus
                placeholder="123456"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                disabled={isPending}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <Button type="submit" className="w-full" loading={isPending}>
        {t('verify')}
      </Button>
      <div className="flex flex-wrap justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          size="compact"
          disabled={isPending}
          onClick={onChangeEmail}
        >
          {t('backToEmail')}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="compact"
          disabled={resendDelay > 0}
          onClick={onResend}
        >
          {resendDelay > 0
            ? t('resendIn', { seconds: resendDelay })
            : t('resend')}
        </Button>
      </div>
    </div>
  );
}
