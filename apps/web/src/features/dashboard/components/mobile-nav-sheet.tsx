'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import { Logo, Sheet, SheetContent, SheetTitle } from '@lumen/uikit/components';
import type { PortalProps } from '@lumen/uikit/portal';

import { SidebarNav } from './sidebar-nav';

export interface MobileNavSheetData {
  /** Element that opened the menu and gets the focus back when it closes. */
  opener: HTMLElement;
}

export function MobileNavSheet({
  isOpen,
  onDismiss,
  data,
}: PortalProps<MobileNavSheetData>) {
  const t = useTranslations('Dashboard.Sidebar');
  const navRef = useRef<HTMLElement>(null);
  const opener = data?.opener;

  useEffect(() => {
    navRef.current?.querySelector('a')?.focus();
    return () => opener?.focus();
  }, [opener]);

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onDismiss?.()}>
      <SheetContent side="left" className="pointer-events-auto">
        <SheetTitle className="sr-only">{t('navigation')}</SheetTitle>
        <nav
          ref={navRef}
          aria-label={t('navigation')}
          className="flex flex-col gap-6 overflow-y-auto p-4 pt-5"
        >
          <Logo showText iconSize={28} />
          <SidebarNav onNavigate={onDismiss} />
        </nav>
      </SheetContent>
    </Sheet>
  );
}
