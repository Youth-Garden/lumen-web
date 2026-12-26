import { IconButton } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { useTheme } from 'next-themes';
import { useTranslations } from 'use-intl';

export function ThemeToggle() {
  const t = useTranslations('Shell');
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <IconButton
      size="icon-compact"
      aria-label={t('toggleTheme')}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      <Icons name={isDark ? 'sun' : 'moon'} className="size-5" />
    </IconButton>
  );
}
