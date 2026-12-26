import * as z from 'zod';

type TranslateFn = (key: 'invalidEmail' | 'otpLength' | 'otpDigits') => string;

export const getSignInSchema = (translate: TranslateFn) =>
  z.object({
    email: z.email({ message: translate('invalidEmail') }),
    otp: z
      .string()
      .length(6, { message: translate('otpLength') })
      .regex(/^\d+$/, { message: translate('otpDigits') }),
  });

export type SignInFormData = z.infer<ReturnType<typeof getSignInSchema>>;
