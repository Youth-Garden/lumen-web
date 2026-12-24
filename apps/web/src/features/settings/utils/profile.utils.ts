import type { UpdateProfilePayload } from '@/services/auth';

import type { ProfileFormData } from '../validations/profile';

export function toUpdateProfilePayload(
  values: ProfileFormData,
  dirtyFields: Partial<Record<keyof ProfileFormData, boolean>>,
): UpdateProfilePayload {
  return {
    ...(dirtyFields.fullName && { fullName: values.fullName }),
    ...(dirtyFields.avatarUrl && { avatarUrl: values.avatarUrl || null }),
    ...(dirtyFields.phone && { phone: values.phone || null }),
  };
}
