import en from '@/shared/i18n/messages/en.json';
import vi from '@/shared/i18n/messages/vi.json';
import { useLanguageStore } from '@/store';
import { TooltipProvider } from '@lumen/uikit/components';
import { Locale } from '@lumen/utils';
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { useEffect, type PropsWithChildren } from 'react';
import { IntlProvider } from 'use-intl';

const MESSAGES = { [Locale.EN]: en, [Locale.VI]: vi };
const TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

interface ProvidersProps {
  queryClient: QueryClient;
}

export function Providers({
  queryClient,
  children,
}: PropsWithChildren<ProvidersProps>) {
  const locale = useLanguageStore((state) => state.locale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <IntlProvider
      locale={locale}
      messages={MESSAGES[locale]}
      timeZone={TIME_ZONE}
    >
      <ThemeProvider
        attribute="data-theme"
        defaultTheme="light"
        enableSystem={false}
        themes={['light', 'dark']}
        storageKey="lumen-admin-theme"
      >
        <TooltipProvider>
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        </TooltipProvider>
      </ThemeProvider>
    </IntlProvider>
  );
}
