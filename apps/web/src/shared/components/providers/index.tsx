'use client';

import {
  Toaster,
  TooltipProvider,
  UikitLabelsProvider,
} from '@lumen/uikit/components';
import { PortalRenderer } from '@lumen/uikit/portal';
import { MotionConfig } from 'framer-motion';
import { useTranslations } from 'next-intl';
import NextTopLoader from 'nextjs-toploader';
import { PropsWithChildren } from 'react';

import { QueryProvider } from './query-provider';
import { ThemeProvider } from './theme-provider';
import { Updater } from './updater';

export function Providers({ children }: PropsWithChildren) {
  const t = useTranslations('Common');

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <UikitLabelsProvider labels={{ close: t('close') }}>
          <TooltipProvider>
            <QueryProvider>
              <NextTopLoader color="var(--primary)" showSpinner={false} />
              {children}

              <Updater />
              <PortalRenderer />
              <Toaster position="top-right" />
            </QueryProvider>
          </TooltipProvider>
        </UikitLabelsProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
