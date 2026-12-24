'use client';

import { getLoginUrl, isPublicPath } from '@/shared/utils';
import { useAuthStore } from '@/store/auth.store';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';

export function useSessionExpiredListener() {
  const router = useRouter();
  const t = useTranslations('Error');
  const isSessionExpired = useAuthStore((state) => state.isSessionExpired);
  const resetSessionExpired = useAuthStore(
    (state) => state.resetSessionExpired,
  );

  useEffect(() => {
    if (isSessionExpired) {
      resetSessionExpired();
      toast.error(t('sessionExpired'), { id: 'Error.sessionExpired' });

      const { pathname, search } = window.location;
      if (!isPublicPath(pathname)) {
        router.replace(getLoginUrl(`${pathname}${search}`));
      }
    }
  }, [isSessionExpired, resetSessionExpired, router, t]);
}
