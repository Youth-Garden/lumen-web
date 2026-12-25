import { useLogout } from '@/features/auth/hooks';
import { NAVIGATION } from '@/shared/constants';
import { useAccess } from '@/shared/hooks';
import { getActiveItem, getVisibleNavigation } from '@/shared/utils';
import { Icons } from '@lumen/uikit/icons';
import { cn } from '@lumen/uikit/utils';
import { Link, useLocation } from '@tanstack/react-router';
import { useTranslations } from 'use-intl';

const ITEM_CLASS =
  'flex h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring md:h-9';

interface SidebarNavProps {
  onNavigate?: () => void;
}

export function SidebarNav({ onNavigate }: SidebarNavProps) {
  const t = useTranslations('Nav');
  const { data: access } = useAccess();
  const { logout, isPending } = useLogout();
  const pathname = useLocation({ select: (location) => location.pathname });
  const groups = getVisibleNavigation(NAVIGATION, access?.permissions ?? []);
  const activeItem = getActiveItem(groups, pathname);

  return (
    <div className="flex flex-1 flex-col gap-1">
      {groups.map((group) => (
        <div key={group.items[0].path} className="flex flex-col gap-1">
          {group.labelKey && (
            <h2 className="px-3 pt-3 pb-1 text-xs font-semibold text-muted-foreground">
              {t(`groups.${group.labelKey}`)}
            </h2>
          )}
          {group.items.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              aria-current={item === activeItem ? 'page' : undefined}
              className={cn(
                ITEM_CLASS,
                item === activeItem &&
                  'bg-primary font-semibold text-primary-foreground hover:bg-primary',
              )}
            >
              <Icons name={item.icon} className="size-4.5 shrink-0" />
              {t(`items.${item.labelKey}`)}
            </Link>
          ))}
        </div>
      ))}

      <div className="mt-auto flex flex-col gap-1 pt-3">
        <a href={import.meta.env.VITE_WEB_URL} className={ITEM_CLASS}>
          <Icons name="arrow-left" className="size-4.5 shrink-0" />
          {t('backToLearning')}
        </a>
        <button
          type="button"
          disabled={isPending}
          onClick={() => logout()}
          className={ITEM_CLASS}
        >
          <Icons name="log-out" className="size-4.5 shrink-0" />
          {t('signOut')}
        </button>
      </div>
    </div>
  );
}
