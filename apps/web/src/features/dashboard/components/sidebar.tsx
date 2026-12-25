'use client';

import { Link } from '@/shared/i18n/routing';
import { useTranslations } from 'next-intl';

import {
  IconButton,
  Logo,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { cn } from '@lumen/uikit/utils';

import { RouteEnum } from '@/shared/constants';
import { useUiStore } from '@/store/ui.store';

import { SidebarNav } from './sidebar-nav';

// Fixed horizontal padding that keeps the icons centered when collapsed.
// In rem so it scales with w-20 / w-11 at any root font size:
// 1.125rem + 2.75rem (icon cell, w-11) + 1.125rem = 5rem (w-20).
const SIDEBAR_PADDING_X = 'px-[1.125rem]';

interface SidebarProps {
  defaultCollapsed?: boolean;
}

export function Sidebar({ defaultCollapsed }: SidebarProps) {
  const t = useTranslations('Dashboard.Sidebar');
  const { sidebarCollapsed: storeCollapsed, toggleSidebar } = useUiStore();
  const sidebarCollapsed =
    typeof window === 'undefined'
      ? (defaultCollapsed ?? storeCollapsed)
      : storeCollapsed;

  return (
    <nav
      id="sidebar"
      className={cn(
        'relative flex h-full flex-col bg-background rounded-3xl text-foreground transition-[width] duration-300 ease-in-out z-20 overflow-hidden select-none',
        sidebarCollapsed ? 'w-20' : 'w-64',
      )}
    >
      {/* Top Header: Logo & Toggle Button */}
      <div
        className={cn(
          'relative flex h-20 shrink-0 items-center overflow-hidden w-full',
          SIDEBAR_PADDING_X,
        )}
      >
        {/* Logo: shrinks to 0; the parent keeps its justify-content */}
        <div
          className={cn(
            'flex items-center min-w-0 overflow-hidden transition-[max-width,opacity] duration-300 ease-in-out',
            sidebarCollapsed
              ? 'max-w-0 opacity-0 pointer-events-none'
              : 'max-w-[150px] opacity-100 flex-1',
          )}
        >
          <Link
            href={RouteEnum.DASHBOARD}
            className="flex items-center gap-2 group whitespace-nowrap rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Logo showText iconSize={28} />
          </Link>
        </div>

        {/* Toggle button: always ml-auto so its position stays stable */}
        <div className="w-11 h-11 shrink-0 flex items-center justify-center ml-auto">
          <Tooltip>
            <TooltipTrigger
              render={
                <IconButton
                  onClick={toggleSidebar}
                  className="shrink-0"
                  aria-label={
                    sidebarCollapsed ? t('expandSidebar') : t('collapseSidebar')
                  }
                >
                  <Icons
                    name={
                      sidebarCollapsed ? 'panel-left-open' : 'panel-left-close'
                    }
                    className="h-5 w-5"
                  />
                </IconButton>
              }
            />
            <TooltipContent side="right" sideOffset={8}>
              {sidebarCollapsed ? t('expandSidebar') : t('collapseSidebar')}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Navigation list: fixed rem padding, no alignment toggling */}
      <div
        className={cn(
          'flex-1 overflow-y-auto overflow-x-hidden min-h-0 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          SIDEBAR_PADDING_X,
        )}
      >
        <SidebarNav collapsed={sidebarCollapsed} />
      </div>
    </nav>
  );
}
