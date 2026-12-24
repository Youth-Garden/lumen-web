'use client';

import { apiErrorChannel } from '@/services/core';
import { getApiErrorTextKey } from '@/shared/utils';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { toast } from 'sonner';

export function useApiErrorListener() {
  const t = useTranslations();

  useEffect(
    () =>
      apiErrorChannel.subscribe((error) => {
        const key = getApiErrorTextKey(error);
        toast.error(t(key), { id: key });
      }),
    [t],
  );
}
