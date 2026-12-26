'use client';

import { Toaster, TooltipProvider } from '@lumen/uikit/components';
import { PortalRenderer } from '@lumen/uikit/portal';
import NextTopLoader from 'nextjs-toploader';
import { PropsWithChildren } from 'react';

import { QueryProvider } from './query-provider';
import { ThemeProvider } from './theme-provider';
import { Updater } from './updater';

export function Providers({ children }: PropsWithChildren) {
  return (
    <ThemeProvider>
      <TooltipProvider>
        <QueryProvider>
          <NextTopLoader color="var(--primary)" showSpinner={false} />
          {children}

          <Updater />
          <PortalRenderer />
          <Toaster position="top-right" />
        </QueryProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
