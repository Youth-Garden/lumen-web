import { usePageTitleStore } from '@/store';
import { IconButton } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { usePortal } from '@lumen/uikit/portal';
import { useTranslations } from 'use-intl';

import { LanguageSwitcher } from './language-switcher';
import { MobileNavSheet, type MobileNavSheetData } from './mobile-nav-sheet';
import { ThemeToggle } from './theme-toggle';

export function Header() {
  const t = useTranslations('Shell');
  const title = usePageTitleStore((state) => state.title);
  const [presentMobileNav] = usePortal<MobileNavSheetData>(MobileNavSheet);

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 px-2 md:px-6">
      <IconButton
        size="icon-compact"
        aria-label={t('openMenu')}
        className="md:hidden"
        onClick={(event) => presentMobileNav({ opener: event.currentTarget })}
      >
        <Icons name="menu" className="size-5" />
      </IconButton>
      <p className="flex min-w-0 flex-1 gap-2 text-sm text-muted-foreground">
        <span className="hidden md:inline">{t('admin')}</span>
        <span aria-hidden="true" className="hidden md:inline">
          /
        </span>
        <span className="truncate font-semibold text-foreground">{title}</span>
      </p>
      <LanguageSwitcher />
      <ThemeToggle />
    </header>
  );
}
