'use client';

import { useTranslations } from 'next-intl';

import { RouteEnum } from '@/shared/constants';
import { Link, usePathname } from '@/shared/i18n/routing';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@lumen/uikit/components';
import { Icons, type IconName } from '@lumen/uikit/icons';
import { cn } from '@lumen/uikit/utils';

interface NavItem {
  key: string;
  href: string;
  icon: IconName;
  /** Another address of the same page. */
  alias?: string;
}

interface NavGroup {
  groupKey: 'groupMain' | 'groupSystem';
  items: NavItem[];
}

const navigationGroups: NavGroup[] = [
  {
    groupKey: 'groupMain',
    items: [
      {
        key: 'overview',
        href: RouteEnum.DASHBOARD,
        icon: 'overview',
        alias: RouteEnum.OVERVIEW,
      },
      { key: 'vocabulary', href: RouteEnum.VOCABULARY, icon: 'vocabulary' },
    ],
  },
  {
    groupKey: 'groupSystem',
    items: [{ key: 'settings', href: RouteEnum.SETTINGS, icon: 'settings' }],
  },
];

interface SidebarNavProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  const t = useTranslations('Dashboard.Sidebar');
  const pathname = usePathname();

  return (
    <div
      className={cn(
        'flex flex-col w-full transition-[gap] duration-300 ease-in-out',
        // Collapsed groups use the item gap so the icons stay evenly spaced.
        collapsed ? 'gap-2' : 'gap-3',
      )}
    >
      {navigationGroups.map((group) => (
        <div key={group.groupKey} className="flex flex-col w-full">
          {/* grid-rows 1fr/0fr follows the real content height, unlike max-height. */}
          <div
            className={cn(
              'grid px-3 transition-[grid-template-rows,opacity,margin] duration-300 ease-in-out',
              collapsed
                ? 'grid-rows-[0fr] opacity-0 mb-0 pointer-events-none'
                : 'grid-rows-[1fr] opacity-100 mb-1.5',
            )}
          >
            <div className="overflow-hidden min-w-0 whitespace-nowrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                {t(group.groupKey)}
              </span>
            </div>
          </div>

          <ul
            className={cn(
              'flex flex-col w-full transition-all duration-300',
              collapsed ? 'gap-2' : 'gap-1',
            )}
          >
            {group.items.map((item) => {
              const isActive =
                pathname === item.href ||
                pathname === item.alias ||
                (item.href !== RouteEnum.DASHBOARD &&
                  pathname.startsWith(item.href));

              const linkNode = (
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex items-center h-11 w-full rounded-xl transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background text-sm font-medium overflow-hidden',
                    isActive
                      ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  )}
                >
                  <div className="w-11 h-11 shrink-0 flex items-center justify-center">
                    <Icons
                      name={item.icon}
                      className={cn(
                        'h-5 w-5 shrink-0 transition-colors',
                        isActive
                          ? 'text-primary-foreground'
                          : 'text-muted-foreground',
                      )}
                    />
                  </div>

                  <span
                    className={cn(
                      'whitespace-nowrap truncate font-medium text-sm min-w-0 transition-[max-width,opacity,padding] duration-300 ease-in-out',
                      collapsed
                        ? 'max-w-0 opacity-0 pointer-events-none px-0'
                        : 'max-w-[150px] opacity-100 pr-3 pl-1',
                      isActive && 'text-primary-foreground font-semibold',
                    )}
                  >
                    {t(item.key)}
                  </span>
                </Link>
              );

              return (
                <li key={item.key} className="w-full">
                  {collapsed ? (
                    <Tooltip>
                      <TooltipTrigger render={linkNode} />
                      <TooltipContent side="right" sideOffset={8}>
                        {t(item.key)}
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    linkNode
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
