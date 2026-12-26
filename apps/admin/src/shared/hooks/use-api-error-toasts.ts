import { apiErrorChannel } from '@/services/core';
import { getApiErrorTextKey } from '@/shared/utils';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'use-intl';

export function useApiErrorToasts() {
  const t = useTranslations('Error');

  useEffect(
    () =>
      apiErrorChannel.subscribe((error) => {
        const key = getApiErrorTextKey(error);
        toast.error(t(key), { id: key });
      }),
    [t],
  );
}
