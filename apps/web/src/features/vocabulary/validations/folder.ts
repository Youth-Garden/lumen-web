import * as z from 'zod';

import type { TranslateFn } from '@/shared/types';

export const FOLDER_NAME_MAX_LENGTH = 100;
export const FOLDER_DESCRIPTION_MAX_LENGTH = 500;

export const getFolderSchema = (translate: TranslateFn) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, { message: translate('nameRequired') })
      .max(FOLDER_NAME_MAX_LENGTH, {
        message: translate('nameTooLong', { max: FOLDER_NAME_MAX_LENGTH }),
      }),
    description: z
      .string()
      .trim()
      .max(FOLDER_DESCRIPTION_MAX_LENGTH, {
        message: translate('descriptionTooLong', {
          max: FOLDER_DESCRIPTION_MAX_LENGTH,
        }),
      }),
  });

export type FolderFormData = z.infer<ReturnType<typeof getFolderSchema>>;
