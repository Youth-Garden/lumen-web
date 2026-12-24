import * as z from 'zod';

import { TranslateFn } from '@/shared/types';

export const FULL_NAME_MAX_LENGTH = 100;
export const AVATAR_URL_MAX_LENGTH = 2048;
const PHONE_PATTERN = /^\+?\d{8,15}$/;
const httpUrl = z.url({ protocol: /^https?$/ });

export const getProfileSchema = (translate: TranslateFn) =>
  z.object({
    fullName: z
      .string()
      .trim()
      .min(1, { message: translate('fullNameRequired') })
      .max(FULL_NAME_MAX_LENGTH, {
        message: translate('fullNameTooLong', { max: FULL_NAME_MAX_LENGTH }),
      }),
    avatarUrl: z
      .string()
      .trim()
      .max(AVATAR_URL_MAX_LENGTH, { message: translate('avatarUrlInvalid') })
      .refine((value) => value === '' || httpUrl.safeParse(value).success, {
        message: translate('avatarUrlInvalid'),
      }),
    phone: z
      .string()
      .trim()
      .refine((value) => value === '' || PHONE_PATTERN.test(value), {
        message: translate('phoneInvalid'),
      }),
  });

export type ProfileFormData = z.infer<ReturnType<typeof getProfileSchema>>;
