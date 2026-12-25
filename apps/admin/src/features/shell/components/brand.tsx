import { Logo } from '@lumen/uikit/components';
import { useTranslations } from 'use-intl';

export function Brand() {
  const t = useTranslations('Shell');

  return (
    <div className="flex items-center gap-2 px-2 pb-4">
      <Logo iconSize={28} textClassName="text-lg" />
      <span className="text-xs font-medium text-muted-foreground">
        {t('admin')}
      </span>
    </div>
  );
}
