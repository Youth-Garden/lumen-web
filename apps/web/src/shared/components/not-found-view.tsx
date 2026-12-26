'use client';

import { RouteEnum } from '@/shared/constants';
import { useBreadcrumb } from '@/shared/hooks';
import { Button } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export interface NotFoundViewProps {
  backLabel?: string;
  onBack?: () => void;
}

export function NotFoundView({ backLabel, onBack }: NotFoundViewProps = {}) {
  const t = useTranslations('NotFound');
  const router = useRouter();
  const { clearBreadcrumbs } = useBreadcrumb();

  useEffect(() => {
    clearBreadcrumbs();
  }, [clearBreadcrumbs]);

  return (
    <div className="flex min-h-[100dvh] w-full flex-col items-center justify-center p-4 text-center">
      <div className="relative flex max-w-md flex-col items-center space-y-6">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary/20 blur-[80px] rounded-full pointer-events-none -z-10" />

        {/* Standalone 3D Empty State Image */}
        <Image
          src="/images/common/empty-state.png"
          alt={t('title')}
          width={180}
          height={180}
          className="w-40 h-40 md:w-48 md:h-48 object-contain select-none pointer-events-none"
          priority
        />

        {/* Text */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
            {t('title')}
          </h1>
          <p className="text-muted-foreground text-sm max-w-xs mx-auto leading-relaxed">
            {t('subtitle')}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="lg"
            onClick={onBack ?? (() => router.back())}
          >
            <Icons name="arrow-left" />
            {backLabel ?? t('goBack')}
          </Button>
          <Button
            variant="default"
            size="lg"
            onClick={() => router.push(RouteEnum.DASHBOARD)}
          >
            <Icons name="overview" />
            {t('backHome')}
          </Button>
        </div>
      </div>
    </div>
  );
}
