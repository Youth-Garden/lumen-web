import type { PropsWithChildren } from 'react';
import { useTranslations } from 'use-intl';

import { Brand } from './brand';
import { Header } from './header';
import { SidebarNav } from './sidebar-nav';

const MAIN_ID = 'main';

export function ShellFrame({ children }: PropsWithChildren) {
  const t = useTranslations('Shell');

  return (
    <div className="flex h-dvh bg-layout text-sm">
      <a
        href={`#${MAIN_ID}`}
        className="sr-only z-50 rounded-xl bg-popover px-4 py-2 outline-none focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:ring-2 focus:ring-ring"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById(MAIN_ID)?.focus();
        }}
      >
        {t('skipToContent')}
      </a>
      <nav
        aria-label={t('navigation')}
        className="hidden w-60 shrink-0 flex-col overflow-y-auto px-3 py-4 md:flex"
      >
        <Brand />
        <SidebarNav />
      </nav>
      <div className="flex min-w-0 flex-1 flex-col bg-background md:my-2 md:mr-2 md:rounded-3xl">
        <Header />
        <main
          id={MAIN_ID}
          tabIndex={-1}
          className="min-h-0 flex-1 overflow-y-auto px-4 pt-1 pb-4 outline-none md:px-6 md:pt-2 md:pb-6"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
